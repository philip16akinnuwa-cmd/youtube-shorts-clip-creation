# Doodle Finance: "big money, drawn simply", 9:16

Ink-outlined cartoon people with round white heads explain money, scams and crashes as if you were five.
The look follows the art direction of finance-explainer channels such as Crayon Capital, drawn from scratch in canvas
JavaScript with our own cast. Look at `style-sheet.png`, then `example/` (a complete 42 s short).

## Look rules
- **Ink first.** Every object has a near-black outline (`INK` = 8 px, round joins). Lines are slightly off square, never ruler-perfect.
- **Flat fill + one hard-edged shade** on the left and bottom. No gradients, no blur, no texture.
- **People:** round head about as wide as the body, usually plain white (some peach, tan or brown), small oval eyes, a short
  line for a mouth, egg-shaped body, thin noodle arms with **no hands**, stick legs with a small foot line.
- **Sets:** muted flat colours with a few tonal glow blobs behind the subject. Saturated red and yellow are kept for emphasis.
- **Two typefaces:** Caveat Brush for captions, signs and speech; Montserrat Black only for big title moments and numbers.
- **Mood by set colour:** cream or sky = fine, mustard to brown = nervous, dark plum + red line = crash, navy = aftermath.
- **Own characters, own scripts.** Don't redraw a channel's mascot, logo or shots.

## Format
1080x1920, 30 fps, 30-45 s. Hard cuts with a slow push (`zoom`, 0.05 default); no flashes. One script line = one shot.
Story: simple promise → "nope" → how it really works → one person panics → everyone panics → the real case with a number →
what it means for you → punchy last line.
Captions: 2-4 words, one yellow word, at y 1400. Keep faces and key props between y 250 and 1290.

## Files (`example/`)
| file | what it does |
|---|---|
| `script.json` | narration lines, captions (`\|` = next caption, `*` = yellow word), voice, sources |
| `src/shots.js` | **rewrite this per video**: one `add(id, line, { draw })` per line, moments pinned with `on('word', line)` |
| `src/core/kit.js` | the drawing kit: people, faces, money, sets, lettering |
| `src/core/lib.js` | palette `C`, maths and easing |
| `src/core/captions.js`, `timing.js`, `src/main.js` | captions, word timing, camera and boot |
| `style-sheet.html` | draws the style sheet from the same kit |

## Kit (`import * as K from './core/kit.js'`)
**People** `K.person({ ...K.CAST.penny, x, y, s, t, look, eyes, mouth, brow, sweat, talk, armL, armR, holdL, legs, tilt })`
- `x, y` = the **neck**. At `s: 1` the head top is at -300 and the feet at +590.
- `eyes`: `n wide happy closed squeeze` · `mouth`: `line smile frown wobble small o open grin scream` · `brow`: `up worry angry`
- `talk: true` moves the mouth · `look` -1..1 turns the face · `legs`: `true`, `false` (behind a desk), `'run'` · `back: true` = from behind
- arms are `[handX, handY, bend]` from the neck; presets `K.ARM.down/hip/up/head/out(side)` · `holdL/holdR` draws a prop at the hand
- cast: `penny` (host), `slick` (the con man), `banker guy farmer lady grandpa curly pony builder`. Mix any `hair` (`short swept slick bun long pony curly sides bald`),
  `hat` (`flat hard farm boater`), `outfit` (`suit shirt sweater stripe dress overalls`), `skin`, `c`, `c2` for new people.

`glasses`: `true` or `'shades'` · `stache`: a colour or `'thin'`

**Money** `bill stack coins` · **Sets** `room street bank vault desk house monitor skyline brick boothBack boothFront cloud bush flat glow rays night`
**Graphics** `bubble board title hand crash ticks umbrella confetti moth ground` · **New props** `K.shape(path, fill, { shade: [dx, dy] })` with `K.box`, `K.poly`, `K.smooth`.

## Make a new video
Copy `example/` to a new folder, then, from inside it:
1. Write `script.json`. Generate the voice and word timing with the faceless-shorts skill:
   `voice.py <project>`, then `words.py <project>` (or `estimate.py <project>` for captions only).
2. Rewrite `src/shots.js`.
3. `node tools/capture.mjs check` · `node tools/capture.mjs cues` · `python tools/mix.py .` (needs numpy and scipy)
4. `node tools/capture.mjs sheet review/all.jpg 0.5 12` and look at every frame.
5. `node tools/capture.mjs video renders/name.mp4`

`node tools/capture.mjs preview` plays it in a browser. Needs Node 22+, ffmpeg and Chrome.
The voice and mix (`data/*.wav`) and renders are not committed; steps 1 and 3 recreate them.

## Check before shipping
- Anyone standing in the open needs legs and a `K.ground` shadow; only crop people behind a desk or the frame edge.
- Floating things (bills, rain) are drawn behind heads. Sweat never lands on an eye.
- Labels must not repeat the caption word for word at the same moment.
