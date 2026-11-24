import React from 'react';
import { Figure } from './figure';

/* ── William Gasarch's three P vs NP polls (Post 77) ─────── */

const POLLS = [
  { year: 2002, no: 61, yes: 9, total: 100 },
  { year: 2012, no: 126, yes: 12, total: 152 },
  { year: 2019, no: 109, yes: 15, total: 124 },
];
const W = 560;
const X = 48;
const BAR = W - X - 8;
const ROW = 56;

export default function PollChart() {
  return (
    <Figure title="Does P = NP?" status={<>Left: <b>P ≠ NP</b> · middle: P = NP · right: don&apos;t know, or something else</>}>
      <svg viewBox={`0 0 ${W} ${ROW * 3}`} className="az-fig-svg" role="img"
        aria-label="P is not NP: 61% in 2002, 83% in 2012, 88% in 2019. P equals NP: 9%, 8%, 12%.">
        {POLLS.map((p, i) => {
          const no = (p.no / p.total) * BAR;
          const yes = (p.yes / p.total) * BAR;
          const y = i * ROW + 6;
          return (
            <g key={p.year}>
              <text x={0} y={y + 21} fontSize="13" fill="var(--fig-ink)">{p.year}</text>
              <rect x={X} y={y} width={BAR} height={32} rx={4} fill="none" stroke="var(--fig-line-strong)" />
              <rect x={X} y={y} width={no} height={32} rx={4} fill="var(--fig-accent)" fillOpacity={0.25} stroke="var(--fig-accent)" />
              <rect x={X + no + 2} y={y} width={yes - 2} height={32} rx={4} fill="var(--fig-muted)" fillOpacity={0.45} />
              <text x={X + 12} y={y + 21} fontSize="13" fill="var(--fig-ink)">{Math.round((p.no / p.total) * 100)}% ({p.no} of {p.total})</text>
              <text x={X + no + yes / 2 + 1} y={y + 21} fontSize="12" textAnchor="middle" fill="var(--fig-ink)">{Math.round((p.yes / p.total) * 100)}%</text>
            </g>
          );
        })}
      </svg>
    </Figure>
  );
}
