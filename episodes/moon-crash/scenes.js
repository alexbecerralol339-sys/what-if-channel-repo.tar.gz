// What if? The Moon crashed into Earth. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is the Moon's distance from Earth. The Sun is toward -x: the views are of the lit side.
import { flight, EARTH, MOON, add } from './format.js';

const INTRO = 6;
const FALL = { start: 8, breakup: 32.3, r: 28 }; // torn apart on "torn apart"
// where the Moon is (the same path format.js draws), to aim the camera; then a view from high behind
// Earth looking out at the Moon, so the two stack up the tall frame: Earth low, the Moon above
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
function moonAt(T) {
  const r0 = Math.hypot(MOON[0], MOON[2]), p = seg(T, FALL.start, FALL.breakup), r = r0 + (FALL.r - r0) * p * p;
  const a = Math.atan2(MOON[2], MOON[0]) + 0.05 * Math.min(T, FALL.breakup) - 0.5 * p * p;
  return [Math.cos(a) * r, MOON[1] * (r / r0), Math.sin(a) * r];
}
function behindEarth(T, back, up) {
  const m = moonAt(T), d = Math.hypot(m[0], m[2]), u = [m[0] / d, 0, m[2] / d];
  return { t: T, p: [-u[0] * back, up, -u[2] * back], q: [m[0] * 0.55, m[1] * 0.55, m[2] * 0.55] };
}
// the pieces' centre after the break-up (they orbit on at about 0.12 rad/s)
function piecesAt(T) {
  const m = moonAt(FALL.breakup), a = Math.atan2(m[2], m[0]) - 0.12 * (T - FALL.breakup); // the pieces' mean speed in format.js
  return [Math.cos(a) * FALL.r, m[1], Math.sin(a) * FALL.r];
}
// the counter: stops are 0..4 on the timeline; it shows the Moon's distance
const KM = [384400, 100000, 18000, 18000, 0];
const clock = (v) => { const i = Math.min(3, Math.floor(v)), f = v - i; return `${Math.round(KM[i] + (KM[i + 1] - KM[i]) * f).toLocaleString('en-US')} KM`; };

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    // falls from 8, is torn apart at the Roche limit (r 28, about 2.9 Earth radii) at 32.3, pieces rain from 46
    moonfall: { ...FALL, rain: [46, 57] },
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['THE MOON CRASHED', 'INTO EARTH'] },
    stops: [
      { year: 0, big: '384,400', tick: 'NOW', t0: 0, t1: 8, name: 'MOON', line: ['KM: HOW FAR AWAY', 'THE MOON IS TODAY'] },
      { year: 1, big: 'CLOSER', tick: 'CLOSER', t0: 14, t1: 20, name: 'MOON', line: ['TIDES COULD', 'FLOOD THE COASTS'] },
      { year: 2, big: 'BREAK', tick: 'BREAK', t0: 25.5, t1: 35, name: 'MOON', line: ["EARTH'S PULL COULD", 'TEAR IT APART'] },
      { year: 3, big: 'RING', tick: 'RING', t0: 37.5, t1: 43, name: 'EARTH', line: ['THE PIECES COULD', 'CIRCLE EARTH AS A RING'] },
      { year: 4, big: 'IMPACT', tick: 'IMPACT', t0: 50, t1: 59, name: 'EARTH', line: ['MANY PIECES COULD', 'RAIN DOWN ON EARTH'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { ...behindEarth(-INTRO, 120, 200), v: [0, -15, 0] },
      behindEarth(0, 50, 95),
      behindEarth(8, 46, 88),
      behindEarth(14, 42, 78),
      behindEarth(20, 36, 66),
      behindEarth(25.5, 30, 52),
      (() => { const c = piecesAt(35), d = Math.hypot(c[0], c[2]); return { t: 35, p: [-c[0] / d * 26, 46, -c[2] / d * 26], q: [c[0] * 0.6, c[1] * 0.6, c[2] * 0.6] }; })(), // still on the pieces
      { t: 37.5, p: add(EARTH, [-20, 60, 40]), q: EARTH }, // from above: the ring
      { t: 43, p: add(EARTH, [20, 55, -40]), q: EARTH },
      { t: 50, p: add(EARTH, [-30, 16, 34]), q: EARTH },
      { t: 59, p: add(EARTH, [-34, 12, -24]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [35, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
