// What if? Aliens invaded Earth. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it. The counter is days.
import { flight, EARTH, MOON, MARS, add } from './format.js';

const INTRO = 6;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock: (v) => `DAY ${Math.floor(v)}`,
    even: true,
    // the ships: from beyond Mars, past the Moon, a swarm around Earth, then away
    fleet: {
      ships: 90,
      path: [
        [-INTRO, add(MARS, [300, 20, 60]), 40],
        // at Mars and the Moon: a little beyond the body and to the right of it, as the camera sees it
        [0, add(MARS, [16, -0.6, -1.3]), 10],
        [8, add(MARS, [7.6, -2.1, 13.6]), 10],
        [14, add(MOON, [8.4, -0.5, -1.1]), 5],
        [20, add(MOON, [3.7, -1.9, 7.1]), 5],
        [25.5, EARTH, 20],
        [50, EARTH, 20],
        [52, EARTH, 22],
        [58, add(EARTH, [200, 60, -300]), 60],
      ],
    },
    satsOn: (T) => 1 - seg(T, 26.5, 30) + seg(T, 52, 57), // they switch our satellites off; back when they leave
    lights: (T) => 1 - 0.95 * seg(T, 38.5, 41.5) + 0.95 * seg(T, 52, 57),
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['ALIENS INVADED EARTH', 'MARS → MOON → EARTH'] },
    stops: [
      { year: 0, big: 'BLIP', tick: 'DAY 0', t0: 0, t1: 8, name: 'MARS', line: ['TELESCOPES SPOT', 'SHIPS PASSING MARS'] },
      { year: 2, big: 'HELLO?', tick: 'DAY 2', t0: 14, t1: 20, name: 'MOON', line: ['EVERY RADIO DISH', 'SENDS A MESSAGE'] },
      { year: 3, big: 'NO GPS', tick: 'DAY 3', t0: 25.5, t1: 31, name: 'EARTH', line: ['THEY SWITCH OFF', 'OUR SATELLITES'] },
      { year: 4, big: 'DARK', tick: 'DAY 4', t0: 37.5, t1: 43, name: 'EARTH', line: ['CITIES GO DARK,', 'ONE BY ONE'] },
      { year: 7, big: 'GONE', tick: 'DAY 7', t0: 50, t1: 58, name: 'EARTH', line: ['THEN THEY LEAVE.', 'NO ONE KNOWS WHY'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(MARS, [160, 60, 220]), q: MARS, v: [-20, -8, -30] },
      { t: 0, p: add(MARS, [-21, 6, 12]), q: MARS },
      { t: 8, p: add(MARS, [-18, 8, -13]), q: MARS },
      { t: 14, p: add(MOON, [-12, 4, 7]), q: MOON },
      { t: 20, p: add(MOON, [-10, 6, -8]), q: MOON },
      { t: 25.5, p: add(EARTH, [30, 10, 50]), q: EARTH },
      { t: 31, p: add(EARTH, [44, 14, -28]), q: EARTH },
      { t: 37.5, p: add(EARTH, [38, 6, 14]), q: EARTH }, // night side
      { t: 43, p: add(EARTH, [34, 10, -24]), q: EARTH },
      { t: 50, p: add(EARTH, [44, 18, 30]), q: EARTH },
      { t: 58, p: add(EARTH, [60, 20, -20]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [8, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
