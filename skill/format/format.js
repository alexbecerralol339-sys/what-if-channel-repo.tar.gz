// what-if-flight: the engine. One continuous camera flight past Earth, the Moon, Mars and
// the Sun, drawn in dark blue and gold. The planets are rasterised from real maps
// (assets/maps) into scan lines whose thickness follows how bright that point of the map is.
// scenes.js calls flight({ stops, keys, ... }); everything about one video lives there.
// Times are story seconds: 0 is the first stop, the intro runs before 0. Not to scale.

let W = 1920, H = 1080, CX = 960, CY = 540, F = 1400, SHIFT = 170, SHIFTY = 0;
// Where the words go. Set per size in sizeTo(); 16:9 values here.
let LAY = { fig: [150, 116, 26], tag: [1770, 116, 22, 'TAG · NOT TO SCALE'], year: [1770, 888, 26], tl: [150, 1250, 880, 18], big: [150, 330, 200, 26, 520, 1100], transit: [150, 210, 30], right: 1770, lead: 24 };
function sizeTo(s) {
  W = s.W; H = s.H;
  if (!s.portrait) return;
  const { left, right, top } = s.safe, x = left + 21;
  CX = W / 2; CY = H / 2; SHIFT = 0; SHIFTY = 170; F = 1600;
  LAY = { fig: [x, top + 50, 30], tag: [right, top + 50, 19, 'NOT TO SCALE'], year: [right, top + 140, 26], tl: [x, right - 220, top + 130, 20], big: [x, top + 400, 230, 28, 460, right - x], transit: [x, top + 330, 34], right, lead: 30 };
}
const BLUE = '#071330', GRID = '#1d3a78', GOLD = '#E0B04A', PALE = '#F7DE9A';
const GOLD_RGB = [224, 176, 74], PALE_RGB = [247, 222, 154];
const TAU = Math.PI * 2, RAD = Math.PI / 180;

// ---- maps, read once into brightness arrays ---------------------------------
async function loadMap(file) {
  const img = new Image();
  img.src = new URL(`./assets/maps/${file}`, import.meta.url).href;
  await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, a = new Float32Array(c.width * c.height);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255;
  return { w: c.width, h: c.height, a };
}
const MAPS = Object.fromEntries(await Promise.all([['day', 'earth_day.png'], ['night', 'earth_night.png'], ['moon', 'moon.png'], ['mars', 'mars.png']].map(async ([k, f]) => [k, await loadMap(f)])));
function sample(m, lon, lat) {
  let u = lon / TAU + 0.5; u -= Math.floor(u);
  const x = Math.min(m.w - 1, (u * m.w) | 0), y = Math.min(m.h - 1, Math.max(0, ((0.5 - lat / Math.PI) * m.h) | 0));
  return m.a[y * m.w + x];
}

// ---- small maths ------------------------------------------------------------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const seg = (T, a, b) => clamp((T - a) / (b - a), 0, 1);
const lerp = (a, b, p) => a + (b - a) * p;
const sp = (T, t0, w = 16) => { const t = T - t0; return t <= 0 ? 0 : 1 - (1 + w * t) * Math.exp(-w * t); }; // critically damped: never overshoots
const expIn = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : (Math.pow(2, 10 * p) - 1) / 1023);
const expOut = (p) => 1 - expIn(1 - p);
const smooth = (p) => p * p * p * (p * (p * 6 - 15) + 10);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
const rotY = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const rotX = (v, a) => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const fmt = (n) => Math.round(n).toLocaleString('en-US');

