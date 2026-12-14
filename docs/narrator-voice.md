# Cartoon narrator voice (free, offline, bundled)

The phone's built-in text-to-speech still sounded robotic, so the app now ships a **pre-generated narrator** for every
caption, "Did you know?" fact and cheer, in all 12 languages. The clips are made once on a computer with open models, are
compressed to Ogg Opus, and are played from the app's assets. The app still has no internet permission. The phone's own voice
is used only for a line that has no clip.

## What was compared

All candidates read the same line (the heart intro) and were scored by a speech recogniser (does it say the right words?), a
naturalness predictor (UTMOS) and a pitch-movement measurement. The user then listened to the samples. These measurements
are a rough guide; the listening decision is the one that counted.

| Candidate | Licence | Languages | Speed on 4 CPU cores | Result |
| --- | --- | --- | --- | --- |
| **Kokoro-82M**, `af_heart` | Apache-2.0 | 8, but only English was clean (see below) | about 10x faster than real time | **Chosen for English.** Warm, clean, and quick to regenerate. |
| **Chatterbox Multilingual**, warm settings | MIT | 23, including all 12 of ours | about 6x slower than real time | **Chosen for the other 11 languages.** 0 to 15 percent character errors when the recogniser listened back. |
| Chatterbox, playful settings | MIT | same | same | Not chosen (the user preferred the warm take). |
| MOSS-TTS-Nano (voice cloning) | Apache-2.0 | 20 | about real time | Good English; German, Russian, Korean and Arabic had word errors in the round trip. Runner-up. |
| Parler-TTS mini v1 | Apache-2.0 | English | slow | Dropped words in the sample; English only. |
| Piper voices | per voice (many CC0 or CC-BY, some non-commercial) | many | fast | Not tried: voices sound closer to the phone's voice, and every voice needs its own licence check. |
| Coqui XTTS | Coqui Public Model Licence (non-commercial) | 16 | slow | **Excluded**: not allowed for commercial use. |
| MeloTTS | MIT | 6 | fast | Not needed once Chatterbox covered everything. |

Kokoro's non-English voices were weak in our round-trip test (most Spanish, French, Italian, Portuguese and Hindi lines were
cut or garbled by the recogniser), and Japanese needed a compiler toolchain we could not build, so Kokoro is used for English
only. Samples: `/cursor/stores/bc-cbf54027-3a03-4dc4-8c68-bb715394f140/media/voice-samples/`.

## Language coverage

929 of the 936 narrated lines (78 per language: 18 parts x 3 captions, 18 facts and 6 cheers) have a clip. Every clip was
played back through a speech recogniser and compared with its text; clips that were cut off or misheard were regenerated
with new random seeds (and a calmer setting for stubborn lines) up to 14 times.

| Language | Engine | Lines with a clip | Average word error heard back |
| --- | --- | --- | --- |
| English | Kokoro `af_heart` | 78 / 78 | 3.5% |
| Spanish | Chatterbox Multilingual | 78 / 78 | 2.9% |
| Italian | Chatterbox Multilingual | 78 / 78 | 2.7% |
| Portuguese | Chatterbox Multilingual | 77 / 78 | 0.6% |
| French | Chatterbox Multilingual | 76 / 78 | 5.9% |
| German | Chatterbox Multilingual | 77 / 78 | 4.1% |
| Russian | Chatterbox Multilingual | 77 / 78 | 1.9% |
| Korean | Chatterbox Multilingual | 78 / 78 | 4.8% |
| Arabic | Chatterbox Multilingual | 78 / 78 | 7.3% |
| Japanese | Chatterbox Multilingual | 78 / 78 | 6.7% |
| Chinese (Mandarin) | Chatterbox Multilingual | 76 / 78 | 9.1% |
| Hindi | Chatterbox Multilingual | 78 / 78 | 12.3% |

The error figures are character differences between the text and what Whisper heard. For Hindi, Chinese, Japanese and
Arabic part of that is the recogniser's own spelling choices (for example Traditional instead of Simplified characters), so
treat them as an upper bound, not as a pronunciation score. **No native speaker has listened to these clips yet**; please have
each language reviewed before release, like the translations.

**All 12 languages have a narrator.** The phone's text-to-speech fallback reads only:

* the 7 lines that never passed the check: `de/stomach_3`, `fr/mouth_1`, `fr/ribs_3`, `pt/skull_2`, `ru/heart_fact`,
  `zh/arm_bones_fact`, `zh/eyes_1` (their clips would be mispronounced or cut off);
* any caption edited after the clips were made, because its text no longer matches a clip;
* a clip that fails to play.

Because a language with clips never needs a phone voice, the "missing voice" prompt no longer appears for these languages.
Japanese captions are written in hiragana so young children can read them; the narrator reads them as written.

## How it works in the app

* `speech/NarrationClips.kt` finds the clip by the SHA-1 of the exact string on screen, so no screen code needed to change.
* `speech/Speaker.kt` plays the cheer clip and then the caption clip (`ClipPlayer`, Android `MediaPlayer`); if the caption has
  no clip it reads the line with the phone's voice exactly as before, including the per-part pitch profiles.
* A test (`NarrationTest`) checks that clip ids match the generator and that every language has nearly all of its clips.

## Size

Ogg Opus, mono, 20 kbit/s: about 0.45 MB per language and about 7.7 MB for all 12 languages. The debug APK grew from 23.6 MB to 31.0 MB (+7.4 MB).

## Regenerating or changing the voice

`tools/narration/README.md` has the full recipe (about 6 to 8 hours on 4 CPU cores, mostly Chatterbox plus retries). After you edit any caption, fact or cheer,
rerun it for the changed language; until then that one line falls back to the phone voice.

## Licences

Kokoro: Apache-2.0. Chatterbox Multilingual: MIT. Both allow commercial use and redistribution of generated audio. Details,
the espeak-ng note (a build-machine tool, not shipped) and the Chatterbox watermark are in `THIRD_PARTY_NOTICES.md`.
