# How It Works: My Body (web)

A living, breathing 3D kid you can look inside, in the browser. Built with Vite, React, Three.js and react-three-fiber. Everything is procedural (no downloaded models, fonts are bundled Fredoka OFL), free to host, and works on phones.

## Run it

```bash
cd apps/web
npm install
npm run dev        # http://localhost:5173 (also on your LAN for phone testing)
npm run build      # static site in apps/web/dist, host anywhere (relative base)
```

## What you can do

- The kid breathes, has a heartbeat, blinks and looks around. A small HUD shows a pulsing heart (beats/min) and breathing lungs (breaths/min).
- Drag the **peel slider** (or press **Look inside**) and the skin peels away in place on the same body: a cutaway plane always faces the camera, the far half of the skin stays as a ghost shell. Drag to spin, pinch or scroll to zoom.
- Tap the glowing dots or the body itself: **Arm**, **Eyes**, **Heart**, plus **Lungs**, **Brain** and **Tummy** once you are looking inside. The camera flies in and other systems fade back.
- Nested things to tap:
  - Heart: top rooms, big pumps (heart is cut open so you can see blood in the chambers), pipes (blue blood to lungs turns red, red blood to body returns blue).
  - Lungs: windpipe with air bubbles going in and out, air sacs that inflate.
  - Eyes: pupil and iris (try the flashlight), lens, retina; light rays travel through a cut-open eye to the optic nerve.
  - Arm: bones, muscles (striped biceps squeeze and triceps relax with live labels), blood, nerves with zaps.
  - Tummy: stomach and a segmented gut that squeezes in waves.
- **Jump!** makes the kid run on the spot so breathing and heart rate speed up.
- On phones, when you zoom into a body part the info card tucks into a small strip — tap **Tap for more** to read or pick sub-parts.
- **Sounds** (off by default) plays lub-dub and breath whooshes using WebAudio.
- **Read aloud** plays pre-rendered Kokoro narration (`public/audio/`, regen via `npx vite-node scripts/sync-narration-json.mjs` then `python3 scripts/gen-narration.py`). Pick **Milo (bright)** or **Milo (warm)** — not device TTS.

## Dev tools

```bash
node scripts/shoot.mjs <outDir> [url] [mobile]   # full screenshot tour via system Chrome (playwright-core)
node scripts/living.mjs <outDir>                 # exhale/inhale, blink, heart relaxed/squeezed frames
node scripts/walkthrough.mjs <outDir> [mobile]   # recorded real-click walkthrough video
node scripts/taptest.mjs                         # touch tap vs drag check
node scripts/journey.mjs <outDir> [mobile]       # short welcome→inside→heart→ending capture
node scripts/qa.mjs <outDir> [mobile]            # automated corner-test tour (logs PROBLEMS)
node scripts/perf.mjs                            # draw calls / triangles
```

Headless Chrome uses SwiftShader, so frame rates in those captures are far lower than on a real phone.

## Notes

This web app supersedes the Android prototype PRs for this direction (a living 3D body you look inside). Do not continue those.

Perf snapshot (390x780 mobile viewport): outside about 73 draw calls / 31k triangles, whole body inside about 420 draw calls / 100k triangles, heart focus about 220 calls. The canvas lowers its pixel ratio automatically if the frame rate drops.