// ---- the world (not to scale) -----------------------------------------------
export const EARTH = [0, 0, 0], MOON = [55, 3, 45], MARS = [880, 12, -160], SUN = [-3000, -500, 300];
export { add };
// set by flight(cfg)
let STOPS = [], KEYS = [], INTRO = 0, TITLE = null, TAG = 'WHAT IF?', END = 60, EVEN = false, NOVA = null, LIGHTS = null, FLEET = null, SATS_ON = null, SPIN = null, FLING = null, OCEANS = null, STORM = null, DRY = null, MOONFALL = null, SATS_FALL = null, MOON_GONE = null, TILT = null, LEAN = 0, RINGS = null, MARS_SPIN = 0, MARKS = null, SIGNAL = null, MIRRORS_ON = null, SUN_DIM = null, MIRROR_N = 3200, DAYLIGHT = null, STARS_ON = null, SHIPS = null;
let CLOCK = (v) => `YEAR ${Math.floor(v)}`;
// when a stop's extra (satellites are always on) starts: the t0 of the stop that shows it
const NEVER = 1e9; // a stop extra that no stop shows starts never (Infinity would turn the easing maths into NaN)
const at = (show) => (STOPS.find((s) => s.show === show) || { t0: NEVER }).t0;
const stopOf = (show) => STOPS.find((s) => s.show === show) || { t0: NEVER, t1: -NEVER };
const R = { earth: 10, moon: 2.7, mars: 5.3, sun: 110 };
function camera(T) {
  let i = 0; while (i < KEYS.length - 2 && T >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], dt = b.t - a.t, s = clamp((T - a.t) / dt, 0, 1);
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
  const va = a.v || [0, 0, 0], vb = b.v || [0, 0, 0];
  const p = [0, 1, 2].map((k) => h00 * a.p[k] + h10 * dt * va[k] + h01 * b.p[k] + h11 * dt * vb[k]);
  const q = [0, 1, 2].map((k) => lerp(a.q[k], b.q[k], smooth(s)));
  const f = norm(sub(q, p)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  return { p, f, r, u };
}
function project(cam, X) {
  const d = sub(X, cam.p), z = dot(d, cam.f);
  if (z < 0.5) return null;
  return { x: CX + SHIFT + (F * dot(d, cam.r)) / z, y: CY + SHIFTY - (F * dot(d, cam.u)) / z, z, s: F / z };
}
const onScreen = (pr, m = 0) => pr && pr.x > -m && pr.x < W + m && pr.y > -m && pr.y < H + m;

// ---- drawing layer (our own canvas, copied to the frame once) ----------------
let L = null, g = null, S = null, TILE = null;
function layer() {
  if (!L) {
    L = document.createElement('canvas'); L.width = W; L.height = H; g = L.getContext('2d');
    S = document.createElement('canvas');
    TILE = document.createElement('canvas'); TILE.width = TILE.height = 10;
    const t = TILE.getContext('2d'); t.strokeStyle = GOLD; t.lineWidth = 1.6;
    t.beginPath(); t.moveTo(-1, 11); t.lineTo(11, -1); t.stroke();
  }
  return g;
}
function font(size, weight = 700, track = 0) { g.font = `${weight} ${size}px Geist`; g.letterSpacing = `${track}px`; }
function line(pts, { w = 2, color = GOLD, dashed = false, alpha = 1, core = true } = {}) {
  if (pts.length < 2) return;
  g.save(); g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(dashed ? [10, 8] : []);
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.strokeStyle = color; g.lineWidth = dashed ? w * 0.6 : w; g.stroke();
  if (core && !dashed && w >= 2) { g.strokeStyle = PALE; g.lineWidth = w * 0.3; g.stroke(); }
  g.restore();
}
function label(str, x, y, { size = 24, weight = 700, track = 0.2, align = 'left', color = GOLD, chars = Infinity, alpha = 1 } = {}) {
  const s = str.slice(0, Math.max(0, Math.floor(chars)));
  if (!s || alpha <= 0) return;
  g.save(); font(size, weight, size * track); g.textAlign = align; g.fillStyle = color; g.globalAlpha = alpha; g.fillText(s, x, y); g.restore();
}

// A sphere from a map: an opaque dark disk, then gold scan lines on a fixed 7 px pitch,
// each as thick as the brightness of the map at that point, then a crisp limb.
function sphere(cam, C, rad, shade) {
  const pr = project(cam, C);
  if (!pr) return null;
  const Rs = rad * pr.s;
  if (Rs < 0.6 || pr.x + Rs < 0 || pr.x - Rs > W || pr.y + Rs < 0 || pr.y - Rs > H) return pr;
  g.fillStyle = BLUE; g.beginPath(); g.arc(pr.x, pr.y, Rs, 0, TAU); g.fill();
  const x0 = Math.max(0, Math.floor(pr.x - Rs)), x1 = Math.min(W, Math.ceil(pr.x + Rs)), y0 = Math.max(0, Math.floor(pr.y - Rs)), y1 = Math.min(H, Math.ceil(pr.y + Rs));
  const bw = x1 - x0, bh = y1 - y0;
  if (bw > 1 && bh > 1) {
    const img = new ImageData(bw, bh), d = img.data;
    const pitch = Rs > 40 ? 7 : Math.max(2.5, Rs / 6), tmax = pitch - 1.4;
    for (let k = Math.floor(y0 / pitch); k * pitch < y1; k++) {
      const yc = k * pitch + pitch / 2, ny = -(yc - pr.y) / Rs;
      if (Math.abs(ny) >= 1) continue;
      const half = Math.sqrt(1 - ny * ny) * Rs, xa = Math.max(x0, Math.ceil(pr.x - half)), xb = Math.min(x1 - 1, Math.floor(pr.x + half));
      let v = 0;
      for (let x = xa; x <= xb; x++) {
        if (((x - xa) & 1) === 0) {
          const nx = (x + 0.5 - pr.x) / Rs, nz2 = 1 - nx * nx - ny * ny;
          if (nz2 <= 0) { v = 0; continue; }
          const nz = -Math.sqrt(nz2);
          const N = [0, 1, 2].map((j) => nx * cam.r[j] + ny * cam.u[j] + nz * cam.f[j]);
          v = clamp(shade(N, -nz), 0, 1);
        }
        const t = 0.25 + v * tmax, top = yc - t / 2, bot = yc + t / 2, col = v > 0.82 ? PALE_RGB : GOLD_RGB;
        for (let py = Math.floor(top); py < Math.ceil(bot); py++) {
          if (py < y0 || py >= y1) continue;
          const cov = Math.min(py + 1, bot) - Math.max(py, top);
          if (cov <= 0) continue;
          const i = ((py - y0) * bw + (x - x0)) * 4, a = Math.round(cov * 255);
          if (a > d[i + 3]) { d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a; }
        }
      }
    }
    S.width = bw; S.height = bh; S.getContext('2d').putImageData(img, 0, 0); g.drawImage(S, x0, y0);
  }
  g.save(); g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.arc(pr.x, pr.y, Rs, 0, TAU); g.stroke(); g.restore();
  return { ...pr, Rs };
}
const behind = (pr, body) => body && body.Rs && pr.z > body.z && Math.hypot(pr.x - body.x, pr.y - body.y) < body.Rs;

// ---- shading from the maps --------------------------------------------------
const toSun = (C) => norm(sub(SUN, C));
// cfg.spin(T) = Earth's turn in radians at story time T (default: a slow steady turn)
const earthSpin = (T) => (SPIN ? SPIN(T) : 1.15 + T * 0.03);
function shadeEarth(T) {
  // cfg.daylight(T) = 0..1: the night side is lit too (as if by mirrors in orbit), and its city lights fade
  const Ld = toSun(EARTH), a = earthSpin(T), dl = DAYLIGHT ? clamp(DAYLIGHT(T), 0, 1) : 0;
  return (N) => {
    const b = rotY(TILT ? lean(N, T, -1) : N, -a), lon = Math.atan2(b[0], b[2]), lat = Math.asin(clamp(b[1], -1, 1)), lam = dl ? Math.max(dot(N, Ld), 0.75 * dl) : dot(N, Ld);
    const day = ringShadow(N, T) * clamp((dryTo(oceansTo(sample(MAPS.day, lon, lat), lat, T), lon, lat, T) - 0.08) * 1.5, 0, 1) * clamp(lam * 1.3, 0, 1);
    const night = sample(MAPS.night, lon, lat) * clamp((0.12 - lam) * 5, 0, 1) * cityOn(lon, lat, T);
    const v = Math.max(day * 0.85 * (1 + 0.8 * FX.lit(EARTH)), night * 1.15);
    return lerp(v, 0.5, FX.burn); // after the blast: the map is gone
  };
}
// cfg.oceans(T) = 0..1: the seas drain to the poles. Land (map value ~0.5) spreads from the
// equator to 38 degrees, ocean (~0.14) floods from the poles down to 42 degrees, 5-degree soft edges.
function oceansTo(m, lat, T) {
  const p = OCEANS ? clamp(OCEANS(T), 0, 1) : 0;
  if (p <= 0) return m;
  const a = Math.abs(lat) / RAD, land = 1 - seg(a, p * 38 - 5, p * 38), sea = seg(a, 90 - p * 48, 95 - p * 48);
  return lerp(lerp(m, Math.max(m, 0.5), land), Math.min(m, 0.14), sea);
}
// cfg.dry(T) = 0..1: the oceans drain away. Water near the coasts goes first, deep basins last; the
// seabed shows as ridges and trenches (procedural: the map has no depths), darker where it is deeper.
const isSea = (m) => (m < 0.25 ? 1 : 0);
function dryTo(m, lon, lat, T) {
  const p = DRY ? clamp(DRY(T), 0, 1) : 0;
  if (p <= 0 || !isSea(m)) return m;
  let land = 0;
  for (const [dl, dp] of [[3, 0], [-3, 0], [0, 3], [0, -3], [8, 0], [-8, 0], [0, 8], [0, -8]]) land = Math.max(land, (1 - isSea(sample(MAPS.day, lon + (dl * RAD) / Math.max(0.2, Math.cos(lat)), clamp(lat + dp * RAD, -1.55, 1.55)))) * (Math.abs(dl + dp) > 5 ? 0.6 : 1));
  const ridge = 0.5 + 0.18 * Math.sin(lon * 5 + 2 * Math.sin(lat * 3)) + 0.17 * Math.sin(lat * 11 + 3 * Math.sin(lon * 2)) + 0.15 * Math.sin(lon * 19 + lat * 13 + 2 * Math.sin(lon * 7));
  const depth = clamp(0.6 * (1 - land) + 0.4 * ridge, 0, 1);
  return lerp(m, 0.27 + 0.2 * (1 - depth), clamp((p * 1.15 - depth) * 6, 0, 1)); // seabed stays darker than land
}
// cfg.lights(T) = share of the night lights that are on (0..1). Cells of about 3 degrees switch
// on or off whole, in a fixed random order, so cities go dark and come back one at a time.
function cityOn(lon, lat, T) {
  if (!LIGHTS) return 1;
  const c = Math.floor(lon * 19) * 7.13 + Math.floor(lat * 19) * 3.71, h = Math.abs(Math.sin(c * 12.9898) * 43758.5453) % 1;
  return clamp((LIGHTS(T) - h) * 25, 0, 1);
}
const shadeRock = (map, C, spin = 0) => { const Ld = toSun(C); return (N) => { const b = spin ? rotY(N, -spin) : N, lon = Math.atan2(b[0], b[2]), lat = Math.asin(clamp(b[1], -1, 1)); return 0.04 + sample(map, lon, lat) * clamp(dot(N, Ld) * 1.25, 0, 1) * 1.05 * (1 + 0.8 * FX.lit(C)); }; };
function shadeSun(T) {
  return (N, mu) => {
    const b = rotY(N, -T * 0.05), lon = Math.atan2(b[0], b[2]), lat = Math.asin(clamp(b[1], -1, 1));
    const gran = 0.5 + 0.5 * Math.sin(lon * 90 + Math.sin(lat * 70 + T * 0.6) * 1.5) * Math.sin(lat * 85 + Math.cos(lon * 60 - T * 0.4) * 1.5);
    // cfg.sunDim(T) = 0..1: the Sun looks dimmer (its light caught by a swarm)
    return Math.max((0.3 + 0.7 * mu) * (0.88 + 0.12 * gran) * (SUN_DIM ? 1 - 0.75 * clamp(SUN_DIM(T), 0, 1) : 1), FX.flash, FX.core, flareFlash(T)); // limb darkening times granulation (procedural); white-hot when it blows
  };
}

// ---- things around the planets ------------------------------------------------
let SATS = null, STARS = null, MIRRORS = null, FLUNG = null, CME = null, SHARDS = null, RINGP = null;
function setup(s) {
  if (SATS) return;
  SATS = Array.from({ length: 2600 }, (_, i) => {
    const meo = i % 9 === 0, r = R.earth * (meo ? 2 + 0.6 * s.rand(i + 11) : 1.05 + 0.22 * s.rand(i + 12) ** 2);
    return { r, inc: (s.rand(i + 13) - 0.5) * Math.PI, node: s.rand(i + 14) * TAU, ph: s.rand(i + 15) * TAU, w: 0.9 * (R.earth / r) ** 1.5 };
  });
  STARS = Array.from({ length: 700 }, (_, i) => { const z = s.rand(i + 21) * 2 - 1, a = s.rand(i + 22) * TAU, k = Math.sqrt(1 - z * z); return { d: [k * Math.cos(a), z, k * Math.sin(a)], b: s.rand(i + 23) }; });
  if (NOVA) {
    const aim = norm(sub(NOVA.blast[1], SUN));
    DEBRIS = Array.from({ length: 2400 }, (_, i) => {
      const z = s.rand(i + 41) * 2 - 1, q = s.rand(i + 42) * TAU, k = Math.sqrt(1 - z * z), u = [k * Math.cos(q), z, k * Math.sin(q)];
      return { d: i % 2 ? u : norm(add(aim, mul(u, 0.035 * s.rand(i + 43)))), j: s.rand(i + 44) };
    });
  }
  // cfg.fling = { t, dur }: when the spin stops, loose things keep going east, fastest at the equator
  if (FLING) FLUNG = Array.from({ length: FLING.count || 1400 }, (_, i) => {
    const lat = Math.asin((s.rand(i + 61) * 2 - 1) * 0.85), lon = s.rand(i + 62) * TAU;
    return { b: [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)], v: Math.cos(lat) * (3 + 3 * s.rand(i + 63)), go: s.rand(i + 64) * 1.5 };
  });
  // cfg.storm: particles of the storm cloud, a cap of a widening bubble
  if (STORM) CME = Array.from({ length: STORM.count || 1100 }, (_, i) => {
    const z = s.rand(i + 71) * 2 - 1, q = s.rand(i + 72) * TAU, k = Math.sqrt(1 - z * z);
    return { u: [k * Math.cos(q), z, k * Math.sin(q)], j: s.rand(i + 73) };
  });
  // cfg.moonfall: the pieces of the Moon after it breaks up
  if (MOONFALL) SHARDS = Array.from({ length: MOONFALL.pieces || 1600 }, (_, i) => {
    const z = s.rand(i + 81) * 2 - 1, q = s.rand(i + 82) * TAU, k = Math.sqrt(1 - z * z), d = Math.cbrt(s.rand(i + 83)) * R.moon;
    return { off: [k * Math.cos(q) * d, z * d, k * Math.sin(q) * d], w: (s.rand(i + 84) - 0.5) * 0.7, falls: s.rand(i + 85) < 0.6, when: s.rand(i + 86) };
  });
  // cfg.rings: the ring's particles, in bands with a gap, orbiting slower further out
  if (RINGS) RINGP = Array.from({ length: RINGS.count || 22000 }, (_, i) => {
    let u = s.rand(i + 91); if (u > 0.55 && u < 0.6) u += 0.05 * s.rand(i + 92); // a dark gap
    const r = lerp(RINGS.r0, RINGS.r1, u);
    return { r, a: s.rand(i + 93) * TAU, y: (s.rand(i + 94) - 0.5) * 0.08, w: 0.5 * (R.earth / r) ** 1.5 };
  });
  if (FLEET) SHIPS = Array.from({ length: FLEET.ships || 90 }, (_, i) => {
    const a = s.rand(i + 51) * TAU, rr = 0.55 + 0.45 * s.rand(i + 52);
    return { off: [Math.cos(a) * rr, (s.rand(i + 53) - 0.5) * 0.3, Math.sin(a) * rr], spin: 0.12 + 0.1 * s.rand(i + 54) };
  });
  MIRRORS = Array.from({ length: MIRROR_N }, // cfg.mirrorCount (default 3200)
    (_, i) => {
    const band = i % 5, r = R.sun * (1.4 + 0.12 * band + 0.08 * s.rand(i + 31));
    return { r, inc: (band - 2) * 14 * RAD + (s.rand(i + 32) - 0.5) * 4 * RAD, node: band * 0.7, ph: s.rand(i + 33) * TAU, w: 0.22 * (R.sun * 1.4 / r) ** 1.5, at: s.rand(i + 34) };
  });
}
const orbitPos = (C, o, T) => { const a = o.ph + o.w * T; return add(C, rotY(rotX([Math.cos(a) * o.r, 0, Math.sin(a) * o.r], o.inc), o.node)); };

