# Making the voice more cartoony: now and next

> **Update:** option B/D below was done with free open models. The app now bundles a pre-generated narrator in all 12 languages (Kokoro for English, Chatterbox Multilingual for the rest, both commercial-use licences). See [`narrator-voice.md`](narrator-voice.md). The paid options here remain the route to an even more characterful voice.

## What the app does now (on-device, free, no network)

The app still uses only the phone's own offline text-to-speech engine, because the app has no internet permission and no data leaves the device. On top of it:

* **A voice per body part.** Each part has its own pitch and speed (`speech/VoiceProfiles.kt`): the stomach is a slow, deep rumble (pitch 0.65), the nose is a squeaky sniffer (pitch 1.7), muscles are a gruff strongman (0.72), bones are a creaky skeleton (0.85), and so on. The profile is applied per sentence and never changes the phone's global settings.
* **Playful exclamations.** Every explanation starts with a short, translated cheer (six variants in every language), spoken first in a higher, faster voice, and then the caption. The caption script itself is written in short, excited sentences.
* **Sound effects made from scratch.** `speech/SoundFx.kt` synthesises a pop, boing, whoosh, tada and tick as raw sound in code (no audio files, so no licensing). They play when an explanation opens, when a step changes and on replay. The grown-up settings have a switch to turn them off.
* **Controls.** The child can tap the caption to hear it again, or switch read-aloud off with the speaker button.

Limit: the result still depends on the voices installed on the phone. Pitch and speed change the colour of a voice, but it will not sound like a real cartoon character, and quality differs a lot between phones and languages.

## Better options (not done yet)

Prices were checked on the vendors' pages on 12 Dec 2026 where marked; the others are rough estimates. The script is small: the 18 explanations have 78 short English strings of about 3,200 characters in total, so about 40 to 50 thousand characters across all 12 languages, or around 15 minutes of audio per language once the cheers and extra jokes are added.

| Option | How it works | Rough cost | Licensing and caveats |
| --- | --- | --- | --- |
| **A. Professional voice actors, recorded per language** | Hire a children's-character voice actor for each language, record every caption, and bundle the files (Ogg Opus, about 1 to 2 MB per language per part set) in the app. | Estimate: about 100 to 300 US dollars per finished minute, so roughly 1,500 to 4,500 dollars per language, and 20 to 50 thousand dollars for 12 languages, plus a native reviewer. | Best quality and a real character. Get a written buy-out licence (all media, worldwide, perpetual, including re-recording for updates). Each text change needs a new session. The cost is by far the highest. |
| **B. Neural TTS pre-generated at build time and bundled as audio** | Generate each sentence once with a cloud neural voice, review it, and ship the audio files. The app stays offline. | Verified: Google Cloud Chirp 3 HD costs 30 US dollars per million characters, with 1 million free characters a month, so the whole set in 12 languages costs well under 5 dollars. | Check that the voice terms allow redistributing the generated audio inside an app. Quality is good but not a cartoon character; style control is limited to speed, pitch and tone. [Pricing](https://cloud.google.com/text-to-speech/pricing). Azure and Amazon Polly are similar in price. |
| **C. Expressive character voices from an AI voice platform, pre-generated and bundled** | Use a platform with expressive or designed character voices (for example ElevenLabs) to create a "friendly cartoon professor" voice and generate all lines, then bundle the audio. | Verified: the Starter plan is 6 dollars a month (30,000 credits, with a commercial licence), Creator is 22 dollars a month (121,000 credits). With 1 credit per character, all languages fit in one or two months of Creator, so about 20 to 50 dollars in total. [Pricing](https://elevenlabs.io/pricing). | A paid plan is needed for commercial use, and the free plan is non-commercial only. Read the terms about children's content and about voices modelled on real people. Do not clone a real person's voice without a signed release. Keep the generation date and plan as a record of the licence. |
| **D. Open-source offline voices shipped in the app** | Bundle a small neural model (for example Piper voices) and speak on the device, with pitch and speed effects. | Free, but the app grows by about 20 to 80 MB per language, and adds native-code work. | Each voice has its own licence (many are MIT or CC-BY, some are non-commercial or share-alike), and the espeak-ng phonemiser used by some engines is GPL, which matters for a closed-source app. Review every voice's licence before shipping. Quality varies by language. |
| **E. Hybrid** | Pre-generated or recorded character audio (options A to C) for the cheers and captions in the main languages, and the phone's TTS as the fallback for the rest. | Depends on the mix. | Best way to start: record or generate the six cheers and 18 titles first, because they carry most of the personality, and keep the full captions on device TTS. |

## Recommendation

1. Short term: ship the current on-device version and collect feedback on whether the per-part voices are fun.
2. Next: option B or C for the cheers and captions in English (under 50 dollars), and have a native speaker listen to each added language. This can be done as a build step so the audio files live in `res/raw` and play with the same sound-effect player, falling back to device TTS if a file is missing.
3. If the product is going to be sold or promoted, budget for option A for the languages with the most users.

Child-safety note for every option: the recordings are bundled at build time, so the app still needs no network and collects nothing, which is the simplest way to stay within the Google Play Families policies.
