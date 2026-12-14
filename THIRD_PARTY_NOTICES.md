# Third-party notices

The app code is original. Everything below is about the **narration audio** in `app/src/main/assets/narration`, which was
generated offline with open models. None of these models, and no other third-party code, ships inside the app; only the
resulting audio clips do.

| Component | Used for | Licence | Link |
| --- | --- | --- | --- |
| Kokoro-82M, voice `af_heart` | English narration clips, and the reference voice used for the other languages | Apache-2.0 (weights and code). The model card states it was trained on permissive or non-copyrighted audio. | https://huggingface.co/hexgrad/Kokoro-82M |
| Chatterbox Multilingual (Resemble AI) | Narration clips for Spanish, French, German, Portuguese, Italian, Arabic, Hindi, Chinese, Japanese, Korean and Russian | MIT, Copyright (c) 2025 Resemble AI | https://huggingface.co/ResembleAI/chatterbox |
| Reference voice `tools/narration/reference-voice.flac` | The voice that Chatterbox imitates | It is itself an output of Kokoro `af_heart` (Apache-2.0), so it contains no real person's voice | |
| espeak-ng (GPL-3.0) | Used by Kokoro on the build machine to turn English text into sounds | GPL-3.0. It is a command-line tool run once on a developer machine to make the clips. It is not part of the app, not linked into it and not distributed with it. | https://github.com/espeak-ng/espeak-ng |
| Whisper (via faster-whisper, MIT) and ffmpeg with libopus | Checking and encoding the clips on the build machine | MIT / BSD-style, not shipped | |

Notes

* **Permissive licences, commercial use allowed.** Apache-2.0 and MIT both allow commercial use and redistribution of the
  generated audio. Keep this file and the licence texts of the two models with the source when you distribute it.
* **Chatterbox watermark.** Every Chatterbox output carries Resemble AI's inaudible "PerTh" watermark. It does not change how
  the clips sound and should be left in place.
* **No real person's voice was cloned.** The reference clip is synthetic.
* This is a summary of the licences as published by the model authors on the dates in `docs/narrator-voice.md`; it is not
  legal advice.