// ---- storm: cfg.storm = { flare, hit, aurora } -----------------------------------
// flare: story time loops erupt on the Sun (with a short flash); hit: when the cloud from that
// flare reaches Earth; aurora(T) = 0..1: auroral curtains on the night side, from 70 degrees
// latitude (0) down to 20 degrees (1, the tropics, as in 1859).
const flareSite = () => norm(add(norm(sub(EARTH, SUN)), [0.2, -1.5, -0.5])); // on the Sun's lower limb as the first stop sees it
const flareFlash = (T) => (STORM ? 0.9 * seg(T, STORM.flare, STORM.flare + 0.2) * (1 - seg(T, STORM.flare + 0.8, STORM.flare + 2.2)) : 0);
function flareLoops(cam, T) {
  if (!STORM) return;
  const grow = expOut(seg(T, STORM.flare, STORM.flare + 2.5)) * (1 - seg(T, STORM.flare + 9, STORM.flare + 12));
  if (grow <= 0) return;
  const site = flareSite(), side = norm(cross(site, [0, 0, 1])), up = cross(side, site), sun = project(cam, SUN);
  const sunDisk = sun && { ...sun, Rs: R.sun * sun.s };
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI, w = 0.06 + 0.02 * (k % 3), ax = add(mul(side, Math.cos(a)), mul(up, Math.sin(a)));
    const A = norm(add(site, mul(ax, w))), B = norm(add(site, mul(ax, -w))), h = R.sun * (0.3 + 0.1 * (k % 4)) * grow;
    let run = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, d = norm(add(mul(A, 1 - t), mul(B, t))), X = add(SUN, mul(d, R.sun + h * Math.sin(Math.PI * t)));
      const pr = project(cam, X), hidden = !pr || (dot(d, norm(sub(cam.p, SUN))) < 0 && behind(pr, sunDisk));
      if (hidden) { if (run.length > 1) line(run, { w: 2.4 }); run = []; } else run.push([pr.x, pr.y]);
    }
    if (run.length > 1) line(run, { w: 2.4 });
  }
}
function cloud(cam, T) { // a stream of particles along the Sun-Earth line; its front reaches Earth at hit
  if (!STORM || T < STORM.flare) return;
  const from = add(SUN, mul(flareSite(), R.sun)), dir = norm(sub(EARTH, from)), D = dist(from, EARTH), TRAIL = 260;
  // fast across space, then the last 120 units at 25 a second so the arrival stays on screen; it reaches Earth at hit
  const slow = 120 / 25, T1 = STORM.hit - slow;
  const head = T < T1 ? (D - 120) * (T - STORM.flare) / (T1 - STORM.flare) : D - 25 * (STORM.hit - T);
  if (head > D + TRAIL + 60) return;
  const e1 = norm(cross(dir, [0, 1, 0])), e2 = cross(e1, dir);
  const pe = project(cam, EARTH), earth = pe && { ...pe, Rs: R.earth * pe.s };
  g.strokeStyle = GOLD;
  for (const o of CME) {
    const along = head - TRAIL * o.j * o.j; // denser at the front
    if (along < 0) continue;
    const wide = 6 + 14 * Math.min(1, along / D), q = o.u[0] * 50 + o.u[2] * 7, rho = Math.sqrt(Math.abs(o.u[1]));
    const X = add(add(from, mul(dir, along)), add(mul(e1, Math.cos(q) * rho * wide), mul(e2, Math.sin(q) * rho * wide)));
    const pr = project(cam, X);
    if (!onScreen(pr, 10) || (earth && pr.z > earth.z && behind(pr, earth))) continue;
    const tail = project(cam, add(X, mul(dir, -5)));
    if (!tail) continue;
    g.globalAlpha = 0.6 * (1 - seg(along, D + 30, D + 70)); g.lineWidth = clamp(pr.s * 0.08, 1, 2.2);
    g.beginPath(); g.moveTo(tail.x, tail.y); g.lineTo(pr.x, pr.y); g.stroke();
  }
  g.globalAlpha = 1;
}
function aurora(cam, T) {
  const a = STORM && STORM.aurora ? clamp(STORM.aurora(T), 0, 1) : 0;
  if (a <= 0) return;
  const lat = (70 - 50 * a) * RAD, toCam = norm(sub(cam.p, EARTH)), Ld = toSun(EARTH);
  for (const hemi of [1, -1]) for (let i = 0; i < 220; i++) {
    const lon = (i / 220) * TAU, N = [Math.cos(lat) * Math.sin(lon), hemi * Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
    if (dot(N, toCam) < 0.08 || dot(N, Ld) > 0.05) continue; // seen only on the night side
    const flick = 0.5 + 0.5 * Math.sin(lon * 9 + T * 2.3 + hemi), top = 1.015 + 0.025 * flick;
    const p0 = project(cam, add(EARTH, mul(N, R.earth * 1.005))), p1 = project(cam, add(EARTH, mul(N, R.earth * top)));
    if (!p0 || !p1) continue;
    line([[p0.x, p0.y], [p1.x, p1.y]], { w: clamp(p0.s * 0.12, 1, 2.6), color: PALE, alpha: Math.min(1, a * 4) * (0.45 + 0.55 * flick), core: false });
  }
}
// ---- moonfall: cfg.moonfall = { start, breakup, r, rain: [t0, t1] } ------------------
// The Moon spirals in from its orbit, from story time start, to radius r (the Roche limit), reached
// at breakup. There it is torn apart: the pieces keep orbiting at slightly different speeds and
// shear into a ring; from rain[0] to rain[1] most of them spiral down into Earth as streaks.
const MF0 = { r: Math.hypot(MOON[0], MOON[2]), a: Math.atan2(MOON[2], MOON[0]) };
function moonPos(T) {
  if (!MOONFALL) return MOON;
  const p = seg(T, MOONFALL.start, MOONFALL.breakup), r = lerp(MF0.r, MOONFALL.r, p * p);
  const a = MF0.a + 0.05 * Math.min(T, MOONFALL.breakup) - 0.5 * p * p; // speeds up as it falls in
  return [Math.cos(a) * r, MOON[1] * (r / MF0.r), Math.sin(a) * r];
}
// cfg.moonGone = [t0, t1]: the Moon shrinks away; a dashed outline stays where it was
const moonSize = (T) => (MOONFALL ? 1 - seg(T, MOONFALL.breakup, MOONFALL.breakup + 1.2) : MOON_GONE ? 1 - seg(T, MOON_GONE[0], MOON_GONE[1]) : 1);
function moonGhost(cam, T) {
  if (!MOON_GONE || T < MOON_GONE[0]) return;
  const pr = project(cam, MOON);
  if (pr) line(circle(pr.x, pr.y, R.moon * pr.s, 60), { dashed: true, w: 2, alpha: 0.8 * seg(T, MOON_GONE[0], MOON_GONE[1]) });
}
// cfg.tilt(T) = radians: Earth leans by this much, about the x axis; cfg.leanToward (radians) turns that
// axis about y first (default 0; pi/2 leans Earth toward or away from the Sun, as at a solstice)
// (its axis is drawn through the poles)
const lean = (v, T, sign = 1) => (LEAN ? rotY(rotX(rotY(v, -LEAN), sign * TILT(T)), LEAN) : rotX(v, sign * TILT(T)));
function axis(cam, T, earth) {
  if (!TILT) return;
  const d = lean([0, 1, 0], T);
  for (const k of [1, -1]) {
    const a = project(cam, add(EARTH, mul(d, k * R.earth))), b = project(cam, add(EARTH, mul(d, k * R.earth * 1.6)));
    if (a && b && !(b.z > earth.z && behind(b, earth))) line([[a.x, a.y], [b.x, b.y]], { w: 2.4 });
  }
}
function shards(cam, T, earth, front) {
  if (!MOONFALL || T < MOONFALL.breakup) return;
  const tb = MOONFALL.breakup, c = moonPos(tb), a0 = Math.atan2(c[2], c[0]), [r0, r1] = MOONFALL.rain || [NEVER, NEVER];
  const at = (o, t) => {
    const dt = t - tb, a = a0 - (0.12 + o.w) * dt, flat = 1 - 0.8 * seg(t, tb, tb + 10);
    let r = MOONFALL.r + o.off[0] * Math.max(0, 1 - dt / 3);
    if (o.falls) r = lerp(r, R.earth, seg(t, lerp(r0, r1, o.when), lerp(r0, r1, o.when) + 2.5) ** 2);
    return add(EARTH, [Math.cos(a) * r + o.off[2] * flat * 0.3, (c[1] + o.off[1]) * flat, Math.sin(a) * r]);
  };
  for (const o of SHARDS) {
    const X = at(o, T), pr = project(cam, X);
    if (!onScreen(pr, 20) || dist(X, EARTH) < R.earth * 1.02) continue;
    const isFront = !earth || pr.z <= earth.z;
    if (isFront !== front || behind(pr, earth)) continue;
    const falling = o.falls && T > lerp(r0, r1, o.when);
    if (falling) { const q = project(cam, at(o, T - 0.25)); if (q) line([[q.x, q.y], [pr.x, pr.y]], { w: clamp(pr.s * 0.12, 1.2, 3), color: PALE, core: false }); }
    else { const k = clamp(pr.s * 0.3, 1.2, 4.5); g.fillStyle = GOLD; g.fillRect(pr.x - k / 2, pr.y - k / 2, k, k); }
  }
}
// ---- rings: cfg.rings = { r0, r1, t } --------------------------------------------
// A flat ring of icy particles from radius r0 to r1 in Earth's equatorial plane (tilted with cfg.tilt),
// growing in from story time t over 3 s; it casts its shadow on Earth.
const ringOn = (T) => (RINGS ? seg(T, RINGS.t, RINGS.t + 3) : 0);
const ringNormal = (T) => (TILT ? lean([0, 1, 0], T) : [0, 1, 0]);
function ringShadow(N, T) {
  const on = ringOn(T); if (!on) return 1;
  const n = ringNormal(T), L = toSun(EARTH), P = mul(N, R.earth), dn = dot(L, n);
  if (Math.abs(dn) < 1e-4) return 1;
  const t = -dot(P, n) / dn; if (t <= 0) return 1;
  const r = Math.hypot(...add(P, mul(L, t)));
  const u = (r - RINGS.r0) / (RINGS.r1 - RINGS.r0);
  return u > 0 && u < 1 && !(u > 0.55 && u < 0.6) ? 1 - 0.75 * on : 1; // light passes through the gap
}
function rings(cam, T, earth, front) {
  const on = ringOn(T); if (!on) return;
  const inPlane = (v) => add(EARTH, TILT ? lean(v, T) : v);
  // the edges and the gap, as lines (dashed where they pass behind Earth)
  for (const r of [RINGS.r0, lerp(RINGS.r0, RINGS.r1, 0.55), lerp(RINGS.r0, RINGS.r1, 0.6), RINGS.r1]) {
    let run = [];
    const flush = () => { if (run.length > 1) line(run, { w: 1.6, core: false, alpha: on }); run = []; };
    for (let i = 0; i <= 240; i++) {
      const a = (i / 240) * TAU, pr = project(cam, inPlane([Math.cos(a) * r, 0, Math.sin(a) * r]));
      const isFront = !earth || (pr && pr.z <= earth.z);
      if (pr && isFront === front && !(earth && !isFront && behind(pr, earth))) run.push([pr.x, pr.y]); else flush();
    }
    flush();
  }
  g.fillStyle = GOLD;
  for (let i = 0; i < RINGP.length * on; i++) {
    const o = RINGP[i], a = o.a + o.w * T, X = inPlane([Math.cos(a) * o.r, o.y, Math.sin(a) * o.r]);
    const pr = project(cam, X);
    if (!onScreen(pr)) continue;
    const isFront = !earth || pr.z <= earth.z;
    if (isFront !== front || behind(pr, earth)) continue;
    const k = clamp(pr.s * 0.07, 1.2, 2.4); g.globalAlpha = 0.85; g.fillRect(pr.x - k / 2, pr.y - k / 2, k, k);
  }
  g.globalAlpha = 1;
}
// ---- Mars: cfg.marsSpin (radians) turns Mars's map (default 0); cfg.marks = [{ lat, lon, t0, t1, text }]
// labels places on Mars (degrees, east positive) from t0 to t1 while they face the camera.
// shortcut: marks are on Mars only; give them a body field if another planet needs them.
const marsDir = (lat, lon) => rotY([Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)], MARS_SPIN);
function marks(cam, T) {
  for (const m of MARKS || []) {
    if (T < m.t0 || T > m.t1) continue;
    const d = marsDir(m.lat, m.lon);
    if (dot(d, norm(sub(cam.p, MARS))) < 0.15) continue;
    const pr = project(cam, add(MARS, mul(d, R.mars)));
    if (!pr) continue;
    line(circle(pr.x, pr.y, Math.max(6, pr.s * 0.5), 32), { w: 2, core: false, alpha: expOut(seg(T, m.t0, m.t0 + 0.35)) });
    leader(pr, m.text, T, m.t0, pr.x + 240 + m.text.length * LAY.lead * 0.8 < LAY.right ? 1 : -1); // to the right if the label fits there
  }
}
// cfg.signal = [t0, t1]: a pulse of light leaves Mars at t0 and reaches Earth at t1
function signal(cam, T) {
  if (!SIGNAL || T < SIGNAL[0] || T > SIGNAL[1] + 0.3) return;
  // eases out, so the last stretch into Earth stays on screen
  const at = (t) => { const p = 1 - (1 - seg(t, SIGNAL[0], SIGNAL[1])) ** 3; return add(mul(MARS, 1 - p), mul(EARTH, p)); };
  const a = project(cam, at(T - 1.5)), b = project(cam, at(T));
  if (a && b) { line([[a.x, a.y], [b.x, b.y]], { w: 4, color: PALE }); g.fillStyle = PALE; g.fillRect(b.x - 5, b.y - 5, 10, 10); }
}
function flung(cam, T, earth, front) {
  if (!FLING) return;
  const a = earthSpin(FLING.t), dur = FLING.dur || 8;
  for (const o of FLUNG) {
    const tau = T - FLING.t - o.go;
    if (tau <= 0 || tau > dur) continue;
    const N = rotY(o.b, a), E = norm(sub(rotY(o.b, a + 0.01), N)); // the way the ground was moving
    const at = (u) => project(cam, add(EARTH, add(mul(N, R.earth * 1.01), mul(E, o.v * Math.max(0, u)))));
    const p1 = at(tau), p0 = at(tau - 0.3);
    if (!p1 || !p0 || !onScreen(p1, 20)) continue;
    const isFront = !earth || p1.z <= earth.z;
    if (isFront !== front || behind(p1, earth)) continue;
    line([[p0.x, p0.y], [p1.x, p1.y]], { w: clamp(p1.s * 0.12, 1.2, 3), alpha: 0.9 * (1 - seg(tau, dur - 2, dur)), core: false });
    const k = clamp(p1.s * 0.25, 1.5, 5); g.globalAlpha = 0.9 * (1 - seg(tau, dur - 2, dur)); g.fillStyle = PALE; g.fillRect(p1.x - k / 2, p1.y - k, k, k * 1.6); g.globalAlpha = 1; // a building
  }
}
function satellites(cam, T, earth, front) {
  g.fillStyle = GOLD;
  for (const o of SATS) {
    if (FX.burn > o.ph / TAU || (SATS_ON && SATS_ON(T) < o.ph / TAU)) continue;
    // cfg.satsFall = { t0, t1 }: every satellite spirals down and burns up, low orbits first, high (GPS) ones last
    let seen = o, tail = null;
    if (SATS_FALL) {
      const start = lerp(SATS_FALL.t0, SATS_FALL.t1, 0.75 * clamp((o.r - R.earth) / (R.earth * 1.6), 0, 1) + 0.25 * ((o.ph * 7) % 1));
      const fall = (t) => seg(t, start, start + 1.5 + 0.12 * o.r) ** 2, f = fall(T);
      if (f >= 0.999) continue;
      if (f > 0) { seen = { ...o, r: lerp(o.r, R.earth, f) }; tail = orbitPos(EARTH, { ...o, r: lerp(o.r, R.earth, fall(T - 0.12)) }, T - 0.12); }
    }
    const pr = project(cam, orbitPos(EARTH, seen, T));
    if (!onScreen(pr)) continue;
    const isFront = !earth || pr.z <= earth.z;
    if (isFront !== front || behind(pr, earth)) continue;
    const q = tail && project(cam, tail);
    if (q) { line([[q.x, q.y], [pr.x, pr.y]], { w: clamp(pr.s * 0.1, 1.2, 2.6), color: PALE, core: false }); g.fillStyle = GOLD; continue; } // burning up
    const k = clamp(pr.s * 0.08, 1.2, 3); g.globalAlpha = 0.85; g.fillRect(pr.x - k / 2, pr.y - k / 2, k, k);
  }
  g.globalAlpha = 1;
}

