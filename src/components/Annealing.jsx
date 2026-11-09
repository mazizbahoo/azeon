import React, { useState } from 'react';
import { Button, Figure, Playback, Segmented, usePlayback } from './figure';

/* ── Simulated annealing on the landscape from Posts 57 and 71 ─
   Each move tries a random nearby point. Downhill is always
   accepted, uphill with probability e^(-rise / T). T shrinks a
   little after every move. Runs are seeded, so "200 runs" gives
   the same count every time. */

const XMAX = 10;
const f = x => 0.12 * (x - 6.2) ** 2 + Math.sin(1.7 * x) + 0.45 * Math.sin(4.3 * x) + 2.2;
const SAMPLES = Array.from({ length: 401 }, (_, i) => (XMAX * i) / 400);
const GLOBAL = SAMPLES.reduce((b, x) => (f(x) < f(b) ? x : b), 0);
const YMAX = Math.max(...SAMPLES.map(f));
const YMIN = f(GLOBAL);

const START = 1.2;
const T0 = 2;
const COLD = 0.02;
const COOLING = {
  slow: { label: 'Slow', rate: 0.997 },
  fast: { label: 'Fast', rate: 0.8 },
  none: { label: 'No bad moves', rate: 0 },
};

function mulberry32(a) {
  let s = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}

const start = (mode, seed) => ({ mode, seed, rng: seed * 7919, x: START, T: mode === 'none' ? 0 : T0, moves: 0, idle: 0, uphill: 0, done: false });

function move(s) {
  if (s.done) return s;
  const [r1, a] = mulberry32(s.rng);
  const [r2, b] = mulberry32(a);
  const x = Math.min(XMAX, Math.max(0, s.x + (r1 - 0.5) * 1.2));
  const rise = f(x) - f(s.x);
  const ok = rise <= 0 || (s.T > 0 && r2 < Math.exp(-rise / s.T));
  const T = s.T * COOLING[s.mode].rate;
  const cold = T < COLD;
  // Once cold it can only slide downhill; stop after 60 moves with no change.
  const idle = cold && !(ok && Math.abs(rise) > 1e-4) ? s.idle + 1 : 0;
  return {
    ...s, rng: b, T: cold ? 0 : T, moves: s.moves + 1, idle,
    x: ok ? x : s.x, uphill: s.uphill + (ok && rise > 0 ? 1 : 0), done: idle >= 60,
  };
}

const isDone = s => s.done;
const step = s => { let t = s; for (let i = 0; i < 8; i++) t = move(t); return t; };
const finish = s => { let t = s; while (!t.done) t = move(t); return t; };
const deepest = s => f(s.x) - YMIN < 0.05;

const RUNS = 200;
function manyRuns(mode) {
  let hits = 0;
  for (let k = 1; k <= RUNS; k++) if (deepest(finish(start(mode, k)))) hits++;
  return hits;
}

const W = 560;
const H = 240;
const PAD = 18;
const sx = x => PAD + (x / XMAX) * (W - 2 * PAD);
const sy = y => PAD + (1 - (y - YMIN) / (YMAX - YMIN)) * (H - 2 * PAD);
const PATH = SAMPLES.map((x, i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(f(x)).toFixed(1)}`).join(' ');

export default function Annealing() {
  const [s, set] = useState(() => start('slow', 1));
  const [hits, setHits] = useState(null);
  const [playing, toggle, stop] = usePlayback(s, set, step, isDone, 50);

  const restart = (mode, seed) => { stop(); setHits(null); set(start(mode, seed)); };

  let status = <>Press <b>Play</b> to start cooling</>;
  let tone;
  if (hits !== null) {
    status = <>Reached the deepest valley in <b>{hits} of {RUNS}</b> runs</>;
  } else if (s.done) {
    tone = deepest(s) ? 'good' : 'bad';
    status = deepest(s)
      ? <>Settled in the <b>deepest valley</b> after {s.moves} moves, {s.uphill} of them uphill</>
      : <><b>Stuck</b> at height {f(s.x).toFixed(2)} after {s.moves} moves. The deepest point is {YMIN.toFixed(2)}.</>;
  } else if (s.moves) {
    status = <>Move {s.moves} · height <b>{f(s.x).toFixed(2)}</b> · uphill moves accepted: {s.uphill}</>;
  }

  return (
    <Figure
      title="Cooling down"
      tools={
        <>
          <Segmented label="Cooling" value={s.mode} onChange={m => restart(m, s.seed)}
            options={Object.entries(COOLING).map(([value, c]) => ({ value, label: c.label }))} />
          <Button onClick={() => { stop(); setHits(manyRuns(s.mode)); }}>{RUNS} runs</Button>
        </>
      }
      status={status}
      tone={tone}
    >
      <div className="az-fig-well">
        <svg viewBox={`0 0 ${W} ${H}`} className="az-fig-svg" role="img"
          aria-label="A ball moving randomly on a curve with several valleys while the temperature drops">
          <path d={PATH} fill="none" stroke="var(--fig-line-strong)" strokeWidth={2} />
          <line x1={sx(GLOBAL)} x2={sx(GLOBAL)} y1={sy(YMIN) - 34} y2={sy(YMIN) - 16} stroke="var(--fig-muted)" strokeDasharray="3 3" />
          <text x={sx(GLOBAL)} y={sy(YMIN) - 40} textAnchor="middle" fontSize="10" fill="var(--fig-muted)">deepest</text>
          <circle cx={sx(s.x)} cy={sy(f(s.x)) - 7} r={7} fill="var(--fig-accent)" />
          <text x={W / 2 - 78} y={PAD + 3} textAnchor="end" fontSize="11" fill="var(--fig-muted)">Temperature</text>
          <rect x={W / 2 - 68} y={PAD - 5} width={136} height={8} rx={4} fill="none" stroke="var(--fig-line-strong)" />
          <rect x={W / 2 - 68} y={PAD - 5} width={136 * (s.T / T0)} height={8} rx={4} fill="var(--fig-accent)" />
          <text x={W / 2 + 78} y={PAD + 3} fontSize="11" fill="var(--fig-muted)">{s.T.toFixed(2)}</text>
        </svg>
      </div>
      <Playback onReset={() => restart(s.mode, s.seed + 1)} onStep={() => { setHits(null); set(step); }}
        playing={playing} onTogglePlay={() => { setHits(null); toggle(); }} done={s.done} />
    </Figure>
  );
}
