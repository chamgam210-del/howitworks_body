# Narration clips

The cartoon narrator is **pre-generated on a computer** and shipped as small Ogg Opus files in
`app/src/main/assets/narration/<language>/<id>.ogg`. The app has no network permission and nothing here runs on the phone.
The phone's own text-to-speech is only the fallback for a line that has no clip.

| Languages | Engine | Voice | Licence |
| --- | --- | --- | --- |
| English | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | `af_heart`, speed 0.95 | Apache-2.0 |
| es fr de pt it ar hi zh ja ko ru | [Chatterbox Multilingual](https://huggingface.co/ResembleAI/chatterbox) | cloned from `reference-voice.flac` (a Kokoro `af_heart` sample), `exaggeration` 0.55, `cfg_weight` 0.5 (cheers 0.9 / 0.3) | MIT |

See `docs/narrator-voice.md` and `THIRD_PARTY_NOTICES.md` for the comparison and the licence details.

A clip is named after `clip_id(text)`: the first 10 hex digits of the SHA-1 of the exact string the app shows. If a caption is
edited, its clip stops matching and that line falls back to the phone voice until the clips are regenerated.

## Regenerating

Roughly 6 to 8 hours on 4 CPU cores for all 12 languages including the retry rounds (Chatterbox is the slow part and about one clip in four needs a retry; English takes a few minutes).

```bash
sudo apt install espeak-ng ffmpeg
python3 -m venv ~/venv-kokoro && ~/venv-kokoro/bin/pip install -r requirements-kokoro.txt -r requirements-qa.txt
python3 -m venv ~/venv-chatterbox && ~/venv-chatterbox/bin/pip install -r requirements-chatterbox.txt

WORK=/tmp/narration
~/venv-kokoro/bin/python generate_english.py $WORK
~/venv-chatterbox/bin/python generate.py $WORK es fr de pt it ar hi zh ja ko ru   # resumable
~/venv-kokoro/bin/python qa.py $WORK en es fr de pt it ar hi zh ja ko ru            # speech-recogniser check
~/venv-kokoro/bin/python qa.py --drop $WORK en es fr de pt it ar hi zh ja ko ru     # delete failed clips ...
NARRATION_ATTEMPT=1 ~/venv-chatterbox/bin/python generate.py $WORK es fr ...        # ... and redo them with a new seed
~/venv-kokoro/bin/python encode.py $WORK ../../app/src/main/assets/narration en es fr de pt it ar hi zh ja ko ru
```

Repeat the qa / drop / regenerate step until nothing fails. `qa.py` writes `<id>.qa.json` next to each clip with the
character error rate between the text and what the recogniser heard. Always listen to a few clips of any new language too.
