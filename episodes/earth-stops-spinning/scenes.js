// What if? Earth stopped spinning. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is time since Earth stops. The Sun is toward -x; Earth's night side faces +x.
import { flight, EARTH, add } from './format.js';

const INTRO = 6;
const STOP = 14; // Earth stops dead on "In an instant"
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const clock = (v) => (v < 0 ? 'NOW' : v < 60 ? `SECOND ${Math.floor(v)}` : v < 3600 ? `MINUTE ${Math.floor(v / 60)}` : v < 86400 ? `HOUR ${Math.floor(v / 3600)}` : v < 3.156e7 ? `DAY ${Math.floor(v / 86400)}` : `YEAR ${Math.floor(v / 3.156e7)}`);

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    spin: (T) => 1.15 + 0.25 * Math.min(T, STOP), // a fast, visible turn, then none
    fling: { t: STOP, dur: 11, count: 900 }, // loose things keep going east when the ground stops
    oceans: (T) => seg(T, 50.5, 57.5), // the seas drain to the poles during the last stop
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['EARTH STOPPED SPINNING', 'IN AN INSTANT'] },
    stops: [
      { year: -1, big: '1,670', tick: 'NOW', t0: 0, t1: 8, name: 'EARTH', line: ['KM/H: HOW FAST', 'THE EQUATOR SPINS'] },
      { year: 0, big: 'STOP', tick: 'SECOND 0', t0: STOP, t1: 20, name: 'EARTH', line: ['THE GROUND HALTS.', 'THE AIR DOES NOT'] },
      { year: 60, big: 'WIND', tick: 'MINUTE 1', t0: 25.5, t1: 31, name: 'EARTH', line: ['SUPERSONIC WINDS', 'COULD SWEEP THE EQUATOR'] },
      { year: 1.578e7, big: 'DAY', tick: 'MONTH 6', t0: 37.5, t1: 43, name: 'EARTH', line: ['ONE DAY LASTS', 'A WHOLE YEAR'] },
      { year: 3.156e8, big: 'OCEANS', tick: 'YEARS', t0: 50, t1: 58.5, name: 'EARTH', line: ['OCEANS COULD FLOW', 'TO THE POLES'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(EARTH, [300, 90, 420]), q: EARTH, v: [-30, -8, -40] },
      { t: 0, p: add(EARTH, [-30, 8, 36]), q: EARTH },
      { t: 8, p: add(EARTH, [-10, 12, 44]), q: EARTH },
      { t: STOP, p: add(EARTH, [-36, 8, 20]), q: EARTH },
      { t: 20, p: add(EARTH, [-24, 16, 38]), q: EARTH },
      { t: 25.5, p: add(EARTH, [-38, -6, -14]), q: EARTH },
      { t: 31, p: add(EARTH, [-30, 10, -34]), q: EARTH },
      { t: 37.5, p: add(EARTH, [-40, 8, 20]), q: EARTH }, // the side that keeps the Sun
      { t: 43, p: add(EARTH, [10, 10, 44]), q: EARTH }, // the line between day and night
      { t: 50, p: add(EARTH, [-38, -2, 14]), q: EARTH }, // the sunlit side, level with the equator: both poles in view
      { t: 58.5, p: add(EARTH, [-38, 4, -14]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
