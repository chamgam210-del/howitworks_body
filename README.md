# How It Works: My Body

Milo is a 3D body explorer for kids. The web app lives on `cursor/exterior-v8-vision-ux-1901` in `apps/web`.

## Run locally

On Windows, open `How It Works Body.bat`. To develop with Vite, use a recent Node.js LTS version and run these commands from the repository root.

```sh
cd apps/web
npm ci
npm run dev -- --host 127.0.0.1 --port 5184 --strictPort
```

Open [the local explorer](http://127.0.0.1:5184/). The current version starts with a waving Milo, a **Turn around** button and **How it works** in the activity bar. The desktop launchers reuse the running development server for this checkout. If another app occupies port 5184, the launcher leaves it alone and prints the new address. Run `node scripts/launch.mjs --check` in `apps/web` to find the development server without opening a new tab.

## Explore

- Drag sideways to rotate Milo or press **Turn around**. Hover to see a part's name. Tap the painted part or its label.
- Tap the face to open the head. Try the eyes, eyebrows, nose, mouth, ear, hair or brain. In a close-up, tap another facial feature to switch to it.
- Tap the lower shirt to visit the stomach. The **Tummy** label opens the whole digestive system. Choose **Liver** and follow the green drops.
- Choose **Inside** to switch between **Organs**, **Skeleton**, **Blood flow**, **Muscles** and **Nerves**. Try the jaw, hip socket, pulse and one-way valve. **Blood on the move** follows one red blood cell with a gold ring. Vessel colors show relative oxygen levels. Blood remains red.
- Choose **Muscles** and tap **Biceps**. Bend and straighten the elbow, or tap the muscle again to see how fibers shorten. **How muscles pull** follows the message from a nerve into a muscle.
- Choose **Nerves** and tap **Hand** to see a touch travel to the brain and a signal return to the arm. **From touch to movement** takes a closer look at a nerve cell and the chemical messengers that cross a synapse.
- Tap **Find it** on any system map to hear three clues. Tap the model or a label to answer. **Hint** gives a spoken clue, **Show me** lights up the answer, and **Explore** returns to normal taps. Back or Escape also exits the activity.
- Choose **Head** and **Ear**. Ring the bell or play **Follow a sound**. In free exploration the cochlea has a high and low note experiment. The last hearing step includes a bell and drum listening game.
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
npm run test:bites
npm run test:hearing
npm run test:systems
npm run test:movement
npm run test:clues
npm run test:lessons
```

To check automatic playback, build first and run `npm run test:playback -- kid kokoro warm`. The check opens a temporary production preview and waits for each chapter to finish playing at normal speed. Allow about an hour for all three voices. Omit the voice arguments to run just Milo. The test uses a fresh browser profile.

The story check steps through every chapter, then opens the remaining free exploration views. The Feed, hearing and systems checks wait for actual playback to advance. Set `SHOTS` to an output directory for screenshots.

## Narration

`src/zoom/lines.json` contains the free exploration captions. `src/zoom/stories.json` contains the guided captions in the order defined in `src/zoom/explorer.ts`. The map questions, hints and answers live in `src/zoom/clues.json`. Run `python scripts/voice-clues.py` to render those lines for all voices. Keep the text and recorded audio together. The browser plays the checked-in files under `public/audio/zoom`.

To regenerate audio locally, install `kokoro-onnx`, `onnxruntime`, `numpy` and `soundfile` with MP3 support in a Python environment. Place `kokoro-v1.0.onnx` and `voices-v1.0.bin` under `apps/web/tools/kokoro-models`. From `apps/web`, run `python scripts/voice-zoom.py liver` for one free exploration line or `python scripts/voice-stories.py hear` for a story. Omitting the IDs renders the full set. Use `--kid` to render just Milo. Listen to the new clips and include any updated mouth cues with the audio. Run `python scripts/check-voice.py` to decode every explorer recording and check the 20 Hz mouth envelopes. This check only needs NumPy and SoundFile.

## Teaching references

The animated models simplify shape, scale and timing to make each motion visible. The lessons draw on [how we hear](https://www.nidcd.nih.gov/health/how-do-we-hear), [digestion](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works), [blood flow](https://www.nhlbi.nih.gov/health/heart/blood-flow) and [the skeletal system](https://my.clevelandclinic.org/health/body/21048-skeletal-system), [muscles and joints](https://www.nemours.org/kidshealth/parents/articles/bones-muscles-joints.html) and [the brain and nervous system](https://kidshealth.org/en/kids/brain.html).