// 2032: an equatorial ring turning with the Earth, four elevators from the surface to the ring
function ring(cam, T, earth, front) {
  const r0 = at('ring'), build = expOut(seg(T, r0 - 2.5, r0 + 0.5));
  if (build <= 0) return;
  const a = earthSpin(T), pt = (r, phi, y = 0) => project(cam, add(EARTH, rotY([Math.cos(phi) * r, y, Math.sin(phi) * r], a)));
  const n = 180;
  for (const rr of [17.4, 18.6]) {
    let run = [], runFront = null;
    const flush = () => { if (run.length > 1) line(run, runFront ? { w: 2.4 } : { dashed: true, alpha: 0.7 }); run = []; };
    for (let i = 0; i <= n * build; i++) {
      const pr = pt(rr, (i / n) * TAU);
      if (!pr) { flush(); continue; }
      const f = pr.z <= earth.z;
      if (f !== runFront) { const last = run[run.length - 1]; flush(); if (last) run.push(last); runFront = f; }
      if (f === front) run.push([pr.x, pr.y]); else { flush(); runFront = f; }
    }
    flush();
  }
  for (let i = 0; i < n * build; i += 4) { // modules on the ring, as short gold ticks
    const p1 = pt(17.4, (i / n) * TAU), p2 = pt(18.6, (i / n) * TAU);
    if (p1 && p2 && (p1.z <= earth.z) === front) line([[p1.x, p1.y], [p2.x, p2.y]], { w: 1.4, core: false, alpha: front ? 1 : 0.6 });
  }
  const grow = expOut(seg(T, r0 + 0.4, r0 + 2));
  for (let e = 0; e < 4; e++) {
    const phi = e * (TAU / 4) + 0.4, p0 = pt(10, phi), p1 = pt(10 + 12 * grow, phi);
    if (!p0 || !p1 || grow <= 0) continue;
    const mid = pt(10 + 6 * grow, phi), f = mid && mid.z <= earth.z;
    if (f !== front) continue;
    line([[p0.x, p0.y], [p1.x, p1.y]], f ? { w: 2.2 } : { dashed: true, alpha: 0.6 });
    if (grow > 0.98) {
      const cw = pt(22, phi); if (cw) line([[cw.x - 5, cw.y - 5], [cw.x + 5, cw.y - 5], [cw.x + 5, cw.y + 5], [cw.x - 5, cw.y + 5], [cw.x - 5, cw.y - 5]], { w: 1.6, core: false });
      for (let c = 0; c < 2; c++) { const cl = pt(10.2 + 7.6 * (((T - r0 - 2) * 0.18 + c * 0.5 + e * 0.13) % 1), phi); if (cl) { g.fillStyle = PALE; g.fillRect(cl.x - 3, cl.y - 3, 6, 6); } }
    }
  }
}

