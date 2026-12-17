#!/usr/bin/env node
// Upload a rendered episode to YouTube as PRIVATE, with captions and cover. You publish it in YouTube Studio.
// Usage: node youtube-upload.mjs <project> [--short] [--dry-run] [--again]
//   --short    upload out/video-tiktok.mp4 as a YouTube Short (vertical, under 3 min)
//   --dry-run  print what would be sent, touch nothing
//   --again    upload even if out/youtube*.json says this cut was already uploaded
// One-time setup: put the Desktop-app OAuth client from Google Cloud at
// ~/.config/what-if-channel/client_secret.json. The first run opens a browser to sign in.
// Needs Node 18+ and no packages.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const project = args.find((a) => !a.startsWith('--'));
if (!project) { console.error('usage: node youtube-upload.mjs <project> [--short] [--dry-run] [--again]'); process.exit(2); }
const SHORT = flag('--short'), DRY = flag('--dry-run');
const CONF = join(homedir(), '.config', 'what-if-channel');
const CLIENT = join(CONF, 'client_secret.json'), TOKEN = join(CONF, 'youtube-token.json');
const SCOPE = 'https://www.googleapis.com/auth/youtube.force-ssl'; // upload + captions + thumbnails
const API = 'https://www.googleapis.com';

// ---- what to upload ----------------------------------------------------------------
const dir = resolve(project), out = join(dir, 'out'), cut = SHORT ? 'video-tiktok' : 'video';
const files = { video: join(out, `${cut}.mp4`), srt: join(out, `${cut}.srt`), cover: join(out, `${cut}.cover.jpg`) };
const record = join(out, SHORT ? 'youtube-short.json' : 'youtube.json');
if (!existsSync(files.video)) fail(`no ${files.video}: render it first`);
if (existsSync(record) && !flag('--again')) fail(`already uploaded (${record}). Pass --again to upload another copy.`);

