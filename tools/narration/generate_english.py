"""Pass 1 for English: Kokoro-82M (Apache-2.0), voice af_heart, into WORK/en/<id>.wav (same layout as generate.py).

Usage: python generate_english.py WORK_DIR
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

import narration_text as nt

import os

VOICE, SPEED = "af_heart", 0.95
# a retry of a clip that failed QA nudges the speed so the engine does not repeat the same slip
ATTEMPT = int(os.environ.get("NARRATION_ATTEMPT", "0"))
SPEED += 0.04 * ((ATTEMPT + 1) // 2) * (1 if ATTEMPT % 2 else -1)


def main():
    out = Path(sys.argv[1]) / "en"
    out.mkdir(parents=True, exist_ok=True)
    pipeline = KPipeline(lang_code="a")
    for key, text in nt.strings_for("en").items():
        cid = nt.clip_id(text)
        wav = out / f"{cid}.wav"
        if wav.exists():
            continue
        audio = np.concatenate([chunk[2].numpy() for chunk in pipeline(text, voice=VOICE, speed=SPEED)])
        sf.write(wav, audio, 24000)
        (out / f"{cid}.json").write_text(json.dumps(dict(lang="en", key=key, text=text, voice=VOICE, speed=SPEED), ensure_ascii=False))
        print(f"en {key} {len(audio) / 24000:.1f}s", flush=True)


if __name__ == "__main__":
    main()