// a plan view drawn on a surface point that faces the camera
function planAt(cam, C, rad, dir, T, t0, draw, scale = 0.04) {
  const pr = project(cam, add(C, mul(dir, rad)));
  const facing = dot(dir, norm(sub(cam.p, C)));
  if (!onScreen(pr, 100) || facing < 0.15) return null;
  const k = pr.s * rad * scale * Math.sqrt(facing);
  draw(pr.x, pr.y, k, (i) => sp(T, t0 + i * 0.18, 14));
  return pr;
}
function hatchRect(x0, y0, x1, y1, p = 1) {
  if (p <= 0) return;
  g.save(); g.beginPath(); g.rect(x0, y0, (x1 - x0) * p, y1 - y0); g.clip();
  g.strokeStyle = GOLD; g.lineWidth = 1.2; g.beginPath();
  for (let c = x0 - (y1 - y0); c < x1; c += 5) { g.moveTo(c, y1); g.lineTo(c + (y1 - y0), y0); }
  g.stroke(); g.restore();
  line([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], { w: 1.4, core: false });
}
const circle = (x, y, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);

const BASE_DIR = norm([-0.92, 0.2, 0.3]);
function moonBase(cam, T) {
  return planAt(cam, MOON, R.moon, BASE_DIR, T, at('base') + 0.5, (x, y, k, p) => {
    [[-3.2, -0.6, 1.6], [-0.4, -1.4, 1.2], [1.8, 0.4, 1.0]].forEach(([dx, dy, r], i) => { const q = p(i); if (q > 0.01) { line(circle(x + dx * k, y + dy * k, r * k * q), { w: 2 }); line(circle(x + dx * k, y + dy * k, r * k * q * 0.55), { w: 1.2, core: false }); } });
    const c = p(3); if (c > 0.01) line([[x - 3.2 * k, y - 0.6 * k], [lerp(x - 3.2 * k, x - 0.4 * k, c), lerp(y - 0.6 * k, y - 1.4 * k, c)]], { w: 1.6, core: false });
    hatchRect(x + 0.4 * k, y + 2 * k, x + 4.2 * k, y + 3.2 * k, p(4)); // solar arrays
    hatchRect(x - 4.4 * k, y + 2 * k, x - 1.2 * k, y + 3.2 * k, p(5));
    const pad = p(6); if (pad > 0.01) { line(circle(x + 4.6 * k, y - 2.2 * k, 1.5 * k * pad), { w: 1.6, core: false }); line([[x + 3.6 * k, y - 2.2 * k], [x + 5.6 * k, y - 2.2 * k]], { w: 1.2, core: false }); }
  });
}
const CITY_DIRS = [[-0.95, 0.28, 0.05], [-0.88, -0.3, 0.25], [-0.8, 0.05, -0.5], [-0.75, 0.45, 0.4]].map(norm);
function marsCities(cam, T) {
  return CITY_DIRS.map((dir, ci) => planAt(cam, MARS, R.mars, dir, T, at('cities') + 0.5 + ci * 0.5, (x, y, k, p) => {
    const q = p(0); if (q <= 0.01) return;
    line(circle(x, y, 3.2 * k * q, 48), { w: 2 });
    for (let r = 0; r < 6; r++) { const a = r * (TAU / 6) + 0.3; line([[x + Math.cos(a) * 1.1 * k, y + Math.sin(a) * 1.1 * k], [x + Math.cos(a) * 3.2 * k * q, y + Math.sin(a) * 3.2 * k * q]], { w: 1.2, core: false }); }
    const blocks = p(1); g.fillStyle = GOLD;
    for (let b = 0; b < 14 * blocks; b++) { const a = b * 2.4, d = (1.5 + (b % 3) * 0.55) * k; g.fillRect(x + Math.cos(a) * d - 0.3 * k, y + Math.sin(a) * d - 0.3 * k, 0.6 * k, 0.6 * k); }
    line(circle(x, y, 1.0 * k * p(2)), { w: 1.8 });
  }, 0.028));
}

