# How it Works - Body

An Android app for kids (about 3 to 11) to explore the human body. Spin a 3D
child-sized body, tap a sparkle on any part, and watch a short, playful animation
that shows how that part works. Available in 12 languages, with read-aloud.

| Home | Heart | Language picker | Arabic (right-to-left) |
| --- | --- | --- | --- |
| ![Home](docs/screenshots/app/01-home-me.png) | ![Heart](docs/screenshots/app/07-heart-step1.png) | ![Grown-ups gate](docs/screenshots/kid/20-parent-gate.png) | ![Arabic heart](docs/screenshots/i18n/22-ar-heart.png) |

## How to run it (no coding needed)

Pick **one** of the two ways below.

### Option A: install it on your Android phone (easiest)

You need an Android phone (Android 10 or newer). You do not need a computer program or an account on any app store.

1. **Get the APK file.** An APK is the installable app. GitHub builds it for you automatically:
   1. Open the pull request or the repository on GitHub and click the **Actions** tab at the top.
   2. Click the newest run of **Build debug APK** (it has a green tick when it is done; the first build takes about 5 to 10 minutes).
   3. Scroll to the bottom of that page to **Artifacts** and click **how-it-works-body-debug-apk**. A zip file downloads (you need to be signed in to GitHub).
   4. Unzip it. Inside is **app-debug.apk**.
2. **Put it on your phone.** Either download the zip directly on the phone and open it with the Files app, or send `app-debug.apk` to the phone by cable, email, or a cloud drive such as Google Drive.
3. **Install it.** Tap `app-debug.apk` on the phone. Android will say it blocks "unknown apps": tap **Settings**, switch on **Allow from this source** for the app you are using (Files, Chrome, Drive...), then go back and tap **Install**. If Play Protect warns about an "unrecognized developer", tap **Install anyway**. This is normal for apps that do not come from the Play Store.
4. **Open "How it Works - Body"** from your app list and start tapping sparkles.

Tip: for read-aloud, the phone needs a text-to-speech voice for the language you picked (see "Read-aloud" below).

### Option B: run it on a computer with Android Studio (phone emulator)

1. **Install Android Studio** (free): <https://developer.android.com/studio>. Accept the default options in the installer.
2. **Download this project.** On the GitHub page of the repository click **Code**, then **Download ZIP**, and unzip it (or use `git clone` if you know how). Make sure you get the branch with the app (the pull request branch `cursor/how-it-works-body-app-1040`, or `main` once it is merged).
3. **Open the project.** In Android Studio choose **Open** and select the project folder (the one that contains `settings.gradle.kts`). Wait for the bar at the bottom to finish ("Gradle sync"). If Android Studio offers to install missing parts such as "Android SDK Platform 35", click **Install** and accept the licenses.
4. **Create a virtual phone.** Open **Tools > Device Manager**, click **Create Virtual Device**, pick **Pixel 7** (or any phone), click **Next**, choose a system image such as **API 34** (click **Download** next to it if needed), then **Finish**.
5. **Run the app.** At the top of the window pick your virtual phone in the device list and press the green **Run** triangle. The emulator starts (the first start takes a few minutes) and the app opens by itself.
6. **Using a real phone instead of the emulator:** on the phone open **Settings > About phone**, tap **Build number** seven times, then turn on **Developer options > USB debugging**. Plug the phone in with a cable, accept the prompt on the phone, choose it in the device list and press **Run**.

To try other languages in the emulator, tap the flag button at the top of the app. To see the right-to-left layout, pick **العربية**.

### For developers: command line

Requirements: JDK 17+ and the Android SDK (platform 35).

```bash
export ANDROID_HOME=$HOME/Android/Sdk      # or create local.properties with sdk.dir=...
./gradlew assembleDebug                    # app/build/outputs/apk/debug/app-debug.apk
adb install -r app/build/outputs/apk/debug/app-debug.apk
./gradlew lintDebug testDebugUnitTest      # lint, unit tests and screenshot tests
```

`minSdk` is 29 (Android 10), `targetSdk` and `compileSdk` are 35. A debug build also accepts
`adb shell am start -n com.howitworks.body/.MainActivity --es part HEART` to open a part directly.

