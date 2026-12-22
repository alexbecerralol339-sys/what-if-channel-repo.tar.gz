// Fixes the two audible "cuts" explainroo leaves in a What if? episode. Run it after
// `voice` and `check` (and again after every later `voice`), before `render`:
//   node fix-audio.mjs videos/<slug>
//
// 1. Sentence joins. Paid (ElevenLabs) speech is bought one sentence at a time and
//    explainroo butts the sentences together with no fade, so a click ElevenLabs
//    sometimes leaves in a clip's last few milliseconds ends that sentence on a pop,
//    and soft endings are chopped at -48 dB. This rebuilds build/voice/<scene>.wav from
//    the saved clips in history/voice: every sentence starts where it did (word timings
//    stay right), end clicks go, quiet tails stay until the next sentence, edges fade.
// 2. Music seam. The bed fades in from silence, so looping it in a video longer than
//    the bed drops the music out and swells it back in. For a longer video this writes
//    assets/music-bed.wav, the bed extended with a 4 s crossfade, and points video.json at it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2];
if (!dir || !fs.existsSync(path.join(dir, 'build/voice')) || !fs.existsSync(path.join(dir, 'build/timeline.json'))) {
  console.error('usage: node fix-audio.mjs videos/<slug>   (run explainroo voice and check first)');
  process.exit(1);
}

