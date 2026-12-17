// What if? Everyone became a millionaire. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The counter is days since everyone got the money. The prices are a "could", not a forecast.
import { flight, EARTH, MOON, add } from './format.js';

const INTRO = 6;

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock: (v) => `DAY ${Math.max(1, Math.floor(v))}`,
    even: true,
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['EVERYONE BECAME A MILLIONAIRE', 'ONE PLANET. ONE YEAR.'] },
    stops: [
      { year: 1, big: '$1M', tick: 'DAY 1', t0: 0, t1: 8, name: 'EARTH', line: ['EVERYONE WAKES UP', 'WITH A MILLION DOLLARS'] },
      { year: 7, big: 'I QUIT', tick: 'WEEK 1', t0: 14, t1: 20, name: 'EARTH', line: ['WHY GO TO WORK', "WHEN YOU'RE RICH?"] },
      { year: 30, big: 'EMPTY', tick: 'MONTH 1', t0: 25.5, t1: 31, name: 'EARTH', line: ['SHELVES EMPTY.', 'NOBODY RESTOCKS THEM'] },
      { year: 180, big: '$40', tick: 'MONTH 6', t0: 37.5, t1: 43, name: 'EARTH', line: ['A LOAF OF BREAD', 'COULD COST $40'] },
      { year: 365, big: '$1M = ?', tick: 'YEAR 1', t0: 50, t1: 58, name: 'MOON', line: ['THE PLANET', 'IS NO RICHER'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    // The Sun is toward -x, so +x is Earth's night side.
    keys: [
      { t: -INTRO, p: add(EARTH, [300, 90, 420]), q: EARTH, v: [-30, -8, -40] },
      { t: 0, p: add(EARTH, [38, 6, 14]), q: EARTH }, // night side: city lights
      { t: 8, p: add(EARTH, [34, 10, -24]), q: EARTH },
      { t: 11, p: add(EARTH, [-6, 30, -40]), q: EARTH, v: [-6, -2, 6] },
      { t: 14, p: add(EARTH, [-36, 10, 36]), q: EARTH }, // day side
      { t: 20, p: add(EARTH, [-44, 16, -22]), q: EARTH },
      { t: 25.5, p: add(EARTH, [0, 12, 50]), q: EARTH }, // the line between day and night
      { t: 31, p: add(EARTH, [14, 5, 48]), q: EARTH },
      { t: 37.5, p: add(EARTH, [-24, -6, 34]), q: EARTH },
      { t: 43, p: add(EARTH, [-40, -4, 10]), q: EARTH },
      { t: 50, p: add(MOON, [8, 4, -10]), q: EARTH }, // looking back from the Moon
      { t: 58, p: add(MOON, [12, 6, -6]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
