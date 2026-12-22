# How It Works: My Body

Start in apps/web with `npm ci` and `npm run dev`. Open the local Vite address in a WebGL 2 browser. Milo waves on first load. Drag to turn him, tap a part to explore, or tap his greeting to hear him speak. On his head, try a cheek tap. A face tap from the whole body always opens the head first.

## Design checks

This comparison uses the publishers’ public feature descriptions. It does not measure children’s learning, device performance or hands-on use of the other apps.

| Public example | Question for Milo | Check in this build |
| --- | --- | --- |
| [Tinybop, The Human Body](https://tinybop.com/apps/the-human-body) uses interactive labels, sound vibrations and a light experiment | Can a child change the model with a tap? | Tap Head → Eyes → Iris. Toggle the light or tap the eye. Try Ear → Ring bell. Neither experiment requires a camera or microphone. |
| [Learny Land, The Human Body](https://apps.apple.com/us/app/the-human-body-learn-anatomy/id1453160339) follows digestion to waste and zooms into the heart | Can children follow a complete journey and interrupt it? | Feed → Apple or Bean follows 12 stops through poop. Pause and step back mid-tour. Stop returns to the starting layer. Heart has four selectable chambers. |
| Both use animated systems | Can a child explore without reading a menu first? | No intro screen. One tap to Milo’s head, two to a face feature. A label and the painted part should lead to the same destination. |

## Places to start

| Start here | Try this |
| --- | --- |
| Inside → Skin | Select Goosebumps. Switch from cold to warm and watch the tiny muscle pull the hair upright and relax. |
| Arms → Blood → Blood cells | Tap the red cell to follow oxygen. Follow the green germ into a white cell, then tap Platelet to close a leak. |
| Legs & feet → Foot | Point the ankle, press the arch, land on the heel pad and wiggle five toes. Open Knee → Kneecap to track a moving bone. |
| Tummy → Liver → Gallbladder | Follow bile to the small intestine. Select Bile to see a fat drop split. |
| Tummy → Small intestine | Tap Pancreas to trace digestive juice. Tap Villi to follow sugar into tiny blood vessels. |

## Regression checks

Run these in apps/web while Vite is serving the application. Set the URL environment variable to its actual address if different from http://localhost:5173/. Set CHROME_PATH to a local Chrome or Chromium executable if needed. Playwright uses software WebGL for repeatable checks.

- `npm run typecheck` and `npm run build` verify TypeScript and production bundling.
- `npm run test:explorer` checks all three voices, visible face cues, drag, direct model hits, all four back actions, light controls and tour navigation.
- `npm run test:experiments` exercises the hand, urinary system and breathing layers through their labels and action buttons.
- `node scripts/explorer-qa.mjs --shirt` checks both sleeves and forearms, the face, collar, chest, tummy, organ labels and Back navigation.
- `node scripts/explorer-qa.mjs --blood` and `node scripts/explorer-qa.mjs --stride` exercise blood cells, marrow, kneecap, foot details and their controls.
- `node scripts/explorer-qa.mjs --helpers` checks the digestive branches. `node scripts/tour-picker-qa.mjs` checks four screen sizes, including the More tours control and the gallbladder lesson.
- `node scripts/blink-qa.mjs` checks blink timing from 10 to 120 frames per second on Node 22.18 or later.
- `npm run test:feed` waits for the whole bean tour to advance on its own and checks its clips.
- `npm run test:tours` requires the development server. It walks every tour through the UI and opens any remaining stages directly. Set SHOTS to a directory to capture each layer. Review the frames for occlusion and misplaced labels. This test checks that the app requests audio. It cannot assess intelligibility.
- `node scripts/zoom-shots.mjs previews 390 844` uses the development server. Set PATHS to a semicolon-separated list of comma-separated paths such as `head;head,eye;tummy,water,bladder`.

## Adding a layer

Add a short line in src/zoom/lines.json and register its title, parent and tour in explorer.ts. Add its camera and model to ZoomView.tsx. Pair each 3D hit area with a Pin. Use the stage clock for motion so Pause works. Check touch-sized screens and all three voice choices.

Use Python with kokoro-onnx, soundfile and numpy. Put kokoro-v1.0.onnx and voices-v1.0.bin from the [Kokoro ONNX model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) in tools/kokoro-models. Run `python scripts/voice-zoom.py bladder` to regenerate all three voices for one stage, or omit IDs to render all clips. Only views showing Milo’s face need mouth cues. Kid is the default synthetic voice. The generator blends Kokoro voice styles, then adjusts pitch and timing before calculating mouth cues. Use `--kid` to render this voice alone. Classic peel uses its existing WAV recordings at a higher pitch for Kid. The browser plays the local files without a speech service.
