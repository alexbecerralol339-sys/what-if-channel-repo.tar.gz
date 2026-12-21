// What if? The Moon disappeared. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is time since the Moon vanishes. The Sun is toward -x; Earth's night side faces +x.
import { flight, EARTH, MOON, add } from './format.js';

const INTRO = 6;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const TILT = 23.4 * Math.PI / 180;
// a view from high behind Earth looking out at the Moon, so the two stack up the tall frame
const u = [MOON[0] / Math.hypot(MOON[0], MOON[2]), 0, MOON[2] / Math.hypot(MOON[0], MOON[2])];
const behindEarth = (t, back, up) => ({ t, p: [-u[0] * back, up, -u[2] * back], q: [MOON[0] * 0.55, MOON[1] * 0.55, MOON[2] * 0.55] });
const clock = (v) => { const y = v / 365; return v < 0 ? 'NOW' : v < 1 ? `HOUR ${Math.floor(v * 24)}` : v < 365 ? `DAY ${Math.floor(v)}` : y < 1000 ? `YEAR ${Math.floor(y)}` : y < 1e6 ? `${Math.floor(y / 1000)}K YEARS` : `${Math.floor(y / 1e6)}M YEARS`; };

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true,
    moonGone: [14, 16], // gone on "vanished"
    // Earth's real tilt; in the last stop it wobbles, sped up from millions of years
    tilt: (T) => TILT + 0.32 * Math.sin((T - 50) * 1.6) * seg(T, 50, 53),
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['THE MOON', 'DISAPPEARED'] },
    stops: [
      { year: -1, big: '23.4°', tick: 'NOW', t0: 0, t1: 8, name: 'MOON', line: ['THE MOON HELPS KEEP', "EARTH'S TILT STEADY"] },
      { year: 0, big: 'GONE', tick: 'HOUR 0', t0: 14, t1: 20, name: 'MOON', line: ['WHAT IF THE MOON', 'JUST VANISHED?'] },
      { year: 0.5, big: 'TIDES', tick: 'HOUR 12', t0: 25.5, t1: 31, name: 'EARTH', line: ['TIDES COULD SHRINK', 'TO ABOUT A THIRD'] },
      { year: 30, big: 'DARK', tick: 'DAY 30', t0: 37.5, t1: 43, name: 'EARTH', line: ['EVERY NIGHT', 'LIKE A NEW MOON'] },
      { year: 3.65e8, big: 'WOBBLE', tick: 'LATER', t0: 50, t1: 59, name: 'EARTH', line: ["EARTH'S TILT COULD", 'WANDER MUCH MORE'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { ...behindEarth(-INTRO, 120, 200), v: [0, -15, 0] },
      behindEarth(0, 50, 95),
      behindEarth(8, 46, 88),
      behindEarth(14, 44, 84),
      behindEarth(20, 40, 76),
      { t: 25.5, p: add(EARTH, [-36, 10, 22]), q: EARTH }, // the day side: the oceans
      { t: 31, p: add(EARTH, [-20, 14, 40]), q: EARTH }, // round the front of Earth to the night side
      { t: 37.5, p: add(EARTH, [40, 8, 22]), q: EARTH }, // the night side
      { t: 43, p: add(EARTH, [30, 20, 44]), q: EARTH }, // leaves round the front, clear of Earth
      { t: 50, p: add(EARTH, [-70, 6, 4]), q: EARTH }, // from the sunlit side: the axis tilts in the frame
      { t: 59, p: add(EARTH, [-72, 8, -6]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
