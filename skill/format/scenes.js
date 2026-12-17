// What if? The next 30 years. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
import { flight, EARTH, MOON, MARS, SUN, add } from './format.js';

const INTRO = 6;

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['THIRTY YEARS. ONE FLIGHT. NO CUTS.', 'EARTH → MOON → MARS → SUN'] },
    // show: the extra each stop builds (satellites are always on): ring, base, cities, mirrors
    stops: [
      { year: 2026, t0: 0, t1: 8, name: 'EARTH', line: ['EARTH AT NIGHT, UNDER', 'A CLOUD OF SATELLITES'] },
      { year: 2032, t0: 12, t1: 19, name: 'RING', show: 'ring', line: ['WHAT IF A RING CIRCLED THE', 'PLANET, WITH SPACE ELEVATORS?'] },
      { year: 2040, t0: 23.5, t1: 30, name: 'MOON', show: 'base', line: ['WHAT IF WE BUILT', 'A BASE ON THE MOON?'] },
      { year: 2048, t0: 36.5, t1: 43, name: 'MARS', show: 'cities', line: ['WHAT IF CITIES', 'ROSE ON MARS?'] },
      { year: 2056, t0: 53, t1: 60, name: 'SUN', show: 'mirrors', line: ['WHAT IF A SWARM OF', 'MIRRORS CIRCLED THE SUN?'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there)
    keys: [
      { t: -INTRO, p: add(EARTH, [300, 90, 420]), q: EARTH, v: [-30, -8, -40] },
      { t: 0, p: add(EARTH, [24, 8, 40]), q: EARTH },
      { t: 4, p: add(EARTH, [44, 10, 12]), q: EARTH, v: [1.5, 0.4, -7] },
      { t: 8, p: add(EARTH, [36, 12, -22]), q: EARTH },
      { t: 12, p: add(EARTH, [44, 26, -34]), q: EARTH },
      { t: 19, p: add(EARTH, [46, 18, 44]), q: EARTH },
      { t: 23.5, p: add(MOON, [-10, 3, 6]), q: MOON },
      { t: 30, p: add(MOON, [-8, 5, -6]), q: MOON },
      { t: 36.5, p: add(MARS, [-21, 6, 12]), q: MARS },
      { t: 43, p: add(MARS, [-18, 8, -13]), q: MARS },
      { t: 48, p: [12, 6, 40], q: EARTH, v: [-350, 0, 0] },
      { t: 53, p: add(SUN, [380, 50, 150]), q: SUN },
      { t: 60, p: add(SUN, [560, 160, -140]), q: SUN },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [8.0, 'whoosh'], [9.5, 'rise'], [11.9, 'ding'], [14.0, 'click'], [19.0, 'whoosh'], [23.4, 'ding'], [24.0, 'click'], [30.0, 'whoosh'], [36.4, 'ding'], [37.0, 'click'], [43.0, 'whoosh'], [47.6, 'whoosh'], [48.5, 'rise'], [52.4, 'ding']],
  }),
};
