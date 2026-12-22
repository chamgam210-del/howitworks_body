# How It Works: My Body

Milo is a 3D body explorer for kids. The web app lives on `cursor/exterior-v8-vision-ux-1901` in `apps/web`.

## Run locally

On Windows, open `How It Works Body.bat`. To develop with Vite, use a recent Node.js LTS version and run these commands from the repository root.

```sh
cd apps/web
npm ci
npm run dev -- --host 127.0.0.1 --port 5184 --strictPort
```

Open [the local explorer](http://127.0.0.1:5184/). The current version starts with a waving Milo, a **Turn around** button and **How it works** in the activity bar. If port 5184 is busy, check the existing server before starting another copy.

## Explore

- Drag sideways to rotate Milo or press **Turn around**. Hover to see a part's name. Tap the painted part or its label.
- Tap the face to open the head. Try the eyes, eyebrows, nose, mouth, ear, hair or brain. In a close-up, tap another facial feature to switch to it.
- Tap the lower shirt to visit the stomach. The **Tummy** label opens the whole digestive system. Choose **Liver** and follow the green drops.
- **How it works** plays a guided story. Use Previous, Next, Pause or Stop. **Feed** follows a snack all the way through digestion.
- Right-click, press Backspace or Escape, or choose Back to go up one layer. The home icon returns to the whole body.
- Settings include three synthetic voices, body labels, reduced motion and the classic peel view.

## Check a change

Run `npm run typecheck` and `npm run build` in `apps/web`. Browser checks use Chrome, Edge or Chromium. Set `CHROME_PATH` if the executable is in a nonstandard location. With the dev server above running, use PowerShell in `apps/web`.

```powershell
$env:URL = 'http://127.0.0.1:5184/'
npm run test:body
npm run test:explorer
node scripts/explorer-qa.mjs --features
node scripts/explorer-qa.mjs --shirt
node scripts/explorer-qa.mjs --helpers
node scripts/tour-picker-qa.mjs
npm run test:tours
npm run test:feed
```

The story check steps through every chapter, then opens the remaining free exploration views. The Feed check waits for actual playback to advance. Set `SHOTS` to an output directory for screenshots.

## Narration

`src/zoom/lines.json` contains the free exploration captions. `src/zoom/stories.json` contains the guided captions in the order defined in `src/zoom/explorer.ts`. Keep the text and recorded audio together. The browser plays the checked-in files under `public/audio/zoom`.

To regenerate audio locally, install `kokoro-onnx`, `onnxruntime`, `numpy` and `soundfile` with MP3 support in a Python environment. Place `kokoro-v1.0.onnx` and `voices-v1.0.bin` under `apps/web/tools/kokoro-models`. From `apps/web`, run `python scripts/voice-zoom.py liver` for one free exploration line or `python scripts/voice-stories.py hear` for a story. Omitting the IDs renders the full set. Listen to the new clips and include any updated mouth cues with the audio.