// 16-bit PCM only (what explainroo and the format write); samples interleaved by channel
function readWav(file) {
  const b = fs.readFileSync(file);
  let off = 12, fmt = null;
  while (off + 8 <= b.length) {
    const id = b.toString('ascii', off, off + 4), size = b.readUInt32LE(off + 4), body = off + 8;
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(body + 2), sr: b.readUInt32LE(body + 4), bits: b.readUInt16LE(body + 14) };
    if (id === 'data') {
      if (!fmt || fmt.bits !== 16) throw new Error(`${file}: expected 16-bit PCM`);
      const out = new Float32Array(Math.floor(size / 2));
      for (let i = 0; i < out.length; i++) out[i] = b.readInt16LE(body + i * 2) / 32768;
      return { sr: fmt.sr, ch: fmt.ch, s: out };
    }
    off = body + size + (size % 2);
  }
  throw new Error(`${file}: no data`);
}
function writeWav(file, s, sr, ch = 1) {
  const b = Buffer.alloc(44 + s.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + s.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22); b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2 * ch, 28); b.writeUInt16LE(2 * ch, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(s.length * 2, 40);
  for (let i = 0; i < s.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}

// the newest good clip for each spoken text, from explainroo's purchase record
const clips = new Map();
const jobsDir = path.join(dir, 'history/jobs');
for (const f of fs.existsSync(jobsDir) ? fs.readdirSync(jobsDir) : []) {
  const j = JSON.parse(fs.readFileSync(path.join(jobsDir, f), 'utf8'));
  if (j.kind !== 'speech' || j.status !== 'done' || !j.output?.file) continue;
  const old = clips.get(j.request.text);
  if (!old || j.attempt > old.attempt) clips.set(j.request.text, { attempt: j.attempt, file: path.join(dir, j.output.file) });
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
// median pitch of the voiced 40 ms frames, by autocorrelation (70-500 Hz); 0 if none
function medianPitch(x, sr) {
  const N = Math.round(sr * 0.04), lo = Math.floor(sr / 500), hi = Math.ceil(sr / 70), found = [];
  for (let i = 0; i + N <= x.length; i += Math.round(sr * 0.02)) {
    let e = 0, peak = 0;
    for (let k = i; k < i + N; k++) { e += x[k] * x[k]; peak = Math.max(peak, Math.abs(x[k])); }
    if (peak < 0.03) continue;
    let best = 0, lag = 0;
    for (let L = lo; L <= hi; L++) { let s = 0; for (let k = i; k + L < i + N; k++) s += x[k] * x[k + L]; if (s > best) { best = s; lag = L; } }
    if (lag && best > 0.3 * e) found.push(sr / lag);
  }
  return median(found);
}
// The closing "What if?" is the channel's callback: always the same good take (Jessica, from the
// solar storm episode). ElevenLabs often reads it squeaky or cuts it off when bought alone.
const CALLBACK = path.join(path.dirname(fileURLToPath(import.meta.url)), '../voice/what-if.wav');
if (fs.existsSync(CALLBACK)) clips.set('What if?', { attempt: Infinity, file: CALLBACK });
const LOUD = 0.004, QUIET = 0.0005; // explainroo's trim threshold; the end of an audible tail (-66 dB)
let problems = 0;
for (const f of fs.readdirSync(path.join(dir, 'build/voice')).filter((f) => f.endsWith('.json'))) {
  const info = JSON.parse(fs.readFileSync(path.join(dir, 'build/voice', f), 'utf8'));
  const wavFile = path.join(dir, 'build/voice', `${info.id}.wav`);
  if (!info.chunks?.length || !fs.existsSync(wavFile)) continue;
  const { sr, ch, s: old } = readWav(wavFile);
  if (ch !== 1) throw new Error(`${wavFile}: expected mono`);
  // room for the last sentence to run a little longer than before (the saved callback can be longer)
  let out = new Float32Array(old.length + 2 * sr), used = old.length;
  const win = Math.round(sr * 0.01), ms = (x) => Math.round((sr * x) / 1000);
  const report = [], pitches = [];
  info.chunks.forEach((c, ci) => {
    const clip = clips.get(c.text);
    const at = Math.round(c.start * sr), len = Math.round((c.end - c.start) * sr);
    if (!clip) { out.set(old.subarray(at, at + len), at); report.push(`  kept as is (no saved clip): ${c.text}`); return; }
    const r = Float32Array.from(readWav(clip.file).s);
    const n = Math.floor(r.length / win);
    const peak = (i) => { let p = 0; for (let k = i * win; k < Math.min(r.length, (i + 1) * win); k++) p = Math.max(p, Math.abs(r[k])); return p; };
    const p = Array.from({ length: n }, (_, i) => peak(i));
    let first = p.findIndex((v) => v > LOUD);
    if (first < 0) first = 0;
    const s0 = Math.max(0, first * win - ms(40)); // the same start explainroo placed at c.start
    // drop the end click: a loud run of at most 60 ms touching the clip's last 30 ms, after at least 100 ms of quiet
    let last = n - 1, clicks = 0;
    while (last > first && p[last] <= LOUD) last--;
    let runStart = last;
    while (runStart > first && p[runStart - 1] > LOUD) runStart--;
    let quiet = 0;
    for (let i = runStart - 1; i >= 0 && p[i] <= LOUD; i--) quiet++;
    if ((last + 1) * win >= r.length - ms(30) && last - runStart + 1 <= 6 && quiet >= 10) {
      r.fill(0, runStart * win);
      clicks = 1;
      last = runStart - 1;
      while (last > first && p[last] <= LOUD) last--;
    }
    let tail = last + 1;
    while (tail < n && p[tail] > QUIET) tail++;
    const next = ci + 1 < info.chunks.length ? Math.round(info.chunks[ci + 1].start * sr) : out.length;
    const e = Math.min(r.length, tail * win + ms(30), s0 + (next - at) - ms(20), s0 + (out.length - at));
    const piece = r.subarray(s0, e);
    const fadeIn = Math.min(ms(5), piece.length), fadeOut = Math.min(ms(30), piece.length);
    for (let i = 0; i < fadeIn; i++) piece[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeIn);
    for (let i = 0; i < fadeOut; i++) piece[piece.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeOut);
    out.set(piece, at);
    used = Math.max(used, at + piece.length);
    // self-check: the sentence must now end quietly
    let endPeak = 0;
    for (let i = Math.max(0, piece.length - ms(20)); i < piece.length; i++) endPeak = Math.max(endPeak, Math.abs(piece[i]));
    if (endPeak > LOUD) { problems++; report.push(`  STILL ENDS LOUD (ElevenLabs cut it off mid-word; buy it again): ${c.text}`); }
    pitches.push({ c, hz: medianPitch(piece, sr) });
    const delta = (piece.length - len) / sr;
    if (clicks || Math.abs(delta) > 0.02) report.push(`  ${(c.start).toFixed(2)}s ${clicks ? 'removed an end click, ' : ''}${delta >= 0 ? 'kept' : 'dropped'} ${Math.abs(delta * 1000).toFixed(0)} ms ${delta >= 0 ? 'more quiet tail' : 'of near-silence'}:${c.text.slice(0, 50)}`);
  });
  // a sentence far above or below the voice's usual pitch sounds odd (a squeaky "What if?")
  const usual = median(pitches.map((x) => x.hz).filter(Boolean));
  if (pitches.length >= 5) for (const { c, hz } of pitches) if (hz && (hz > usual * 1.3 || hz < usual * 0.7)) {
    problems++;
    report.push(`  ODD PITCH (${Math.round(hz)} Hz, the voice is usually ${Math.round(usual)} Hz; buy it again): ${c.text}`);
  }
  out = out.subarray(0, used);
  if (used > old.length) { info.duration = Math.round((used / sr) * 1000) / 1000; fs.writeFileSync(path.join(dir, 'build/voice', f), JSON.stringify(info, null, 2)); }
  writeWav(wavFile, out, sr);
  console.log(`${info.id}: ${info.chunks.length} sentences rejoined with fades\n${report.join('\n')}`);
}

// ---- 2. music bed ----
// shortcut: always extends the format's own bed (assets/pad66.wav); pass another bed as argv[3] if a project uses one
const videoFile = path.join(dir, 'video.json');
const video = JSON.parse(fs.readFileSync(videoFile, 'utf8'));
const length = JSON.parse(fs.readFileSync(path.join(dir, 'build/timeline.json'), 'utf8')).duration;
const bedSrc = process.argv[3] || 'assets/pad66.wav';
const bed = readWav(path.join(dir, bedSrc));
const frames = (x) => Math.round(x * bed.sr) * bed.ch;
if (video.music && length > bed.s.length / bed.ch / bed.sr - 0.5) {
  const FROM = frames(8), X = frames(4); // re-enter the bed 8 s in, past its fade-in, over a 4 s equal-power crossfade
  let out = Float32Array.from(bed.s);
  const seams = [];
  while (out.length < frames(length + 1)) {
    const next = new Float32Array(out.length + bed.s.length - FROM - X);
    next.set(out);
    const at = out.length - X;
    for (let i = 0; i < X; i++) {
      const th = (Math.PI / 2) * (Math.floor(i / bed.ch) / (X / bed.ch));
      next[at + i] = out[at + i] * Math.cos(th) + bed.s[FROM + i] * Math.sin(th);
    }
    next.set(bed.s.subarray(FROM + X), out.length);
    seams.push(at / bed.ch / bed.sr);
    out = next;
  }
  // self-check: no level drop at any seam (the cut this replaces fell more than 30 dB)
  const rms = (t) => { const a = frames(t), b = frames(t + 0.25); let s = 0; for (let i = a; i < b; i++) s += out[i] ** 2; return 10 * Math.log10(s / (b - a) + 1e-12); };
  for (const t of seams) for (let k = 0; k <= 16; k++) {
    const drop = rms(t - 1) - rms(t + k * 0.25);
    if (drop > 6) { console.error(`music seam at ${t.toFixed(1)}s drops ${drop.toFixed(1)} dB`); problems++; break; }
  }
  writeWav(path.join(dir, 'assets/music-bed.wav'), out, bed.sr, bed.ch);
  video.music.src = 'assets/music-bed.wav';
  fs.writeFileSync(videoFile, JSON.stringify(video, null, 2) + '\n');
  console.log(`music: ${bedSrc} extended to ${(out.length / bed.ch / bed.sr).toFixed(1)} s for a ${length} s video, crossfaded at ${seams.map((t) => t.toFixed(1) + ' s').join(', ')} → assets/music-bed.wav`);
} else console.log(`music: the ${length} s video fits in ${bedSrc}, left as is`);

if (problems) { console.error(`${problems} problem(s) above; listen to them`); process.exit(2); }
