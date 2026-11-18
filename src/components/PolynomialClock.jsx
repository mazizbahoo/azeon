import React, { useState } from 'react';
import { Figure, Segmented } from './figure';

/* ── How fast is n^k? (Post 75) ─────────────────────────────
   One billion steps per second, against brute force 2^n.
   All sizes are kept as log10 so nothing overflows. */

const SPEED = 9;
const YEAR = Math.log10(3.156e7);
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = n => String(n).split('').map(d => SUP[+d]).join('');

function duration(l) {
  if (l < -3) return 'under a millisecond';
  const s = 10 ** l;
  if (l < 0) return `${Math.round(s * 1000)} ms`;
  if (s < 60) return `${s.toFixed(s < 10 ? 1 : 0)} seconds`;
  if (s < 3600) return `${(s / 60).toFixed(0)} minutes`;
  if (s < 86400) return `${(s / 3600).toFixed(1)} hours`;
  if (l < YEAR) return `${Math.round(s / 86400)} days`;
  const y = l - YEAR;
  return y < 6 ? `${Math.round(10 ** y).toLocaleString('en-US')} years` : `${(10 ** (y - Math.floor(y))).toFixed(0)} × 10${sup(Math.floor(y))} years`;
}

export default function PolynomialClock() {
  const [k, setK] = useState(3);
  const [n, setN] = useState(100);
  const poly = k * Math.log10(n) - SPEED;
  const brute = n * Math.log10(2) - SPEED;
  const rows = [[`n${sup(k)}`, poly, true], ['2ⁿ', brute, false]];

  return (
    <Figure
      title="Polynomial is not the same as fast"
      tools={<Segmented label="Input size" value={n} onChange={setN}
        options={[50, 100, 1000].map(v => ({ value: v, label: `n = ${v}` }))} />}
      status={poly < brute
        ? <>n{sup(k)} beats brute force here</>
        : <>At this size, <b>brute force is still quicker</b></>}
    >
      <label className="az-poly__slider">
        <span>Exponent: {k}</span>
        <input type="range" className="az-fig-range" min={1} max={20} value={k} onChange={e => setK(+e.target.value)} aria-label="Exponent of the polynomial" />
      </label>
      <table className="az-fig-table">
        <thead><tr><th>Steps</th><th>Time at a billion steps per second</th></tr></thead>
        <tbody>
          {rows.map(([name, l, on]) => (
            <tr key={name} data-on={String(on)}><td>{name}</td><td>{duration(l)}</td></tr>
          ))}
        </tbody>
      </table>
    </Figure>
  );
}
