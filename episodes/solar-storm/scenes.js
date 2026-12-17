// What if? A solar storm like 1859's hit today. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is time since the flare. The Sun is toward -x; Earth's night side faces +x.
import { flight, EARTH, SUN, add } from './format.js';

const INTRO = 5.7;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const clock = (v) => (v < 1 ? `MIN ${Math.round(v * 60)}` : v < 48 ? `HOUR ${Math.floor(v)}` : `DAY ${Math.floor(v / 24)}`);

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    // the storm cloud hits at 26.7: some satellites drop out, and not all come back
    satsOn: (T) => 1 - 0.45 * seg(T, 27.2, 30.7) + 0.3 * seg(T, 60, 66),
    // the flare at 0, its cloud hits Earth at 26.7; auroras spread toward the tropics by the last stop
    storm: { flare: 0, hit: 26.7, aurora: (T) => 0.3 * seg(T, 26.7, 30) + 0.3 * seg(T, 42.4, 46) + 0.4 * seg(T, 61.5, 65) },
    // night falls at 42.4: part of the grid fails, then comes back slowly
    lights: (T) => 1 - 0.6 * seg(T, 43.5, 46.5) + 0.5 * seg(T, 60, 66),
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ["A SOLAR STORM LIKE 1859'S", 'HIT US TODAY'] },
    stops: [
      { year: 0, big: 'FLARE', tick: 'HOUR 0', t0: 0, t1: 8, name: 'SUN', line: ['A GIANT FLARE', 'ERUPTS ON THE SUN'] },
      { year: 8 / 60, big: 'STATIC', tick: 'MIN 8', t0: 14.2, t1: 20, name: 'EARTH', line: ['THE FLASH ARRIVES.', 'RADIO GOES QUIET'] },
      { year: 17.6, big: 'HIT', tick: 'HOUR 17', t0: 26.7, t1: 36, name: 'EARTH', line: ['THE STORM CLOUD', 'SLAMS INTO EARTH'] },
      { year: 24, big: 'DARK', tick: 'HOUR 24', t0: 42.4, t1: 50, name: 'EARTH', line: ['GRIDS COULD FAIL', 'AS NIGHT FALLS'] },
      { year: 24 * 90, big: 'REPAIR', tick: 'MONTHS', t0: 58.5, t1: 68.3, name: 'EARTH', line: ['FIXES COULD TAKE', 'MONTHS, EVEN YEARS'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(SUN, [1500, 420, 1300]), q: SUN, v: [-150, -40, -140] },
      { t: 0, p: add(SUN, [380, 50, 150]), q: SUN },
      { t: 8, p: add(SUN, [430, 90, -170]), q: SUN },
      { t: 11, p: [-1500, -190, 250], q: EARTH, v: [883, 147, -88] }, // riding out toward Earth
      { t: 14.2, p: add(EARTH, [-36, 8, 20]), q: EARTH }, // day side
      { t: 20, p: add(EARTH, [-24, 16, 38]), q: EARTH },
      { t: 26.7, p: add(EARTH, [-6, 10, 58]), q: EARTH }, // side on: the storm cloud sweeps in from the left
      { t: 36, p: add(EARTH, [40, 14, 34]), q: EARTH },
      { t: 42.4, p: add(EARTH, [38, 6, 14]), q: EARTH }, // night side
      { t: 50, p: add(EARTH, [34, 10, -24]), q: EARTH },
      { t: 58.5, p: add(EARTH, [44, 18, 30]), q: EARTH },
      { t: 68.3, p: add(EARTH, [60, 20, -20]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [14.1, 'ding'], [20, 'whoosh'], [26.6, 'ding'], [36, 'whoosh'], [42.3, 'ding'], [50, 'whoosh'], [58.4, 'ding']],
  }),
};
