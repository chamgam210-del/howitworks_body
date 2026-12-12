# How it Works - Body

An Android app for kids (about 3 to 11) to explore the human body. Spin a 3D
child-sized body, tap a sparkle on any part, and watch a short, playful animation
that shows how that part works.

![Home](docs/screenshots/app/01-home-body.png)
![Heart](docs/screenshots/app/07-heart-step1.png)
![Eyes](docs/screenshots/app/12-eyes.png)

## Features

- **3D body you can touch**: drag to rotate, pinch to zoom and pan, tap to select.
- **Four views** (big buttons at the bottom): **Me** (the whole kid), **Inside**
  (organs), **Bones** (skeleton) and **Muscles**.
- **18 tappable parts**: brain, heart, lungs, stomach, intestines, eyes, ears, nose,
  mouth, skin, skull, ribs, spine, arm bones, leg bones, arm muscles, leg muscles and
  core muscles.
- **One short animation per part** in 3 captioned steps (tap the numbered dots to jump
  between steps), plus a "Did you know?" fact. Examples: the heart pumps, lungs inflate,
  food is chewed, swallowed and mixed in the stomach, signals race from the brain to a hand.
- **Read aloud** (speaker button): each caption is spoken using the device's
  text-to-speech engine (an offline voice is preferred).
- Minimal reading, big touch targets, bright colours, portrait and landscape.
- Skin-tone button (6 tones) and a reset-view button.
- No ads, no accounts, no network, no data collection.

## Build and run

Requirements: JDK 17+ and the Android SDK (platform 35, build-tools 34+).

```bash
# point Gradle at your SDK (or create local.properties with sdk.dir=...)
export ANDROID_HOME=$HOME/Android/Sdk

./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

`minSdk` is 29 (Android 10), `targetSdk` and `compileSdk` are 35.

Debug builds also accept an intent extra to open a part directly, for example:
`adb shell am start -n com.howitworks.body/.MainActivity --es part HEART`.

## Tests and screenshots

```bash
./gradlew testDebugUnitTest   # engine tests + UI flow tests (Robolectric)
./gradlew lintDebug
```

The UI tests run on the JVM with Robolectric native graphics and write PNGs to
`app/build/screenshots` (main flows) and `app/build/screenshots/gallery` (6 frames of
every explanation). Curated copies are in [`docs/screenshots`](docs/screenshots).

## How it is built

Kotlin, Jetpack Compose and Material 3. Everything is original and procedural.

- `engine/`: a small software 3D engine. Procedural meshes (lathe, ellipsoid, capsule,
  tube) form the body, organs, bones and muscles. Each frame applies rotation and
  perspective, per-vertex shading, a depth sort and a single `Canvas.drawVertices`
  call. Hit testing uses the same triangles that are drawn, plus sparkle markers that
  make small parts easy to hit.
- `content/PartCatalog.kt`: strings, colours and animation for each part.
- `scenes/`: the 18 explanation animations, drawn on a 100 x 100 virtual canvas and
  driven by a looping clock.
- `speech/Speaker.kt`: text-to-speech wrapper.
- `ui/`: home screen, 3D viewer with gestures, explanation screen.

## Licensing and privacy

- **No third-party models, images, fonts or audio.** All geometry and animations are
  code-generated for this project. Emoji on buttons come from the device's system font.
  Compose, Material 3 and AndroidX are Apache 2.0.
- No `INTERNET` permission, backups disabled, only a couple of preferences (skin tone,
  read-aloud) are stored locally. Speech uses the device's own engine.

## Known limitations and open decisions

- **Custom renderer instead of SceneView/Filament with a glTF model.** This avoids asset
  licensing and native dependencies, but a painter's-algorithm sort produces occasional
  jagged edges where clothes meet skin. Swapping in Filament and a licensed rigged model
  would give a higher-fidelity look at the cost of asset licensing and app size.
- Verified with Robolectric screenshots and unit tests; it has not been run on a real
  device or emulator (the build machine had no hardware virtualization).
- English only. Read-aloud needs a text-to-speech engine installed on the device.
- Anatomy is simplified for young children, not medically accurate.
