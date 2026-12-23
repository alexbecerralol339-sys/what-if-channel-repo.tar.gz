// What if? We found life on Mars. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// Mars is turned (marsSpin) so Jezero Crater faces the camera in sunlight. The Sun is toward -x.
import { flight, EARTH, MARS, add } from './format.js';

const INTRO = 6;
const LABEL = ['NOW', 'SPOTS', 'FOUND?', 'MESSAGE', 'AFTER'];

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock: (v) => LABEL[Math.round(Math.min(4, Math.max(0, v)))],
    even: true,
    marsSpin: -137.5 * Math.PI / 180, // Jezero (77.5 E) toward the camera's side, in daylight
    marks: [
      { lat: 18.4, lon: 77.5, t0: 1.5, t1: 20, text: 'JEZERO' },
      { lat: 4.5, lon: 135.6, t0: 26.5, t1: 31, text: 'WATER DEEP DOWN?' },
    ],
    signal: [31, 37.5], // the news leaves Mars as the third stop ends and reaches Earth as the fourth begins
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['WE FOUND', 'LIFE ON MARS'] },
    stops: [
      { year: 0, big: 'JEZERO', tick: 'NOW', t0: 0, t1: 8, name: 'MARS', line: ['A ROVER IS SEARCHING', 'AN ANCIENT LAKE BED'] },
      { year: 1, big: 'SPOTS', tick: 'SPOTS', t0: 14, t1: 20, name: 'MARS', line: ['ONE ROCK HAS SPOTS', 'THAT COULD HINT AT LIFE'] },
      { year: 2, big: 'ALIVE?', tick: 'FOUND?', t0: 25.5, t1: 31, name: 'MARS', line: ['WHAT IF WE FOUND', 'LIVING MICROBES?'] },
      { year: 3, big: '3-22 MIN', tick: 'MESSAGE', t0: 37.5, t1: 43, name: 'EARTH', line: ['THE NEWS TAKES', '3 TO 22 MINUTES'] },
      { year: 4, big: 'NOT ALONE', tick: 'AFTER', t0: 50, t1: 59, name: 'EARTH', line: ['LIFE COULD BE', 'COMMON IN SPACE'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(MARS, [-160, 60, 220]), q: MARS, v: [20, -8, -30] },
      { t: 0, p: add(MARS, [-21, 6, 12]), q: MARS },
      { t: 8, p: add(MARS, [-19, 9, 10]), q: MARS },
      { t: 14, p: add(MARS, [-15, 5, 8]), q: MARS }, // closer: the crater
      { t: 20, p: add(MARS, [-16, 7, 11]), q: MARS },
      { t: 25.5, p: add(MARS, [-12, -7, 20]), q: MARS }, // from below: the InSight site sits high, clear of the caption
      { t: 31, p: add(MARS, [-18, -6, 17]), q: MARS },
      { t: 33, p: [440, 40, -40], q: EARTH, v: [-170, -5, 25] }, // racing ahead of the message
      { t: 35.5, p: add(EARTH, [-8, 12, 48]), q: EARTH }, // Mars is off to the right: the message streaks in
      { t: 37.5, p: add(EARTH, [-12, 12, 46]), q: EARTH },
      { t: 43, p: add(EARTH, [-36, 14, -10]), q: EARTH },
      { t: 50, p: add(EARTH, [-40, 16, 26]), q: EARTH },
      { t: 59, p: add(EARTH, [-60, 24, 46]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
