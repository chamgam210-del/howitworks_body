"""Render the short, offline explorer clips and Milo's mouth cues.
Run from apps/web with the same local models as gen-narration.py.
Optional arguments are individual stage IDs to re-render.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / "tools/kokoro-models"
LINES = ROOT / "src/zoom/lines.json"
OUT = ROOT / "public/audio/zoom"
VOICES = {"kokoro": "af_heart", "warm": "af_bella"}
VISIBLE_FACE = {"hello", "head", "eye", "nose", "mouth", "chest"}


def mouth_cues(samples, rate):
    """20 Hz RMS envelope, with quiet consonants and silence resting at zero."""
    step = int(rate / 20)
    windows = np.pad(samples, (0, -len(samples) % step)).reshape(-1, step)
    rms = np.sqrt(np.mean(windows ** 2, axis=1))
    gain = max(0.02, np.percentile(rms, 92))
    return np.rint(100 * np.clip((rms - 0.007) / gain, 0, 1) ** 0.7).astype(int).tolist()


def main():
    lines = json.loads(LINES.read_text(encoding="utf-8"))
    ids = sys.argv[1:] or list(lines)
    model = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
    for name, voice in VOICES.items():
        dest = OUT / name
        dest.mkdir(parents=True, exist_ok=True)
        cues_file = dest / "mouth.json"
        cues = json.loads(cues_file.read_text()) if cues_file.exists() else {}
        for key in ids:
            samples, rate = model.create(lines[key], voice=voice, speed=1.02, lang="en-us")
            sf.write(dest / f"{key}.mp3", samples, rate, bitrate_mode="AVERAGE", compression_level=0.55)
            if key in VISIBLE_FACE:
                cues[key] = mouth_cues(samples, rate)
            print(name, key, round(len(samples) / rate, 2), flush=True)
        cues_file.write_text(json.dumps(cues, indent=None) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
