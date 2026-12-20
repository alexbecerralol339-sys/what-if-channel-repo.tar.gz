// What if? Every satellite fell at once. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is time since the satellites start to fall. The Sun is toward -x; Earth's night side faces +x.
import { flight, EARTH, add } from './format.js';

const INTRO = 6;
const clock = (v) => (v < 0 ? 'NOW' : v < 48 ? `HOUR ${Math.floor(v)}` : `DAY ${Math.floor(v / 24)}`);

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    satsFall: { t0: 14, t1: 30 }, // low orbits from "they all fall", the high GPS orbits last
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['EVERY SATELLITE', 'FELL AT ONCE'] },
    stops: [
      { year: -1, big: '10,000+', tick: 'NOW', t0: 0, t1: 8, name: 'EARTH', line: ['WORKING SATELLITES', 'CIRCLE EARTH TODAY'] },
      { year: 0, big: 'FALL', tick: 'HOUR 0', t0: 14, t1: 20, name: 'EARTH', line: ['MOST WOULD', 'BURN UP IN THE AIR'] },
      { year: 1, big: 'NO GPS', tick: 'HOUR 1', t0: 25.5, t1: 31, name: 'EARTH', line: ['MAPS, PLANES AND', 'BANK CLOCKS COULD FAIL'] },
      { year: 24, big: 'BLIND', tick: 'DAY 1', t0: 37.5, t1: 43, name: 'EARTH', line: ['WEATHER FORECASTS', 'COULD GET WORSE'] },
      { year: 168, big: 'CABLES', tick: 'WEEK 1', t0: 50, t1: 59, name: 'EARTH', line: ['MOST INTERNET RUNS', 'ON UNDERSEA CABLES'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(EARTH, [300, 90, 420]), q: EARTH, v: [-30, -8, -40] },
      { t: 0, p: add(EARTH, [30, 14, 56]), q: EARTH }, // far enough to see the swarm
      { t: 8, p: add(EARTH, [10, 20, 60]), q: EARTH },
      { t: 14, p: add(EARTH, [40, 8, 30]), q: EARTH }, // the night side: streaks over the city lights
      { t: 20, p: add(EARTH, [44, 16, -10]), q: EARTH },
      { t: 25.5, p: add(EARTH, [36, 24, -30]), q: EARTH },
      { t: 31, p: add(EARTH, [20, 10, -48]), q: EARTH },
      { t: 37.5, p: add(EARTH, [-30, 14, -36]), q: EARTH }, // the day side
      { t: 43, p: add(EARTH, [-42, 8, -6]), q: EARTH },
      { t: 50, p: add(EARTH, [-20, 12, 40]), q: EARTH },
      { t: 59, p: add(EARTH, [10, 16, 46]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
