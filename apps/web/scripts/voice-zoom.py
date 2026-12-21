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
VOICES = {"kokoro": "af_heart", "warm": "af_bella", "kid": None}
VISIBLE_FACE = {"hello", "insideBody", "head", "eye", "nose", "mouth", "chest"}


def mouth_cues(samples, rate):
    """20 Hz RMS envelope, with quiet consonants and silence resting at zero."""
    step = int(rate / 20)
    windows = np.pad(samples, (0, -len(samples) % step)).reshape(-1, step)
    rms = np.sqrt(np.mean(windows ** 2, axis=1))
    gain = max(0.02, np.percentile(rms, 92))
    return np.rint(100 * np.clip((rms - 0.007) / gain, 0, 1) ** 0.7).astype(int).tolist()


def main():
    lines = json.loads(LINES.read_text(encoding="utf-8"))
    only_kid = "--kid" in sys.argv
    ids = [key for key in sys.argv[1:] if key != "--kid"] or list(lines)
    model = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
    for name, voice in VOICES.items():
        if only_kid and name != "kid":
            continue
        # A synthetic character blend. Slow the source before transposing
        # to raise pitch and formants without rushing the explanation.
        pitch = 1.0
        if name == "kid":
            with np.load(MODELS / "voices-v1.0.bin") as styles:
                voice = styles["af_sky"] * 0.57 + styles["am_fenrir"] * 0.33 + styles["af_heart"] * 0.10
            pitch = 1.28
        dest = OUT / name
        dest.mkdir(parents=True, exist_ok=True)
        cues_file = dest / "mouth.json"
        cues = json.loads(cues_file.read_text()) if cues_file.exists() else {}
        for key in ids:
            samples, rate = model.create(lines[key], voice=voice, speed=1.02 / pitch, lang="en-us")
            if pitch != 1:
                samples = np.interp(np.arange(0, len(samples), pitch), np.arange(len(samples)), samples)
            sf.write(dest / f"{key}.mp3", samples, rate, bitrate_mode="AVERAGE", compression_level=0.55)
            if key in VISIBLE_FACE:
                cues[key] = mouth_cues(samples, rate)
            print(name, key, round(len(samples) / rate, 2), flush=True)
        cues_file.write_text(json.dumps(cues, indent=None) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
