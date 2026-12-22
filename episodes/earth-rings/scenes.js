// What if? Earth had rings. Everything about this video is here; the engine is format.js.
// Times are story seconds: 0 is the first stop, the intro runs before it.
// The Sun is toward -x. Earth leans 23.4 degrees (about x); the ring lies in its equatorial plane.
import { flight, EARTH, add } from './format.js';

const INTRO = 6;
const TILT = 23.4 * Math.PI / 180;
const LABEL = ['NOW', 'RINGS', 'EQUATOR', 'WINTER', 'LONG AGO?'];
// leaning away from the Sun (northern winter), the ring plane's normal is [sin, cos, 0]; this lies in it, on the sunlit side
const EDGE = [-Math.cos(TILT), Math.sin(TILT), 0], N = [Math.sin(TILT), Math.cos(TILT), 0];
const edgeOn = (t, d, up) => ({ t, p: [EDGE[0] * d + N[0] * up, EDGE[1] * d + N[1] * up, EDGE[2] * d], q: EARTH });

export default {
  flight: flight({
    intro: INTRO,
    tag: 'WHAT IF?',
    clock: (v) => LABEL[Math.round(Math.min(4, Math.max(0, v)))],
    even: true,
    tilt: () => TILT,
    leanToward: Math.PI / 2, // north pole leans away from the Sun: northern winter
    rings: { r0: 14, r1: 26, t: 14 }, // about 1.4 to 2.6 Earth radii, inside where a moon would be torn apart
    title: { year: 'WHAT IF?', t0: -INTRO + 0.6, t1: -0.3, line: ['EARTH HAD RINGS', 'LIKE SATURN'] },
    stops: [
      { year: 0, big: 'NONE', tick: 'NOW', t0: 0, t1: 8, name: 'EARTH', line: ['RINGS AROUND EARTH', 'TODAY: NONE'] },
      { year: 1, big: 'RINGS', tick: 'RINGS', t0: 14, t1: 20, name: 'EARTH', line: ['A BAND OF ICE', 'AND ROCK'] },
      { year: 2, big: 'LINE', tick: 'EQUATOR', t0: 25.5, t1: 31, name: 'EARTH', line: ['AT THE EQUATOR:', 'A THIN LINE OVERHEAD'] },
      { year: 3, big: 'SHADOW', tick: 'WINTER', t0: 37.5, t1: 43, name: 'EARTH', line: ["THE RING'S SHADOW", 'COULD CHILL WINTERS'] },
      { year: 4, big: '466M', tick: 'BEFORE', t0: 50, t1: 58.5, name: 'EARTH', line: ['EARTH MAY HAVE HAD', 'A RING BEFORE'] },
    ],
    // the camera: p where it is, q what it looks at, v its speed (leave v out to stop there).
    keys: [
      { t: -INTRO, p: add(EARTH, [-250, 120, 300]), q: EARTH, v: [25, -10, -30] },
      { t: 0, p: add(EARTH, [-40, 14, 20]), q: EARTH },
      { t: 8, p: add(EARTH, [-42, 18, -12]), q: EARTH },
      { t: 14, p: add(EARTH, [-60, 40, 50]), q: EARTH }, // back and above: the ring grows in
      { t: 20, p: add(EARTH, [-70, 34, 30]), q: EARTH },
      edgeOn(25.5, 62, 1.5), // in the ring's plane: edge on
      edgeOn(31, 58, 2.5),
      { t: 37.5, p: add(EARTH, [-50, 14, 10]), q: EARTH }, // from near the Sun's side: the shadow band on the winter half
      { t: 43, p: add(EARTH, [-50, 10, -12]), q: EARTH },
      { t: 50, p: add(EARTH, [-60, 62, 40]), q: EARTH }, // high above the ring's plane: the whole ring
      { t: 58.5, p: add(EARTH, [-50, 66, -30]), q: EARTH },
    ],
    sfx: [[-0.3, 'whoosh'], [0.0, 'ding'], [9, 'whoosh'], [13.9, 'ding'], [20, 'whoosh'], [25.4, 'ding'], [31, 'whoosh'], [37.4, 'ding'], [43, 'whoosh'], [49.9, 'ding']],
  }),
};