const video = JSON.parse(await readFile(join(dir, 'video.json'), 'utf8'));
const descFile = join(dir, 'description.txt');
let description = existsSync(descFile) ? (await readFile(descFile, 'utf8')).trim() : '';
if (SHORT && !/#shorts/i.test(description)) description = `${description}\n\n#Shorts`.trim();
const title = String(video.title || '').replace(/[<>]/g, '').slice(0, 100); // YouTube refuses < > and > 100 chars
if (!title) fail('video.json has no title');
const meta = {
  snippet: { title, description: description.replace(/[<>]/g, '').slice(0, 5000), categoryId: '28', defaultLanguage: 'en', defaultAudioLanguage: 'en' },
  status: { privacyStatus: 'private', selfDeclaredMadeForKids: false }, // never public from here
};

if (DRY) {
  console.log(JSON.stringify({ upload: files.video, captions: existsSync(files.srt) && files.srt, cover: !SHORT && existsSync(files.cover) && files.cover, meta }, null, 2));
  process.exit(0);
}

// ---- sign in -------------------------------------------------------------------------
const token = await accessToken();
const auth = { Authorization: `Bearer ${token}` };

// ---- video: resumable upload ----------------------------------------------------------
const bytes = await readFile(files.video);
console.log(`uploading ${files.video} (${(bytes.length / 1e6).toFixed(0)} MB) as private…`);
const start = await fetch(`${API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, {
  method: 'POST',
  headers: { ...auth, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(bytes.length), 'X-Upload-Content-Type': 'video/mp4' },
  body: JSON.stringify(meta),
});
await ok(start, 'start upload');
const put = await fetch(start.headers.get('location'), { method: 'PUT', headers: { ...auth, 'Content-Type': 'video/mp4' }, body: bytes });
await ok(put, 'upload video');
const { id } = await put.json();
const url = `https://youtu.be/${id}`, studio = `https://studio.youtube.com/video/${id}/edit`;
// Written before the extras, so a failed caption or cover never leads to a duplicate upload.
await writeFile(record, JSON.stringify({ id, url, studio, private: true, uploaded: new Date().toISOString() }, null, 2));
console.log(`uploaded: ${url}`);

// ---- captions and cover: nice to have, a failure only warns ----------------------------
if (existsSync(files.srt)) {
  const boundary = `b${randomBytes(8).toString('hex')}`;
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ snippet: { videoId: id, language: 'en', name: 'English' } })}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`),
    await readFile(files.srt),
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const r = await fetch(`${API}/upload/youtube/v3/captions?uploadType=multipart&part=snippet`, { method: 'POST', headers: { ...auth, 'Content-Type': `multipart/related; boundary=${boundary}` }, body });
  console.log(r.ok ? 'captions: added' : `captions: skipped (${r.status} ${await r.text()})`);
}
if (!SHORT && existsSync(files.cover)) { // the API can't set a Short's thumbnail
  const r = await fetch(`${API}/upload/youtube/v3/thumbnails/set?videoId=${id}&uploadType=media`, { method: 'POST', headers: { ...auth, 'Content-Type': 'image/jpeg' }, body: await readFile(files.cover) });
  console.log(r.ok ? 'cover: set' : `cover: skipped (${r.status}; custom thumbnails need a phone-verified channel)`);
}
console.log(`It is PRIVATE. Check it and publish in YouTube Studio: ${studio}`);

// ---- helpers ---------------------------------------------------------------------------
function fail(msg) { console.error(msg); process.exit(1); }
async function ok(r, what) { if (!r.ok) fail(`${what} failed: ${r.status} ${await r.text()}`); }

async function client() {
  if (!existsSync(CLIENT)) fail(`No OAuth client at ${CLIENT}. Create a "Desktop app" OAuth client in Google Cloud and save its JSON there.`);
  const c = JSON.parse(await readFile(CLIENT, 'utf8'));
  return c.installed || c.web || c;
}

async function tokenCall(params) {
  const { client_id, client_secret } = await client();
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id, client_secret, ...params }) });
  return { status: r.status, json: await r.json() };
}

async function accessToken() {
  if (existsSync(TOKEN)) {
    const { refresh_token } = JSON.parse(await readFile(TOKEN, 'utf8'));
    const { status, json } = await tokenCall({ grant_type: 'refresh_token', refresh_token });
    if (status === 200) return json.access_token;
    // invalid_grant: revoked, or 7 days old while the Google app is still in "Testing"
    console.log(`saved sign-in no longer works (${json.error}); signing in again`);
    await rm(TOKEN);
  }
  return signIn();
}

async function signIn() { // loopback OAuth with PKCE: the code comes back to this machine only
  const { client_id } = await client();
  const verifier = randomBytes(32).toString('base64url'), state = randomBytes(16).toString('hex');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const redirect_uri = `http://127.0.0.1:${server.address().port}`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id, redirect_uri, response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent', state, code_challenge: challenge, code_challenge_method: 'S256' })}`;
  console.log(`Sign in to YouTube in your browser (opening it now). If it doesn't open, visit:\n${url}`);
  const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open';
  spawn(opener, [url], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  const code = await new Promise((done, reject) => {
    const timer = setTimeout(() => reject(new Error('no sign-in within 5 minutes')), 300000);
    server.on('request', (req, res) => {
      const q = new URL(req.url, redirect_uri).searchParams;
      if (!q.get('code') && !q.get('error')) { res.writeHead(404).end(); return; } // e.g. favicon
      const good = q.get('state') === state && q.get('code');
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end(good ? 'Signed in. You can close this tab.' : 'Sign-in failed. You can close this tab.');
      clearTimeout(timer); server.close();
      good ? done(q.get('code')) : reject(new Error(`sign-in failed: ${q.get('error') || 'state mismatch'}`));
    });
  }).catch((e) => fail(e.message));
  const { status, json } = await tokenCall({ grant_type: 'authorization_code', code, code_verifier: verifier, redirect_uri });
  if (status !== 200 || !json.refresh_token) fail(`token exchange failed: ${JSON.stringify(json)}`);
  await mkdir(CONF, { recursive: true, mode: 0o700 });
  await writeFile(TOKEN, JSON.stringify({ refresh_token: json.refresh_token }), { mode: 0o600 });
  return json.access_token;
}
