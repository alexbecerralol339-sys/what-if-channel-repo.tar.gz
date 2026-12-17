// What if? The power went out for a week. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is hours after the blackout. The camera stays on Earth's night side, where the lights are.
import { flight, EARTH, add } from './format.js';

const INTRO = 6;
const OUT = 2.3, BACK = 50.8; // the grids fail on "fails at once"; the lights return on "Day seven"
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
// share of city lights on: all, then a few percent (hospitals on generators), then back one city at a time
const lights = (T) => 1 - 0.97 * seg(T, OUT, OUT + 3) + 0.97 * seg(T, BACK, BACK + 6);
const clock = (v) => (v < 24 ? `HOUR ${Math.floor(v)}` : `DAY ${Math.floor(v / 24)}`);

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    lights,
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['THE POWER WENT OUT', 'EVERYWHERE, FOR A WEEK'] },
    stops: [
      { year: 0, big: 'OFF', tick: 'HOUR 0', t0: 0, t1: 8, name: 'EARTH', line: ['EVERY GRID ON EARTH', 'FAILS AT ONCE'] },
      { year: 6, big: 'DEAD', tick: 'HOUR 6', t0: 14, t1: 20, name: 'EARTH', line: ['CELL TOWER BATTERIES', 'RUN OUT'] },
      { year: 48, big: 'SPOIL', tick: 'DAY 2', t0: 25.5, t1: 31, name: 'EARTH', line: ['FREEZERS THAW.', 'TAPS COULD RUN DRY'] },
      { year: 96, big: 'FUEL', tick: 'DAY 4', t0: 37.5, t1: 43, name: 'EARTH', line: ['HOSPITAL GENERATORS', 'RUN LOW ON DIESEL'] },
      { year: 168, big: 'ON', tick: 'DAY 7', t0: 50, t1: 58, name: 'EARTH', line: ['THE LIGHTS COME BACK', 'ONE CITY AT A TIME'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    // The Sun is toward -x; every view here is from the +x (night) side.
    keys: [
      { t: -INTRO, p: add(EARTH, [300, 90, 420]), q: EARTH, v: [-30, -8, -40] },
      { t: 0, p: add(EARTH, [38, 6, 14]), q: EARTH },
      { t: 8, p: add(EARTH, [34, 10, -24]), q: EARTH },
      { t: 11, p: add(EARTH, [52, 26, -6]), q: EARTH, v: [0, -3, 8] },
      { t: 14, p: add(EARTH, [30, 10, 40]), q: EARTH },
      { t: 20, p: add(EARTH, [46, 18, 26]), q: EARTH },
      { t: 25.5, p: add(EARTH, [44, -12, -22]), q: EARTH },
      { t: 31, p: add(EARTH, [38, -6, -34]), q: EARTH },
      { t: 37.5, p: add(EARTH, [26, 24, 38]), q: EARTH },
      { t: 43, p: add(EARTH, [44, 22, 10]), q: EARTH },
      { t: 50, p: add(EARTH, [40, 6, 26]), q: EARTH },
      { t: 58, p: add(EARTH, [36, 12, -26]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
