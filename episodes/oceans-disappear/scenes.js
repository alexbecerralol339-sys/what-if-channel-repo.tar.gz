// What if? The oceans disappeared. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is time since the oceans start to drain. The Sun is toward -x: every view is of the day side.
import { flight, EARTH, add } from './format.js';

const INTRO = 6;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const clock = (v) => (v < 0 ? 'NOW' : v < 60 ? `DAY ${Math.floor(v)}` : v < 365 ? `MONTH ${Math.floor(v / 30)}` : `YEAR ${Math.floor(v / 365)}`);

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    // the seas drain from the second stop: shelves and coasts first, the deep basins by the fourth stop
    dry: (T) => 0.55 * seg(T, 14, 26) + 0.45 * seg(T, 26, 39),
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['THE OCEANS', 'DISAPPEARED'] },
    stops: [
      { year: -1, big: '71%', tick: 'NOW', t0: 0, t1: 8, name: 'EARTH', line: ['OCEANS COVER', '71% OF EARTH'] },
      { year: 1, big: 'DRAIN', tick: 'DAY 1', t0: 14, t1: 20, name: 'EARTH', line: ['THE COASTS', 'CREEP OUTWARD'] },
      { year: 180, big: '11 KM', tick: 'MONTH 6', t0: 25.5, t1: 31, name: 'EARTH', line: ['THE DEEPEST TRENCH', 'COULD HIDE EVEREST'] },
      { year: 365, big: 'DRY', tick: 'YEAR 1', t0: 37.5, t1: 43, name: 'EARTH', line: ['RAIN COULD', 'ALMOST STOP'] },
      { year: 3650, big: 'AIR', tick: 'YEARS', t0: 50, t1: 58.5, name: 'EARTH', line: ['HALF OUR OXYGEN', 'COMES FROM THE SEA'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(EARTH, [-300, 90, 420]), q: EARTH, v: [30, -8, -40] },
      { t: 0, p: add(EARTH, [-38, 10, 16]), q: EARTH },
      { t: 8, p: add(EARTH, [-36, 6, -20]), q: EARTH },
      { t: 14, p: add(EARTH, [-30, 16, 30]), q: EARTH },
      { t: 20, p: add(EARTH, [-40, -4, 10]), q: EARTH },
      { t: 25.5, p: add(EARTH, [-34, 12, -26]), q: EARTH },
      { t: 31, p: add(EARTH, [-42, 4, 4]), q: EARTH },
      { t: 37.5, p: add(EARTH, [-30, 20, 26]), q: EARTH },
      { t: 43, p: add(EARTH, [-38, -10, -14]), q: EARTH },
      { t: 50, p: add(EARTH, [-40, 6, 18]), q: EARTH },
      { t: 58.5, p: add(EARTH, [-34, 14, -22]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
