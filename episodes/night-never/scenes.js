// What if? Night never came. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// Earth leans its north pole toward the Sun (northern summer), so the Arctic has no night; then
// the whole night side lights up (daylight) and, at the end, the stars fade (starsOn). The Sun is toward -x.
import { flight, EARTH, add } from './format.js';

const INTRO = 6;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const TILT = 23.4 * Math.PI / 180;
const LABEL = ['NOW', 'DAY 1', 'WEEK 1', 'YEAR 1', 'LATER'];

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock: (v) => LABEL[Math.round(Math.min(4, Math.max(0, v)))],
    even: true,
    tilt: () => -TILT,
    leanToward: Math.PI / 2, // north pole toward the Sun
    daylight: (T) => seg(T, 22.5, 25.5), // night ends on "the night side lights up for good"
    starsOn: (T) => 1 - seg(T, 52.3, 56.5), // the stars go on "never see the stars"
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['NIGHT', 'NEVER CAME'] },
    stops: [
      { year: 0, big: '24 HOURS', tick: 'NOW', t0: 0, t1: 8, name: 'EARTH', line: ['IN ARCTIC SUMMER,', 'THE SUN NEVER SETS'] },
      { year: 1, big: 'NO NIGHT', tick: 'DAY 1', t0: 14, t1: 20, name: 'EARTH', line: ['WHAT IF NIGHT', 'NEVER CAME ANYWHERE?'] },
      { year: 2, big: 'SLEEP?', tick: 'WEEK 1', t0: 25.5, t1: 31, name: 'EARTH', line: ['OUR BODY CLOCKS', 'COULD GET LOST'] },
      { year: 3, big: 'WILD', tick: 'YEAR 1', t0: 37.5, t1: 43, name: 'EARTH', line: ['NIGHT ANIMALS COULD', 'LOSE THEIR WORLD'] },
      { year: 4, big: 'NO STARS', tick: 'LATER', t0: 50, t1: 58.5, name: 'EARTH', line: ['WE MIGHT NEVER SEE', 'THE STARS AGAIN'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(EARTH, [300, 120, 420]), q: EARTH, v: [-30, -10, -40] },
      { t: 0, p: add(EARTH, [-16, 46, 4]), q: EARTH }, // straight over the (Sun-tilted) north pole: the Arctic lit, night below
      { t: 8, p: add(EARTH, [-14, 46, -8]), q: EARTH },
      { t: 14, p: add(EARTH, [36, 12, 24]), q: EARTH }, // the night side lights up
      { t: 20, p: add(EARTH, [38, 8, -14]), q: EARTH },
      { t: 25.5, p: add(EARTH, [30, 10, 30]), q: EARTH },
      { t: 31, p: add(EARTH, [20, 18, 38]), q: EARTH },
      { t: 37.5, p: add(EARTH, [24, 20, -36]), q: EARTH },
      { t: 43, p: add(EARTH, [38, 14, -20]), q: EARTH },
      { t: 50, p: add(EARTH, [60, 30, 60]), q: EARTH }, // back out among the stars, as they fade
      { t: 58.5, p: add(EARTH, [80, 40, 20]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
