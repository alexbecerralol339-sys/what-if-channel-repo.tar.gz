---
name: what-if-channel-video
description: Make a video for the "What if?" channel with explainroo - a one-shot camera flight past Earth, the Moon, Mars and the Sun, drawn from real planet maps in dark blue and gold, narrated as "What if...?" questions, delivered as one vertical 9:16 video for TikTok, Shorts and Reels. Use when the user asks for a new channel video, a "what if" video, a future/space explainer in the channel's style, or another episode like "What if? The next 30 years".
---

# What if? channel video

Every episode is one unbroken camera flight with a "What if…?" question at each stop. The look, the engine and an example episode come as the explainroo format `what-if-flight` in `format/` next to this file. Follow explainroo's own steps (`npx --yes explainroo docs`) where this skill says nothing.

## House style (keep it)
- Two colors only: dark blue `#071330` and gold `#E0B04A` / pale gold `#F7DE9A`. Captions are gold (`look.json`). No other colors, no glows, no crossfades.
- One shot, no cuts. The camera always moves; stops slow it down, it never jumps.
- Planets come from the real maps in `assets/maps`; the Sun is procedural.
- Big hatched years, a timeline, "FIG. 0n — NAME" labels, and "… · NOT TO SCALE" in the corner.
- The first stop is the real present. Every later stop is a question, not a claim.

## Steps
1. **Format.** If `npx --yes explainroo formats` doesn't list `what-if-flight`, run `bash <this skill>/scripts/install-format.sh`.
2. **Project.** `npx --yes explainroo init videos/<slug> --format what-if-flight --title "What if? <topic>"`, then read the `format.md` it prints.
3. **Stops and camera.** Edit only the `flight({...})` config in `scenes.js`: stop years, `t0`/`t1`, names, two short UPPERCASE `line`s, the `show` extra (`ring`, `base`, `cities`, `mirrors`), camera `keys`, `sfx`. Countdowns or non-year stops: per-stop `big`/`tick`, a `clock` function, `even: true`. An exploding Sun: `nova`. A blackout: `lights`. Ships: `fleet`, and `satsOn` for satellites (see the format guide). Topics that need other bodies or extras need new drawing code in `format.js`; say so to the user first.
4. **Script** (`script.md`, one scene `flight`):
   - Intro: a hook question and a promise, e.g. "What if the next thirty years changed everything? Hold on tight."
   - Each stop: "What if, by {2040|twenty forty}, …?" starting as the year rises.
   - Fill every flight between stops with a short line or two. The voice never stops for more than about 3 s.
   - End on a two-word callback: "What if?"
   - Short sentences. Avoid lines that start with a lone short word ("A swarm…", "and elevators…"); the speech check flags them. Reword instead.
5. **Voice.** The channel voice is ElevenLabs **Jessica**: `explainroo set videos/<slug> voice '{"provider":"elevenlabs","id":"cgSgspJ2msm6clMCkdW9","model":"eleven_multilingual_v2"}'` and `speed 1`.
   - A full narration costs about 500–800 characters. Tell the user before the first paid run.
   - In a cloud session the key is a network secret on `api.elevenlabs.io`, header `xi-api-key`, no prefix. Run explainroo with `ELEVENLABS_API_KEY=proxy-injected NODE_USE_ENV_PROXY=1`. Never ask for the key in chat. If it answers 401, check the header name first.
   - Without a key, the free voice in the format works the same way.
6. **Timing.** Run `voice`, then `words`. Move `[pause n]` (at most 10 s; chain two) until each stop's first line lands within 0.6 s of `intro + t0`. Pause changes cost no characters, but reworded sentences do.
7. **Check and look.**
   - Run `check`, then `sheet --times` at every stop and between stops.
   - The project's `size` is `vertical` (1080x1920, clear of the apps' buttons). Make only this one cut: no 16:9, no `--size`.
   - Fix text over a planet's center and cut-off labels.
   - Ignore "picture doesn't change" hints.
8. **Fix the audio, then render.** Run `node <this skill>/scripts/fix-audio.mjs videos/<slug>` after `check`, and again after any later `voice` (voice rewrites the narration). It removes the clicks ElevenLabs leaves at some sentence ends, fades every sentence join, and extends the music bed with a crossfade when the video is longer than 66 s (it points `video.json` at `assets/music-bed.wav`). It also flags a sentence ElevenLabs cut off mid-word ("STILL ENDS LOUD") and a sentence far off Jessica's usual pitch ("ODD PITCH", like a squeaky "What if?"). It must exit 0. To buy one flagged sentence again: move its file `history/voice/<key>.wav` (the key is in `history/jobs/*.json` under that `request.text`) into `history/replaced/`, run `voice --new` (it buys only that sentence), re-time with `words`, and run the script again. **Never use `voice --force`**: it buys every sentence again. To rebuild the narration from the saved takes for free, change any `[pause]` by 0.01 s, run `voice`, and change it back. The closing "What if?" always uses the saved take in `voice/what-if.wav`, so a bad one bought for it doesn't matter. Mention the script's findings in the report. Then `render`, then `verify`; it must say `passed`. Files: `out/video.mp4` (vertical), plus `.srt`/`.vtt` and the cover.
9. **Report.** Send the video. Say what each costs in ElevenLabs characters, any `verify` warnings with their times, and that you didn't listen to the result.
10. **YouTube (only when the user asks to upload).** Write `description.txt` in the project: the hook, a chapter line per stop (`8:20 The flash reaches Earth`), the facts' hedges, the map credits from `assets/maps/CREDITS.txt`, "Narration: AI voice (ElevenLabs).", and a few hashtags. Then `node <this skill>/scripts/youtube-upload.mjs videos/<slug>`: the vertical video becomes a Short. Run `--dry-run` first and show the user the title and description.
   - It always uploads as **private**, with captions (YouTube can't take a Short's cover from the API; it only warns). The user publishes in YouTube Studio. Never make it public from here.
   - It writes `out/youtube.json` / `out/youtube-short.json` and refuses to upload that cut again without `--again`.
   - It runs on the user's computer, because sign-in opens a browser there. The one-time setup is a "Desktop app" OAuth client saved as `~/.config/what-if-channel/client_secret.json` (Google Cloud → enable YouTube Data API v3 → OAuth consent screen, with the user as test user → Credentials → OAuth client ID → Desktop app → download JSON). The sign-in is kept in `~/.config/what-if-channel/youtube-token.json`. While the Google app is in "Testing", it expires after 7 days and the script signs in again.
   - Each upload uses about 2,050 of the default 10,000 daily API quota units, so about 4 uploads a day.
   - Uploads from an app Google hasn't audited stay private. That's fine here, because the user publishes by hand.

## Pitfalls already solved (don't undo)
- Hatched text uses a pattern fill. `destination-in` masks come out empty in explainroo's renderer.
- Use the static Geist weights in `assets/fonts`; the variable font draws stray lines.
- The music bed `pad66.wav` fits a 66 s video. Never loop it: it fades in from silence, so a loop drops the music out mid-video. `fix-audio.mjs` extends it for longer videos.
- explainroo joins paid sentences with hard edges. Always run `fix-audio.mjs` before `render`, or the video has audible cuts between Jessica's lines.
- `"end": 0` keeps the length exact; `"camera": "still"` stops explainroo's camera from fighting the flight.
- The Mars map (Planet Pixel Emporium) needs a terms check before commercial use; credits are in `assets/maps/CREDITS.txt`.
