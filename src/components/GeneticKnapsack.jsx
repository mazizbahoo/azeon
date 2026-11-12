import React, { useState } from 'react';
import { Button, Figure, Playback, Segmented, usePlayback } from './figure';

/* ── A genetic algorithm packing a knapsack ─────────────────
   Every row is one bag: a string of 14 yes/no genes. Each
   generation keeps the best bag and breeds the rest. Runs are
   seeded, so results are repeatable. */

const ITEMS = [ // [kg, value]
  [7, 13], [3, 8], [9, 17], [4, 7], [5, 13], [8, 14], [2, 3],
  [6, 15], [10, 21], [3, 5], [7, 16], [5, 8], [9, 20], [4, 11],
];
const N = ITEMS.length;
const CAP = 40;
const POP = 10;
const LAST = 40;

function mulberry32(a) {
  let s = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}
const generator = seed => {
  let s = seed;
  const next = () => { const [r, n] = mulberry32(s); s = n; return r; };
  next.state = () => s;
  return next;
};

const weight = g => g.reduce((t, on, i) => t + (on ? ITEMS[i][0] : 0), 0);
const value = g => g.reduce((t, on, i) => t + (on ? ITEMS[i][1] : 0), 0);
const fitness = g => (weight(g) <= CAP ? value(g) : 0); // too heavy scores nothing
const ranked = pop => [...pop].sort((a, b) => fitness(b) - fitness(a));

const BEST = (() => {
  let top = 0;
  for (let m = 0; m < 1 << N; m++) top = Math.max(top, fitness(ITEMS.map((_, i) => (m >> i) & 1)));
  return top;
})();

function start(mutate, seed) {
  const rnd = generator(seed * 7919);
  const pop = Array.from({ length: POP }, () => ITEMS.map(() => (rnd() < 0.5 ? 1 : 0)));
  return { mutate, seed, rng: rnd.state(), gen: 0, pop: ranked(pop) };
}

function step(s) {
  const rnd = generator(s.rng);
  const pick = () => { // the better of two random bags
    const a = s.pop[Math.floor(rnd() * POP)];
    const b = s.pop[Math.floor(rnd() * POP)];
    return fitness(a) >= fitness(b) ? a : b;
  };
  const next = [s.pop[0]];
  while (next.length < POP) {
    const mum = pick();
    const dad = pick();
    const cut = 1 + Math.floor(rnd() * (N - 1));
    const child = [...mum.slice(0, cut), ...dad.slice(cut)];
    next.push(child.map(g => (s.mutate && rnd() < 1 / N ? 1 - g : g)));
  }
  return { ...s, rng: rnd.state(), gen: s.gen + 1, pop: ranked(next) };
}

const same = s => s.pop.every(g => g.join() === s.pop[0].join());
const isDone = s => s.gen >= LAST || (!s.mutate && same(s));

const RUNS = 200;
function manyRuns(mutate) {
  let hits = 0;
  for (let k = 1; k <= RUNS; k++) {
    let s = start(mutate, k);
    while (!isDone(s)) s = step(s);
    if (fitness(s.pop[0]) === BEST) hits++;
  }
  return hits;
}

const C = 26;
const LEFT = 8;
const TOP = 40;
const W = LEFT + N * C + 100;
const H = TOP + POP * 24 + 4;

export default function GeneticKnapsack() {
  const [s, set] = useState(() => start(true, 1));
  const [hits, setHits] = useState(null);
  const [playing, toggle, stop] = usePlayback(s, set, step, isDone, 450);
  const restart = (mutate, seed) => { stop(); setHits(null); set(start(mutate, seed)); };

  const top = fitness(s.pop[0]);
  let status = <>Generation <b>{s.gen}</b> · best bag <b>{top}</b> · best possible {BEST}</>;
  let tone = top === BEST ? 'good' : undefined;
  if (hits !== null) { status = <>Found the best bag in <b>{hits} of {RUNS}</b> runs</>; tone = undefined; }
  else if (!s.mutate && same(s) && top < BEST) { status = <>Every bag is identical and <b>stuck at {top}</b>. Best possible: {BEST}.</>; tone = 'bad'; }

  return (
    <Figure
      title="Breeding a packing list"
      tools={
        <>
          <Segmented label="Mutation" value={s.mutate} onChange={m => restart(m, s.seed)}
            options={[{ value: true, label: 'Mutation on' }, { value: false, label: 'Off' }]} />
          <Button onClick={() => { stop(); setHits(manyRuns(s.mutate)); }}>{RUNS} runs</Button>
        </>
      }
      status={status}
      tone={tone}
    >
      <div className="az-fig-well">
        <svg viewBox={`0 0 ${W} ${H}`} className="az-fig-svg" role="img" aria-label="Ten bags, one per row; filled cells are packed items">
          {ITEMS.map(([kg, v], i) => (
            <g key={i} textAnchor="middle" fontSize="10" fill="var(--fig-muted)">
              <text x={LEFT + i * C + C / 2} y={14}>{v}</text>
              <text x={LEFT + i * C + C / 2} y={29}>{kg}</text>
            </g>
          ))}
          <text x={LEFT + N * C + 10} y={14} fontSize="10" fill="var(--fig-muted)">value</text>
          <text x={LEFT + N * C + 10} y={29} fontSize="10" fill="var(--fig-muted)">kg (limit {CAP})</text>
          {s.pop.map((g, r) => (
            <g key={r}>
              {g.map((on, i) => (
                <rect key={i} x={LEFT + i * C + 2} y={TOP + r * 24} width={C - 4} height={19} rx={4}
                  fill={on ? 'var(--fig-accent)' : 'transparent'} fillOpacity={weight(g) > CAP ? 0.25 : 0.85}
                  stroke={on ? 'none' : 'var(--fig-line-strong)'} />
              ))}
              <text x={LEFT + N * C + 10} y={TOP + r * 24 + 14} fontSize="11"
                fill={weight(g) > CAP ? 'var(--fig-bad)' : 'var(--fig-ink)'}>
                {weight(g) > CAP ? `${weight(g)} kg, too heavy` : value(g)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <Playback onReset={() => restart(s.mutate, s.seed + 1)} onStep={() => { setHits(null); set(step); }}
        playing={playing} onTogglePlay={() => { setHits(null); toggle(); }} done={isDone(s)} />
    </Figure>
  );
}