function mirrors(cam, T, sun, front) {
  // cfg.mirrorsOn(T) = 0..1: the share of the swarm that is built, in place of the build at the 'mirrors' stop
  const m0 = at('mirrors'), n = MIRRORS_ON ? clamp(MIRRORS_ON(T), 0, 1) : expOut(seg(T, m0 - 4.5, m0 + 2));
  if (n <= 0) return;
  g.strokeStyle = GOLD; g.lineWidth = 1.4; g.beginPath();
  for (const o of MIRRORS) {
    if (o.at > n) continue;
    const a = o.ph + o.w * T, c = add(SUN, rotY(rotX([Math.cos(a) * o.r, 0, Math.sin(a) * o.r], o.inc), o.node));
    const pr = project(cam, c);
    if (!onScreen(pr)) continue;
    if ((!sun || pr.z <= sun.z) !== front || behind(pr, sun)) continue;
    const t = rotY(rotX([-Math.sin(a), 0, Math.cos(a)], o.inc), o.node), p2 = project(cam, add(c, mul(t, 2.2)));
    if (!p2) continue;
    g.moveTo(pr.x, pr.y); g.lineTo(p2.x, p2.y);
  }
  g.stroke();
}

// ---- the overlay: grid, year, captions, timeline ------------------------------
function grid() {
  g.save(); g.strokeStyle = GRID; g.lineWidth = 1;
  for (let x = CX % 60; x <= W; x += 60) { g.globalAlpha = Math.round((x - CX) / 60) % 5 === 0 ? 0.5 : 0.22; g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
  for (let y = CY % 60; y <= H; y += 60) { g.globalAlpha = Math.round((y - CY) / 60) % 5 === 0 ? 0.5 : 0.22; g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
  g.restore();
}
// cfg.starsOn(T) = 0..1: how much of the starry sky shows
function stars(cam, T) {
  const on = STARS_ON ? clamp(STARS_ON(T), 0, 1) : 1;
  if (on <= 0) return;
  g.fillStyle = GOLD;
  for (const st of STARS) {
    const z = dot(st.d, cam.f); if (z < 0.05) continue;
    const x = CX + SHIFT + (F * dot(st.d, cam.r)) / z, y = CY + SHIFTY - (F * dot(st.d, cam.u)) / z;
    if (x < 0 || x > W || y < 0 || y > H) continue;
    g.globalAlpha = (0.18 + st.b * 0.35) * on; g.fillRect(x, y, 1.6, 1.6);
  }
  g.globalAlpha = 1;
}
function yearOf(T) {
  for (let i = 0; i < STOPS.length; i++) {
    const s = STOPS[i]; if (T <= s.t1) return T >= s.t0 || i === 0 ? s.year : lerp(STOPS[i - 1].year, s.year, smooth(seg(T, STOPS[i - 1].t1, s.t0)));
  }
  return STOPS[STOPS.length - 1].year;
}
function bigYear(stop, T) {
  const inn = sp(T, stop.t0 - 0.2, 14), out = stop.t1 >= END ? 0 : expIn(seg(T, stop.t1 - 0.1, stop.t1 + 0.35));
  if (inn <= 0.001 || out >= 1) return;
  const [x, yb, size0, lsize, ul, maxW] = LAY.big, str = stop.big ?? String(stop.year);
  font(size0, 900, 0); const size = Math.min(size0, Math.floor(size0 * maxW / g.measureText(str).width));
  g.save(); g.beginPath(); g.rect(0, yb - size, W, size + 8); g.clip(); // digits rise out of the baseline and drop back into it
  font(size, 900, 0); g.lineJoin = 'round';
  [...str].forEach((ch, i) => {
    const cx = x + g.measureText(str.slice(0, i)).width;
    const dy = size * (1 - sp(T, stop.t0 - 0.2 + i * 0.05, 16)) + size * expIn(seg(T, stop.t1 - 0.1 + i * 0.04, stop.t1 + 0.3 + i * 0.04));
    g.fillStyle = g.createPattern(TILE, 'repeat'); g.fillText(ch, cx, yb + dy);
    g.strokeStyle = GOLD; g.lineWidth = 2.4; g.strokeText(ch, cx, yb + dy);
    g.globalAlpha = 0.45; g.lineWidth = 1.2; g.strokeText(ch, cx + 3, yb + dy + 2); g.globalAlpha = 1;
  });
  g.restore();
  const typed = seg(T, stop.t0 + 0.2, stop.t0 + 0.8) * (1 - seg(T, stop.t1 - 0.2, stop.t1 + 0.1));
  stop.line.forEach((l, i) => label(l, x + 4, yb + 30 + lsize + i * lsize * 1.4, { chars: l.length * typed * 1.2, size: lsize, track: 0.16 }));
  if (inn > 0.01) line([[x, yb + 18], [x + ul * Math.min(inn, 1 - out), yb + 18]], { w: 2 });
}
function overlay(T) {
  let idx = 0; while (idx < STOPS.length - 1 && T >= (STOPS[idx].t1 + STOPS[idx + 1].t0) / 2) idx++;
  label(T < -0.3 ? 'FIG. 00 — PROLOGUE' : `FIG. 0${idx + 1} — ${STOPS[idx].name}`, LAY.fig[0], LAY.fig[1], { size: LAY.fig[2] });
  label(LAY.tag[3].replace('TAG', TAG), LAY.tag[0], LAY.tag[1], { size: LAY.tag[2], align: 'right', alpha: 0.8 });
  const yr = yearOf(T);
  label(CLOCK(yr), LAY.year[0], LAY.year[1], { size: LAY.year[2], align: 'right' });
  const [tx0, tx1, ty] = LAY.tl, X = (y) => lerp(tx0, tx1, span(y));
  line([[tx0, ty], [tx1, ty]], { w: 1.4, core: false, alpha: 0.7 });
  STOPS.forEach((s) => { const x = X(s.year), on = yr >= s.year - 0.01; g.save(); g.translate(x, ty); g.rotate(Math.PI / 4); g.strokeStyle = GOLD; g.lineWidth = 1.6; g.fillStyle = GOLD; g.beginPath(); g.rect(-6, -6, 12, 12); on ? g.fill() : g.stroke(); g.restore(); label(s.tick ?? s.big ?? String(s.year), x, ty - 18, { size: LAY.tl[3], align: 'center', track: 0.1, alpha: on ? 1 : 0.6 }); });
  const px = X(yr); line([[px, ty - 10], [px, ty + 10]], { w: 3 });
  STOPS.forEach((s) => bigYear(s, T));
  if (TITLE && T < 0.5) bigYear(TITLE, T);
  // between stops: a typed transit readout, so the empty flight still says where it goes
  for (let i = 1; i < STOPS.length; i++) {
    const a = STOPS[i - 1].t1 + 0.4, b = STOPS[i].t0 - 0.3;
    if (T > a && T < b) {
      const txt = `IN TRANSIT → ${STOPS[i].name}`, p = seg(T, a, a + 0.8), q = 1 - seg(T, b - 0.3, b);
      const [tx, ty2, ts] = LAY.transit;
      label(txt, tx, ty2, { size: ts, chars: txt.length * p, alpha: q });
      label(`${Math.round(seg(T, a, b) * 100)}%`, tx, ty2 + ts * 1.4, { size: ts * 0.73, alpha: 0.75 * q });
    }
  }
}

// 0..1 along the timeline: by value, or (even) one equal step per stop
function span(v) {
  const n = STOPS.length - 1;
  if (!EVEN) return (v - STOPS[0].year) / (STOPS[n].year - STOPS[0].year);
  let i = 0; while (i < n - 1 && v > STOPS[i + 1].year) i++;
  return (i + seg(v, STOPS[i].year, STOPS[i + 1].year)) / n;
}

// ---- nova: the Sun blows up at NOVA.t. A light front reaches each body at the story time
// cfg.nova.light gives; a slower blast shell reaches NOVA.blast's body at its time. ------
const dist = (a, b) => Math.hypot(...sub(a, b));
const through = (T, pts) => { // piecewise-linear through [t, r] points, carried on past the last
  let i = 1; while (i < pts.length - 1 && T > pts[i][0]) i++;
  const [ta, ra] = pts[i - 1], [tb, rb] = pts[i];
  return ra + ((rb - ra) * (T - ta)) / (tb - ta);
};
const FX = { light: -1, blast: -1, flash: 0, core: 0, size: 1, burn: 0, lit: () => 0 };
function novaAt(T) {
  if (!NOVA || T < NOVA.t) { Object.assign(FX, { light: -1, blast: -1, flash: 0, core: 0, size: 1, burn: 0, lit: () => 0 }); return; }
  const n = NOVA.t, [tb, B] = NOVA.blast;
  FX.light = through(T, [[n, 0], ...NOVA.light.map(([t, C]) => [t, dist(C, SUN)])]);
  FX.blast = through(T, [[n, R.sun], [tb, dist(B, SUN)]]);
  FX.flash = seg(T, n, n + 0.15) * (1 - seg(T, n + 0.6, n + 1.6));
  FX.size = lerp(1, 0.18, expOut(seg(T, n + 0.2, n + 2.5))); // what is left: a small white-hot core
  FX.core = 0.95 * seg(T, n + 0.2, n + 1);
  FX.burn = seg(T, tb, tb + 2.5);
  FX.lit = (C) => seg(FX.light, dist(C, SUN), dist(C, SUN) + 60);
}
let DEBRIS = null;
function shells(cam) { // outlines, while the camera is still outside them
  const pr = project(cam, SUN), d = dist(cam.p, SUN);
  if (!pr) return;
  const ring = (r, o) => { if (r > 0 && d > r * 1.02) line(circle(pr.x, pr.y, (F * r) / Math.sqrt(d * d - r * r), 160), o); };
  ring(FX.light, { w: 1.6, color: PALE, core: false });
  ring(FX.blast, { w: 2.6 }); ring(FX.blast * 0.95, { w: 1.2, core: false });
}
function debris(cam) { // the blast shell as streaks, thickest on the way to its target
  if (FX.blast <= 0) return;
  g.strokeStyle = GOLD; g.lineWidth = 1.4; g.beginPath();
  for (const o of DEBRIS) {
    const r = FX.blast * (0.97 + 0.03 * o.j), a = project(cam, add(SUN, mul(o.d, r))), b = project(cam, add(SUN, mul(o.d, r - 0.025 * FX.blast)));
    if (!a || !b || !onScreen(a, 40)) continue;
    g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
  }
  g.stroke();
}
function crossings(cam, T) { // a hard scan-line flash when a front passes the camera
  if (FX.light < 0) return;
  const d = dist(cam.p, SUN), past = (r, rate) => (r > d ? 1 - clamp((r - d) / rate, 0, 1) : 0);
  const rate = (k) => Math.abs(k(T + 0.05) - k(T)) * 12 || 1; // how far a front moves in 0.6 s
  const lightRate = rate((t) => through(t, [[NOVA.t, 0], ...NOVA.light.map(([tt, C]) => [tt, dist(C, SUN)])]));
  const f = past(FX.light, lightRate);
  if (f <= 0) return;
  g.save(); g.globalAlpha = 0.9 * f; g.fillStyle = PALE;
  for (let y = 0; y < H; y += 7) g.fillRect(0, y, W, 6 * f);
  g.restore();
}

// ---- fleet: cfg.fleet = { ships, path: [[t, point, spread], ...] }. The fleet's centre eases
// from point to point (slowing at each); the ships sit in a flat swarm of that radius, circling it.
function fleetAt(T) {
  const P = FLEET.path; let i = 1; while (i < P.length - 1 && T > P[i][0]) i++;
  const [ta, a, sa] = P[i - 1], [tb, b, sb] = P[i], u = clamp((T - ta) / (tb - ta), 0, 1), e = (1 - Math.cos(Math.PI * u)) / 2;
  return [add(a, mul(sub(b, a), e)), lerp(sa, sb, e)];
}
const shipAt = (o, T) => { const [c, sp] = fleetAt(T); return add(c, mul(rotY(o.off, o.spin * T), sp)); };
function fleet(cam, T) {
  if (!FLEET) return;
  const bodies = [[EARTH, R.earth], [MOON, R.moon], [MARS, R.mars]].map(([C, r]) => { const p = project(cam, C); return p && { ...p, Rs: r * p.s }; });
  g.fillStyle = GOLD;
  for (const o of SHIPS) {
    const pr = project(cam, shipAt(o, T)), nx = project(cam, shipAt(o, T + 0.05));
    if (!onScreen(pr, 20) || !nx || bodies.some((b) => behind(pr, b))) continue;
    // cfg.fleet.hideInside: skip ships inside a planet, so a fleet can launch from one (off by default)
    if (FLEET.hideInside && [[EARTH, R.earth], [MOON, R.moon], [MARS, R.mars]].some(([C, r]) => dist(shipAt(o, T), C) < r)) continue;
    let dx = nx.x - pr.x, dy = nx.y - pr.y; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    const k = clamp(pr.s * 0.3, 3, 14); // a chevron pointing where it flies
    g.beginPath(); g.moveTo(pr.x + dx * k, pr.y + dy * k);
    g.lineTo(pr.x - dx * k * 0.7 - dy * k * 0.6, pr.y - dy * k * 0.7 + dx * k * 0.6);
    g.lineTo(pr.x - dx * k * 0.3, pr.y - dy * k * 0.3);
    g.lineTo(pr.x - dx * k * 0.7 + dy * k * 0.6, pr.y - dy * k * 0.7 - dx * k * 0.6);
    g.closePath(); g.fill();
  }
}

// ---- one frame --------------------------------------------------------------------
function frame(s, ctx, T) {
  layer(); setup(s); novaAt(T);
  const cam = camera(T);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = BLUE; g.fillRect(0, 0, W, H);
  grid(); stars(cam, T);
  const groups = [
    { C: SUN, draw: () => { const sun = project(cam, SUN) ? { ...project(cam, SUN), Rs: R.sun * project(cam, SUN).s } : null; mirrors(cam, T, sun, false); sphere(cam, SUN, R.sun * FX.size, shadeSun(T)); flareLoops(cam, T); mirrors(cam, T, sun, true); shells(cam); } },
    { C: MARS, draw: () => { sphere(cam, MARS, R.mars, shadeRock(MAPS.mars, MARS, MARS_SPIN)); const c = marsCities(cam, T); cityLabels(c, T); marks(cam, T); } },
    { C: moonPos(T), draw: () => { const m = moonPos(T); if (moonSize(T) > 0) sphere(cam, m, R.moon * moonSize(T), shadeRock(MAPS.moon, m)); moonGhost(cam, T); const b = moonBase(cam, T); if (b && T < stopOf('base').t1 + 3) leader(b, 'BASE', T, at('base') + 1.7); } },
    { C: EARTH, draw: () => { const pe = project(cam, EARTH), e = pe ? { ...pe, Rs: R.earth * pe.s } : null; satellites(cam, T, e, false); rings(cam, T, e, false); if (e) ring(cam, T, e, false); flung(cam, T, e, false); shards(cam, T, e, false); sphere(cam, EARTH, R.earth, shadeEarth(T)); if (e) axis(cam, T, e); aurora(cam, T); satellites(cam, T, e, true); rings(cam, T, e, true); flung(cam, T, e, true); shards(cam, T, e, true); if (e) ring(cam, T, e, true); } },
  ];
  groups.map((o) => ({ ...o, z: dot(sub(o.C, cam.p), cam.f) })).sort((a, b) => b.z - a.z).forEach((o) => o.draw());
  debris(cam); cloud(cam, T); signal(cam, T); crossings(cam, T); fleet(cam, T);
  overlay(T);
  ctx.drawImage(L, 0, 0);
}
function leader(pr, text, T, t0, side = 0) {
  const p = expOut(seg(T, t0, t0 + 0.35)); if (p <= 0) return;
  const d = side || (pr.x + 400 > LAY.right ? -1 : 1), x1 = pr.x + d * 170 * p, y1 = pr.y - 120 * p; // leaders turn left near the right edge
  line([[pr.x, pr.y], [x1, y1], [x1 + d * 60 * p, y1]], { w: 1.6, core: false });
  label(text, x1 + d * 70, y1 + 8, { chars: text.length * p * 1.4, size: LAY.lead, align: d < 0 ? 'right' : 'left' });
}
function cityLabels(cities, T) {
  cities.forEach((c, i) => { if (c && T > at('cities') - 6.5 && T < stopOf('cities').t1 + 3 && i < 2) leader(c, `CITY 0${i + 1}`, T, at('cities') + 1.7 + i * 0.4); });
}

// The scene: flight(cfg) returns the scene function for scenes.js.
// cfg: { intro, title, tag, stops, keys, sfx } — see guide.md.
export function flight(cfg) {
  ({ stops: STOPS, keys: KEYS, intro: INTRO = 0, title: TITLE = null, tag: TAG = 'WHAT IF?', even: EVEN = false, nova: NOVA = null, lights: LIGHTS = null, fleet: FLEET = null, satsOn: SATS_ON = null, spin: SPIN = null, fling: FLING = null, oceans: OCEANS = null, storm: STORM = null, dry: DRY = null, moonfall: MOONFALL = null, satsFall: SATS_FALL = null, moonGone: MOON_GONE = null, tilt: TILT = null, leanToward: LEAN = 0, rings: RINGS = null, marsSpin: MARS_SPIN = 0, marks: MARKS = null, signal: SIGNAL = null, mirrorsOn: MIRRORS_ON = null, mirrorCount: MIRROR_N = 3200, sunDim: SUN_DIM = null, daylight: DAYLIGHT = null, starsOn: STARS_ON = null } = cfg);
  if (cfg.clock) CLOCK = cfg.clock;
  END = STOPS[STOPS.length - 1].t1;
  const sfx = cfg.sfx || [];
  return (s) => {
    sizeTo(s);
    s.camera([]); // the flight is drawn by this code; explainroo's own camera stays still
    s.quiet();
    s.draw({ at: 0 }, (ctx, life) => frame(s, ctx, clamp(life.local - INTRO, -INTRO, END - 0.001)));
    for (const [t, name] of sfx) s.sfx(name, t + INTRO, { gain: 0.4, dur: name === 'rise' ? 1.2 : undefined });
  };
}