## Features

- **Learn by watching.** Each of the 18 parts has a looping, cartoon-style **cutaway animation** with arrows, colour-coding and a magnifier where it helps: the eye (light, lens, upside-down picture on the retina, nerve to the brain, which flips it), the four-chamber heart with valves and blood (blue is low in oxygen, red is rich), lungs and the tiny air sacs swapping oxygen, the mouth, stomach and intestines (food, acid, nutrients into the blood), the brain and nerves, ear, nose, skin, skull, ribs, spine, arm and leg bones with joints, and the muscles that pull them. Text and voice only support the pictures. Contact sheets of every animation are in [`docs/screenshots/explain`](docs/screenshots/explain).
- **Easy to control.** Big buttons: previous step, pause/play, replay, next step, and a big home button. Step dots are tappable too.
- **Easy to find.** Pick a layer (**Me**, **Inside**, **Bones**, **Muscles**), then tap a big picture in the part strip, or tap a sparkle on the 3D body. Visible turn buttons rotate the body, and dragging and pinching still work.
- **Grown-ups only settings.** The gear opens a times-table question first; behind it are the language picker, read-aloud and sound switches and the voice installer. Research notes: [`docs/kids-ux-research.md`](docs/kids-ux-research.md).
- **Cartoon narrator voice.** Every caption, fact and cheer has a warm, friendly narrator clip in all 12 languages, pre-generated offline with free open models (Kokoro for English, Chatterbox Multilingual for the rest) and bundled as small Ogg Opus files, so the app still needs no network. The phone's own voice, with a different pitch and speed per body part, is only the fallback for a line without a clip. Small synthesised sound effects play too. See [`docs/narrator-voice.md`](docs/narrator-voice.md), [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and, for paid upgrades, [`docs/voice-options.md`](docs/voice-options.md).
- **12 languages**: English, Spanish, French, German, Portuguese, Italian, Arabic (right-to-left), Hindi, Mandarin Chinese (Simplified), Japanese, Korean and Russian. See below.
- **Read aloud** is on by default (speaker button): the narrator clips play in the app language.
- Skin-tone button (6 tones), portrait and landscape.
- No ads, no accounts, no network, no data collection.

## Languages

- The app follows the **phone's language** by default (unsupported languages fall back to English).
- Tap the **flag button** at the top to open a big-button **language picker** (each language is written in its own language, with a flag). **Phone language** switches back to following the device. The choice is remembered.
- On Android 13 or newer the languages also appear in the phone's per-app language settings.
- Every piece of text lives in standard Android string resources (`app/src/main/res/values-<language>/strings.xml`): UI labels, accessibility descriptions, the 18 part names, and 3 captions plus 1 fact for each part. Arabic switches the whole layout to right-to-left.
- Adding a language: copy `values/strings.xml` to `values-<code>/strings.xml`, translate it, add an entry to `AppLanguage` (`i18n/AppLanguage.kt`) and to `res/xml/locales_config.xml`. `TranslationsTest` fails if any string is missing, has different `%1$d` style placeholders, or is still English.

> **Translations should be reviewed by native speakers.** They were written to be simple and child-friendly, but they were not checked by native-speaker reviewers or by child-development or medical experts yet. Please review each language before publishing. Mandarin currently uses Simplified Chinese for all Chinese devices, and Japanese is written mostly in hiragana so young children can read it.

### Read-aloud

The bundled narrator clips play first (no voice to install). Everything below describes the fallback to the phone's own engine, used only for a line that has no clip:

