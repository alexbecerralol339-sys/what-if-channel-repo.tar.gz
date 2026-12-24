// What if? Humans left Earth for 100 years. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is time since everyone leaves. The Sun is toward -x; Earth's night side faces +x.
import { flight, EARTH, MARS, add } from './format.js';

const INTRO = 6;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const HIDE = [-3, -0.5, -1.1]; // just inside Earth, on the side away from the camera: the ships wait out of sight
const clock = (v) => (v < 0 ? 'NOW' : v < 1 ? `DAY ${Math.floor(v * 365)}` : `YEAR ${Math.floor(v)}`);

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    // everyone launches on "leave", heads out toward Mars, and comes home at the very end
    fleet: {
      ships: 140,
      hideInside: true, // they launch from inside Earth, unseen
      path: [
        [-INTRO, HIDE, 1], [14, HIDE, 1],
        [16, EARTH, 16],
        [30, add(MARS, [-200, 10, 40]), 40],
        [50, add(MARS, [-200, 10, 40]), 40],
        [56.5, EARTH, 18],
      ],
    },
    // the lights stay on at first, then go out; a few come back as the ships return
    lights: (T) => 1 - 0.97 * seg(T, 28, 33) + 0.5 * seg(T, 55.5, 58), // out on "could go out within days"
    // low orbits come down over the decades; the high GPS orbits would start only after the video ends
    satsFall: { t0: 36, t1: 90 },
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['HUMANS LEFT EARTH', 'FOR 100 YEARS'] },
    stops: [
      { year: -1, big: '8 BILLION', tick: 'NOW', t0: 0, t1: 8, name: 'EARTH', line: ['PEOPLE LIGHT UP', 'THE NIGHT'] },
      { year: 0, big: 'LEAVE', tick: 'LEAVE', t0: 14, t1: 20, name: 'EARTH', line: ['WHAT IF EVERYONE', 'LEFT AT ONCE?'] },
      { year: 3 / 365, big: 'DARK', tick: 'DAY 3', t0: 25.5, t1: 31, name: 'EARTH', line: ['THE LIGHTS COULD', 'GO OUT IN DAYS'] },
      { year: 30, big: 'FALLING', tick: 'YEAR 30', t0: 37.5, t1: 43, name: 'EARTH', line: ['LOW SATELLITES', 'COME DOWN'] },
      { year: 100, big: 'WILD', tick: 'YEAR 100', t0: 50, t1: 59, name: 'EARTH', line: ['FORESTS COULD', 'TAKE BACK CITIES'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(EARTH, [300, 90, 420]), q: EARTH, v: [-30, -8, -40] },
      { t: 0, p: add(EARTH, [38, 6, 14]), q: EARTH }, // the night side: the lights
      { t: 8, p: add(EARTH, [34, 24, 30]), q: EARTH }, // high, so the flight round to the far side stays clear of Earth
      { t: 14, p: add(EARTH, [-50, 30, 10]), q: [20, 0, -5] }, // behind Earth, looking out toward Mars: the fleet launches
      { t: 20, p: add(EARTH, [-60, 40, 10]), q: [60, 0, -10] }, // and streams away above Earth
      { t: 25.5, p: add(EARTH, [38, 8, 20]), q: EARTH },
      { t: 31, p: add(EARTH, [34, 12, -22]), q: EARTH },
      { t: 37.5, p: add(EARTH, [40, 10, 34]), q: EARTH },
      { t: 43, p: add(EARTH, [44, 16, -10]), q: EARTH },
      { t: 50, p: add(EARTH, [44, 18, 30]), q: EARTH },
      { t: 59, p: add(EARTH, [60, 22, -16]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
