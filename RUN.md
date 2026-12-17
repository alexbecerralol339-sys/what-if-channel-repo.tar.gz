# Daily episode run

A scheduled session follows these steps once a day. It starts in a fresh container with this repository cloned.

1. **Skill and format.** Copy `skill/` to `~/.claude/skills/what-if-channel-video/`, then run
   `bash ~/.claude/skills/what-if-channel-video/scripts/install-format.sh`. Read `skill/SKILL.md` and follow it.
2. **Budget.** Check the ElevenLabs balance:
   `curl -s https://api.elevenlabs.io/v1/user/subscription` (the network proxy adds the key; never add a key header yourself, never print or ask for a key).
   If `character_limit - character_count` is under 3000, stop: make nothing and report the balance.
3. **Topic.** Take the first unchecked topic in `topics.md` → Backlog. If the backlog is empty, invent a "What if…?" topic
   that isn't in Done and that the format can show from space (Earth, Moon, Mars, Sun, satellites, city lights, a fleet, a blast).
4. **Make it** with the skill, steps 1–9, in `videos/<slug>`: Jessica's voice, one vertical 9:16 video only (`size` is `vertical` in `video.json`; never render 16:9 or `--size`), `verify` passing.
   Run explainroo with `ELEVENLABS_API_KEY=proxy-injected NODE_USE_ENV_PROXY=1`.
   Before `render`, run `node ~/.claude/skills/what-if-channel-video/scripts/fix-audio.mjs videos/<slug>` (skill step 8) so there are no cuts between Jessica's lines.
   - Keep every stop's facts true, and phrase guesses as "could".
   - If the topic needs new drawing code, add it to the episode's `format.js` as an optional config (backward compatible),
     then copy that `format.js` to `skill/format/` and add one line about it to `skill/format/guide.md`.
     Before you commit it, check one older episode still renders the same: `still` at 20 s with the old and new engine, compared.
   - Write `description.txt`: hook, a chapter line per stop, the facts' hedges, map credits, "Narration: AI voice (ElevenLabs).", hashtags.
5. **Save.** Copy `scenes.js script.md video.json look.json format.js description.txt` to `episodes/<slug>/`.
   In `topics.md`, move the topic to Done as `- [x] <date> What if? <title> — \`episodes/<slug>\``.
   Commit ("Episode: <title>") and push to `main`.
6. **Deliver.** Send `out/video.mp4` with SendUserFile (status proactive), then a short report:
   the topic, the stops, ElevenLabs characters used and left, any `verify` warnings with times, new drawing code if any,
   and that nobody has listened to it yet.

Never publish, upload or post anywhere. The user reviews every episode first.
If a step fails and you can't fix it, push what you have, put the topic back unchecked in the Backlog, and report the failure.