- Uses Android `TextToSpeech` **in the selected language**, and **only on-device voices**: voices that need the internet are never chosen, and each request asks the engine not to use network synthesis. The app itself has no `INTERNET` permission.
- If the phone has **no offline voice for the language**, the app does not read with a wrong-language voice. The speaker button then asks a grown-up (through the gate) and a friendly dialog explains that a voice is needed and offers **Get the voice** (opens the phone's text-to-speech data install screen, or its text-to-speech settings) or **Not now**. Everything else keeps working without sound.
- If the phone has no text-to-speech engine at all, read-aloud says it is not available.
- To add a voice by hand: **Settings > System > Languages > Text-to-speech output** (the path varies by phone), then install the voice data for your language.

## Tests and screenshots

```bash
./gradlew testDebugUnitTest
```

Tests run on the JVM with Robolectric native graphics: engine tests, the main UI flows (tapping real body parts, the part strip, step controls, the parent gate, a check that every button is at least 48 dp), the language picker in every language including the right-to-left Arabic layout, read-aloud voice selection (offline only, missing voice dialog), and translation completeness. PNGs are written to `app/build/screenshots` (main flows), `app/build/screenshots/i18n` (languages) and `app/build/screenshots/gallery` (6 frames of every explanation) and `app/build/screenshots/kid` (gate and settings). A developer-only test, `SceneSheetTest`, renders a 12-frame contact sheet of any animation: `./gradlew testDebugUnitTest --tests '*SceneSheetTest' -PgalleryParts=EYES,HEART` writes `app/build/screenshots/sheets/`. Curated copies are in [`docs/screenshots`](docs/screenshots).

## Automatic builds (GitHub Actions)

`.github/workflows/build-apk.yml` runs on every pull request, every push to `main`, and on demand (**Actions > Build debug APK > Run workflow**). It builds the debug APK, uploads it as the **how-it-works-body-debug-apk** artifact, comments the download link on the pull request, and then runs lint and the tests (uploading the test screenshots as **test-screenshots-and-reports**). The APK is signed with the standard Android debug key, so it is for testing and sharing, not for the Play Store.

## How it is built

Kotlin, Jetpack Compose and Material 3. Everything is original and procedural.

- `engine/`: a small software 3D engine. Procedural meshes (lathe, ellipsoid, capsule, tube) form the body, organs, bones and muscles. Each frame applies rotation and perspective, per-vertex shading, a depth sort and a single `Canvas.drawVertices` call. Hit testing uses the same triangles that are drawn, plus sparkle markers that make small parts easy to hit.
- `content/PartCatalog.kt`: string resources, colours and animation for each part.
- `scenes/`: the 18 explanation animations (`SenseScenes`, `HeartLungScenes`, `DigestScenes`, `BoneScenes`, `MuscleScenes`) built from shared cartoon pieces in `SceneToolkit`, drawn on a 100 x 100 virtual canvas and driven by a looping clock split into three steps. They contain no text, so they work in every language.
- `i18n/AppLanguage.kt`: supported languages and the locale override used by the in-app picker.
- `speech/`: the narrator clip player (`NarrationClips`), the offline text-to-speech fallback with missing-voice handling (`Speaker`), per-part fallback voices (`VoiceProfiles`) and synthesised sound effects (`SoundFx`). `tools/narration/`: the scripts that generate the clips.
- `ui/`: home screen, 3D viewer, explanation screen with step controls, parent gate, settings, language picker, and code-drawn icons.

## Licensing and privacy

- **No third-party code, models, images or fonts ship in the app.** All geometry and animations are code-generated for this project. The narration clips are audio generated with Kokoro (Apache-2.0) and Chatterbox (MIT); see `THIRD_PARTY_NOTICES.md`. Emoji and flags on buttons come from the device's system font. Compose, Material 3 and AndroidX are Apache 2.0.
- No `INTERNET` permission, backups disabled. Only three preferences (skin tone, read-aloud, sounds, language) are stored locally. Speech uses the device's own engine.

## Known limitations and open decisions

- **Custom renderer instead of SceneView/Filament with a glTF model.** This avoids asset licensing and native dependencies, but a painter's-algorithm sort produces occasional jagged edges where clothes meet skin.
- Verified with Robolectric screenshots and unit tests; it has not been run on a real device or emulator (the build machine had no hardware virtualization), so read-aloud with a real engine is untested.
- Translations need native-speaker review (see above). Chinese is Simplified only; Traditional Chinese would need its own `values-zh-rTW` file.
- The 3D model is unchanged in this version; a separate upgrade is being researched.
- Anatomy is simplified for young children, not medically accurate.
