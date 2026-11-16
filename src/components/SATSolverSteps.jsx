import React, { useState } from 'react';
import { Figure, Playback, Segmented, usePlayback } from './figure';

/* ── A tiny SAT solver, one step at a time (Post 74) ────────
   Tries true first, variables in order, with unit propagation.
   "Backtrack" is plain DPLL. "Learn" adds a clause after each
   conflict and jumps straight back to the decision to blame. */

const VARS = 5;
const CLAUSES = [[-1, -3, 4], [-1, -3, -4], [-1, 3, 5], [-1, 3, -5], [1, 2, 3], [1, -2, 5]];

const SUB = '₀₁₂₃₄₅';
export const lit = l => `${l < 0 ? '¬' : ''}x${SUB[Math.abs(l)]}`;
const val = (trail, l) => { const t = trail.find(e => Math.abs(e.lit) === Math.abs(l)); return t ? t.lit === l : null; };

function propagate(clauses, trail, emit) {
  for (;;) {
    let unit = null;
    for (let c = 0; c < clauses.length; c++) {
      if (clauses[c].some(l => val(trail, l) === true)) continue;
      const free = clauses[c].filter(l => val(trail, l) === null);
      if (!free.length) return c;
      if (free.length === 1 && !unit) unit = { c, lit: free[0] };
    }
    if (!unit) return -1;
    const level = trail.length ? trail[trail.length - 1].level : 0;
    trail.push({ lit: unit.lit, why: unit.c, level });
    emit('force', unit.c, unit.lit);
  }
}

export function solve(learn) {
  const clauses = CLAUSES.map(c => [...c]);
  let trail = [];
  let conflicts = 0;
  const steps = [{ kind: 'start', clause: -1, trail: [], count: clauses.length, conflicts }];
  const emit = (kind, clause, l) => steps.push({ kind, clause, lit: l, trail: trail.map(e => ({ ...e })), count: clauses.length, conflicts });

  for (;;) {
    const bad = propagate(clauses, trail, emit);
    if (bad < 0) {
      const v = Array.from({ length: VARS }, (_, i) => i + 1).find(x => val(trail, x) === null);
      if (!v) { emit('sat', -1); break; }
      const level = trail.length ? trail[trail.length - 1].level + 1 : 1;
      trail.push({ lit: v, why: null, level });
      emit('decide', -1, v);
      continue;
    }
    conflicts++;
    emit('conflict', bad);
    const level = trail[trail.length - 1].level;
    if (level === 0) { emit('unsat', -1); break; }

    if (learn) {
      // Resolve backwards until one literal from this level is left.
      let c = [...clauses[bad]];
      const levelOf = l => trail.find(e => e.lit === -l).level;
      for (let i = trail.length - 1; c.filter(l => levelOf(l) === level).length > 1; i--) {
        const e = trail[i];
        if (e.why === null || !c.includes(-e.lit)) continue;
        c = [...new Set([...c.filter(l => l !== -e.lit), ...clauses[e.why].filter(l => l !== e.lit)])];
      }
      c.sort((a, b) => Math.abs(a) - Math.abs(b));
      const back = Math.max(0, ...c.map(levelOf).filter(l => l < level));
      clauses.push(c);
      trail = trail.filter(e => e.level <= back);
      emit('learn', clauses.length - 1);
      steps[steps.length - 1].learned = c;
    } else {
      // Undo to the last decision not yet flipped, and flip it.
      let i = trail.length - 1;
      while (i >= 0 && !(trail[i].why === null && !trail[i].flipped)) i--;
      if (i < 0) { emit('unsat', -1); break; }
      const d = trail[i];
      trail = [...trail.slice(0, i), { lit: -d.lit, why: null, flipped: true, level: d.level }];
      emit('flip', -1, -d.lit);
    }
  }
  return steps;
}

const RUNS = { learn: solve(true), back: solve(false) };
const step = s => ({ ...s, i: Math.min(s.i + 1, RUNS[s.mode].length - 1) });
const isDone = s => s.i >= RUNS[s.mode].length - 1;
const setTo = l => `${lit(Math.abs(l))} = ${l > 0 ? 'true' : 'false'}`;

function describe(now) {
  switch (now.kind) {
    case 'decide': return <>Guess <b>{setTo(now.lit)}</b></>;
    case 'force': return <>Clause {now.clause + 1} forces <b>{setTo(now.lit)}</b></>;
    case 'conflict': return <>Clause {now.clause + 1} has no true literal left: <b>conflict {now.conflicts}</b></>;
    case 'learn': return <>Learned <b>clause {now.clause + 1}</b>, and jumped back</>;
    case 'flip': return <>Back up and flip the last guess: <b>{setTo(now.lit)}</b></>;
    case 'sat': return <><b>Satisfied</b> after {now.conflicts} conflicts</>;
    default: return <>Press <b>Step</b> to make the first guess</>;
  }
}

export default function SATSolverSteps() {
  const [s, set] = useState({ mode: 'learn', i: 0 });
  const [playing, toggle, stop] = usePlayback(s, set, step, isDone, 1100);
  const steps = RUNS[s.mode];
  const now = steps[s.i];
  const all = [...CLAUSES, ...steps.filter(t => t.kind === 'learn').map(t => t.learned)];

  return (
    <Figure
      title="A small SAT solver"
      tools={<Segmented label="After a conflict" value={s.mode} onChange={mode => { stop(); set({ mode, i: 0 }); }}
        options={[{ value: 'learn', label: 'Learn a clause' }, { value: 'back', label: 'Just backtrack' }]} />}
      status={describe(now)}
      tone={now.kind === 'conflict' ? 'bad' : now.kind === 'sat' ? 'good' : undefined}
    >
      <div className="az-cdcl">
        <div>
          <div className="az-fig-label">Variables</div>
          <div className="az-cdcl__row">
            {Array.from({ length: VARS }, (_, i) => {
              const v = val(now.trail, i + 1);
              return (
                <span key={i} className="az-fig-token" data-on={String(v !== null)}>
                  {lit(i + 1)}{v === null ? '' : v ? ' = T' : ' = F'}
                </span>
              );
            })}
          </div>
        </div>
        <div>
          <div className="az-fig-label">Clauses</div>
          <ol className="az-cdcl__clauses">
            {all.map((c, k) => {
              const shown = k < now.count;
              const sat = c.some(l => val(now.trail, l) === true);
              return (
                <li key={k} data-learned={String(k >= CLAUSES.length)} style={{ visibility: shown ? 'visible' : 'hidden' }}
                  data-now={String(now.clause === k)} data-bad={String(now.kind === 'conflict' && now.clause === k)} data-sat={String(sat)}>
                  <span className="az-cdcl__n">{k + 1}</span>
                  {c.map((l, j) => (
                    <React.Fragment key={l}>
                      {j > 0 && ' ∨ '}
                      <span data-false={String(val(now.trail, l) === false)}>{lit(l)}</span>
                    </React.Fragment>
                  ))}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <Playback onReset={() => { stop(); set({ ...s, i: 0 }); }} onBack={() => { stop(); set({ ...s, i: Math.max(0, s.i - 1) }); }}
        canBack={s.i > 0} onStep={() => set(step)} playing={playing} onTogglePlay={toggle} done={isDone(s)} />
    </Figure>
  );
}
