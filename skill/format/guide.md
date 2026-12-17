# what-if-flight

One unbroken camera flight past Earth, the Moon, Mars and the Sun, drawn by code from real planet maps in two colors: dark blue (#071330) and gold (#E0B04A, pale #F7DE9A). Each stop asks "What if…?". No cuts, no other colors. About 66 s: a 6 s intro, then five stops.

## Files
- `scenes.js`: everything about one video, in one `flight({...})` call. Change this.
- `format.js`: the engine. Leave it alone.
- `look.json`: gold captions. `assets/`: maps, Geist fonts, a 66 s music bed.

## The config in scenes.js
Times are story seconds: 0 is the first stop, the intro runs from `-intro` to 0. The video lasts `intro` plus the last stop's `t1`.
- `title`: hatched title of the intro (`year` is its text) and two small lines.
- `tag`: corner label, shown as "TAG · NOT TO SCALE" (tall frames: "NOT TO SCALE").
- `stops`: `{ year, t0, t1, name, line: [two short UPPERCASE lines], show }`. The hatched year rises at `t0` and drops at `t1`. `name` goes in "FIG. 0n — NAME" and "IN TRANSIT → NAME". `show` builds an extra at that stop: `ring` (ring and four space elevators around Earth), `base` (Moon base), `cities` (Mars domes), `mirrors` (swarm around the Sun). Satellites around Earth are always on. Leave out `show` for none.
- Optional per stop: `big` (hatched text instead of the year, e.g. `'8:20'`) and `tick` (timeline label).
- Optional: `clock: (v) => text` for the top-right counter (default `YEAR n`); `even: true` spaces timeline stops equally.
- Optional `lights: (T) => 0..1`: the share of Earth's night-side city lights that are on; cells switch whole, one city at a time (blackouts). Example: "What if the power went out for a week".
- Optional `fleet: { ships, path: [[t, point, spread], …] }`: a swarm of chevron ships easing from point to point, circling its centre (spread = swarm radius). `satsOn: (T) => 0..1` switches Earth's satellites off and on. Example: "What if aliens invaded Earth".
- Optional `spin: (T) => radians`: Earth's turn at story time T (default `1.15 + 0.03 * T`, a slow steady turn); hold it constant to stop Earth. Example: "What if Earth stopped spinning".
- Optional `fling: { t, dur, count }`: at story time `t`, buildings and loose things fly off Earth eastward (the way the spin carried them), fastest at the equator, fading out after `dur` s. Optional `oceans: (T) => 0..1`: the seas drain to the poles, leaving a land belt around the equator. Example: "What if Earth stopped spinning".
- Optional `storm: { flare, hit, aurora }`: at story time `flare`, loops erupt from the Sun's lower edge with a short flash; a stream of particles leaves the Sun and creeps into Earth at `hit` (side-on camera keys show it best); `aurora: (T) => 0..1` draws curtains on Earth's night side, from 70 degrees latitude (0) to the tropics (1). Example: "What if a solar storm like 1859's hit today".
- Optional `nova: { t, light: [[t, BODY], …], blast: [t, BODY] }`: the Sun explodes at `t`; a light front reaches each body at its time (flash, then lit), a slower blast shell with debris reaches `BODY` and burns it. Example episode: "What if the Sun exploded".
- `keys`: the camera. `{ t, p, q, v }`: where it is, what it looks at, its speed. Without `v` it stops there. Place it from the bodies: `add(MOON, [-10, 3, 6])`. Earth radius 10, Moon 2.7, Mars 5.3, Sun 110. Give each stop a key at `t0` and `t1`; a fly-by key with `v` keeps it moving.
- `sfx`: `[time, name]` in story seconds: ding, whoosh, rise, click.

## Script
One scene `flight` with `min` = the whole length, `lead=0.5`, `hold=0`, `transition=cut`. Each stop's line starts as its year rises. Fill the flights between stops with short lines so the voice never stops for more than about 3 s. Write years as `{2032|twenty thirty-two}`. Time the lines with `[pause n]` (at most 10 s each; chain two for more). After `voice`, run `words` and move pauses until each stop's first word lands within 0.6 s of `intro + t0`.

## Check
`check`, then `sheet --times ...` at every stop and between them, in the project's one size, `vertical`. Look for text over the planet's centre, cut-off labels and leaders. Ignore "picture doesn't change" hints: the camera never stops, but the check can't see that.

## Rules
- Keep the two colors. Hatched type uses the pattern fill in format.js; do not use destination-in masks.
- The planet maps are credited in assets/maps/CREDITS.txt. The Mars map needs a check of its terms before commercial use.
- Say on screen that it is not to scale, and treat future stops as questions, not facts.
