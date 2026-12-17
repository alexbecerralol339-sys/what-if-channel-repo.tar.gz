// What if? The Sun exploded. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is minutes after the explosion. Light times are real (average distances);
// the blast's four hours assumes debris at about 10,000 km/s.
import { flight, EARTH, MOON, MARS, SUN, add } from './format.js';

const INTRO = 6, BOOM = 5.8; // the core collapses on "The core collapses"
const clock = (v) => {
  if (v >= 60) return `T+${(v / 60).toFixed(1)} H`;
  const s = Math.round(v * 60);
  return `T+${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock,
    even: true, // one equal step per stop: 8:20 and 8:21 would sit on top of each other by value
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['THE SUN EXPLODED. ONE SHOT.', 'SUN → EARTH → MOON → MARS'] },
    // the light reaches Earth as its stop starts and Mars as its stop starts; the blast reaches Earth last
    nova: { t: BOOM, light: [[14, EARTH], [37.5, MARS]], blast: [50, EARTH] },
    stops: [
      { year: 0, big: '0:00', t0: 0, t1: 8, name: 'SUN', line: ["THE SUN CAN'T EXPLODE.", 'BUT WHAT IF IT DID?'] },
      { year: 8 + 20 / 60, big: '8:20', t0: 14, t1: 20, name: 'EARTH', line: ['THE FLASH REACHES EARTH', '8 MIN 20 S LATER'] },
      { year: 8 + 21 / 60, big: '8:21', t0: 25.5, t1: 31, name: 'MOON', line: ['THE MOON LIGHTS UP', 'WITHIN A SECOND OF US'] },
      { year: 12 + 40 / 60, big: '12:40', t0: 37.5, t1: 43, name: 'MARS', line: ['MARS SEES IT ABOUT', 'FOUR MINUTES AFTER US'] },
      { year: 240, big: '~4 HRS', t0: 50, t1: 58, name: 'EARTH', line: ['THE BLAST WAVE', 'REACHES EARTH'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there)
    keys: [
      { t: -INTRO, p: add(SUN, [1500, 420, 1300]), q: SUN, v: [-150, -40, -140] },
      { t: 0, p: add(SUN, [380, 50, 150]), q: SUN },
      { t: 8, p: add(SUN, [430, 90, -170]), q: SUN },
      { t: 11, p: [-1500, -190, 250], q: EARTH, v: [883, 147, -88] }, // riding out with the light
      { t: 14, p: add(EARTH, [24, 8, 40]), q: EARTH },
      { t: 20, p: add(EARTH, [36, 12, -22]), q: EARTH },
      { t: 25.5, p: add(MOON, [-10, 3, 6]), q: MOON },
      { t: 31, p: add(MOON, [-8, 5, -6]), q: MOON },
      { t: 37.5, p: add(MARS, [-21, 6, 12]), q: MARS },
      { t: 43, p: add(MARS, [-18, 8, -13]), q: MARS },
      { t: 50, p: add(EARTH, [30, 10, 36]), q: EARTH },
      { t: 58, p: add(EARTH, [40, 16, -30]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [BOOM - 0.2, 'rise'], [9, 'whoosh'], [11, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [48.8, 'rise'], [50.3, 'ding']],
  }),
};
