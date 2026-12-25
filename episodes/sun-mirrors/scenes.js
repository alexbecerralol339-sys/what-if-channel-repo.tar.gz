// What if? We surrounded the Sun with mirrors. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The swarm grows across the stops (mirrorsOn); at the end, seen from far away, the Sun dims (sunDim).
import { flight, SUN, EARTH, add } from './format.js';

const INTRO = 6;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const LABEL = ['NOW', 'FIRST', 'SWARM', 'BUILD', 'FAR AWAY'];

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock: (v) => LABEL[Math.round(Math.min(4, Math.max(0, v)))],
    even: true,
    // a few mirrors on "build", most of the swarm by the third stop, all of it by the fourth
    mirrorsOn: (T) => 0.03 * seg(T, 14, 16) + 0.57 * seg(T, 22, 30) + 0.4 * seg(T, 34, 42),
    mirrorCount: 12000,
    sunDim: (T) => seg(T, 50, 56),
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['WE SURROUNDED', 'THE SUN WITH MIRRORS'] },
    stops: [
      { year: 0, big: '600,000', tick: 'NOW', t0: 0, t1: 8, name: 'SUN', line: ['YEARS OF HUMAN ENERGY', 'IN ONE SECOND OF SUN'] },
      { year: 1, big: 'MIRRORS', tick: 'FIRST', t0: 14, t1: 20, name: 'SUN', line: ['WHAT IF WE BUILT', 'MIRRORS AROUND IT?'] },
      { year: 2, big: 'SWARM', tick: 'SWARM', t0: 25.5, t1: 31, name: 'SUN', line: ['BILLIONS OF MIRRORS', 'COULD CATCH ITS LIGHT'] },
      { year: 3, big: 'MERCURY', tick: 'BUILD', t0: 37.5, t1: 43, name: 'SUN', line: ['BUILDING IT COULD', 'TAKE A WHOLE PLANET'] },
      { year: 4, big: 'FADING', tick: 'FAR AWAY', t0: 50, t1: 59, name: 'SUN', line: ['FROM FAR AWAY, THE SUN', 'COULD SEEM TO FADE'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(EARTH, [-40, 14, 20]), q: SUN, v: [-150, -30, 20] }, // from Earth out toward the Sun
      { t: 0, p: add(SUN, [520, 90, 220]), q: SUN },
      { t: 8, p: add(SUN, [560, 120, -160]), q: SUN },
      { t: 14, p: add(SUN, [380, 60, 150]), q: SUN }, // close: the first mirrors
      { t: 20, p: add(SUN, [420, 100, -120]), q: SUN },
      { t: 25.5, p: add(SUN, [520, 160, 240]), q: SUN }, // back and above: the swarm
      { t: 31, p: add(SUN, [560, 200, -200]), q: SUN },
      { t: 37.5, p: add(SUN, [440, 80, 260]), q: SUN },
      { t: 43, p: add(SUN, [500, 140, -240]), q: SUN },
      { t: 50, p: add(SUN, [1300, 350, 1100]), q: add(SUN, [0, -260, 0]) }, // far away, aimed low so the Sun sits above the caption: it fades
      { t: 59, p: add(SUN, [1900, 500, 1500]), q: add(SUN, [0, -380, 0]) },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
