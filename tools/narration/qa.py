"""Pass 2: listen to every generated clip with a speech recogniser and score it against the text it should say.

Usage: python qa.py WORK_DIR LANG [LANG...]   -> writes WORK/<lang>/<id>.qa.json and prints clips that fail.
Clips that fail are deleted by `python qa.py --drop ...` so that generate.py (with NARRATION_ATTEMPT=n) redoes them.
"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np

CER_LIMIT = {"default": 0.20, "ja": 0.30, "zh": 0.30, "ar": 0.30, "hi": 0.30}


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    pad = np.zeros(8000, dtype=np.float32)  # recognisers drop words when speech starts at the very first sample
    return np.concatenate([pad, audio, pad])


def norm(text, lang):
    text = unicodedata.normalize("NFKC", text).lower()
    if lang == "ar":  # the recogniser adds vowel marks the app text does not have
        text = re.sub(r"[\u064b-\u065f\u0670]", "", text)
        text = re.sub("[أإآ]", "ا", text).replace("ى", "ي").replace("ة", "ه")
    if lang == "ja":
        import pykakasi
        text = "".join(item["hira"] for item in pykakasi.kakasi().convert(text))
    return re.sub(r"[\W_]+", "", text)


def edit_distance(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, row[0] = row[:], i
        for j, y in enumerate(b, 1):
            row[j] = min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (x != y))
    return row[-1]


def main():
    args = sys.argv[1:]
    drop = args[0] == "--drop"
    if drop:
        args = args[1:]
    work, langs = Path(args[0]), args[1:]
    model = None
    for lang in langs:
        limit = CER_LIMIT.get(lang, CER_LIMIT["default"])
        for meta_path in sorted((work / lang).glob("*.json")):
            if meta_path.name.endswith(".qa.json"):
                continue
            meta = json.loads(meta_path.read_text())
            wav = meta_path.with_suffix(".wav")
            qa_path = meta_path.with_suffix(".qa.json")
            if not wav.exists():
                continue
            if drop:
                qa = json.loads(qa_path.read_text()) if qa_path.exists() else None
                if qa and not qa["ok"]:
                    wav.unlink(); meta_path.unlink(); qa_path.unlink()
                    print("dropped", lang, meta["key"])
                continue
            if qa_path.exists():
                continue
            if model is None:
                from faster_whisper import WhisperModel
                model = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=int(__import__("os").environ.get("QA_THREADS", "2")))
            audio = load(wav)
            seconds = len(audio) / 16000 - 1.0
            segments, _ = model.transcribe(audio, language=lang, beam_size=3)
            heard = " ".join(s.text for s in segments).strip()
            want, got = norm(meta["text"], lang), norm(heard, lang)
            cer = edit_distance(want, got) / max(1, len(want))
            tail = np.abs(audio[-8000 - 1600:-8000]).max() if len(audio) > 9600 else 1.0
            # one-word exclamations are too short for a recogniser to judge, so only their length and ending are checked
            cheer = meta["key"].startswith("cheer_")
            ok = (cer <= limit or cheer) and 0.3 <= seconds <= (6 if cheer else 20) and (cheer or tail < 0.08)
            qa_path.write_text(json.dumps(dict(ok=bool(ok), cer=round(cer, 3), seconds=round(seconds, 2), heard=heard, tail=round(float(tail), 3)), ensure_ascii=False))
            print(f"{'ok  ' if ok else 'FAIL'} {lang} {meta['key']:16s} cer={cer:.2f} {seconds:4.1f}s | {heard}", flush=True)


if __name__ == "__main__":
    main()
