#!/usr/bin/env python3
"""Generate pre-rendered narration clips (Kokoro). Run from apps/web: python3 scripts/gen-narration.py"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / "tools/kokoro-models/kokoro-v1.0.onnx"
VOICES_BIN = ROOT / "tools/kokoro-models/voices-v1.0.bin"
OUT = ROOT / "public/audio"

# Voice keys: Kokoro af_heart = "bright", af_bella = warm stand-in for Chatterbox warm
VOICE_PROFILES = {
    "kokoro": {"voice": "af_heart", "label": "Milo (bright)", "speed": 0.98},
    "warm": {"voice": "af_bella", "label": "Milo (warm)", "speed": 0.95},
}

SOURCES = ROOT / "scripts/narration-sources.json"


def load_parts() -> dict[str, dict]:
    data = json.loads(SOURCES.read_text(encoding="utf-8"))
    for part in data.values():
        part["subs"] = [tuple(row) for row in part.get("subs", [])]
    return data

WELCOME = "Hi, I'm Milo! My body is busy right now. Can you see my tummy going up and down? That is me breathing!"
SAMPLES = {
    "sample": "Tap a dot on my body and I will tell you what is happening inside!",
}


def clip_id(part: str, sub: str | None) -> str:
    return part if not sub else f"{part}__{sub}"


def spoken(part: str, sub: str | None, parts: dict[str, dict]) -> str:
    info = parts[part]
    if sub:
        sub_row = next(row for row in info["subs"] if row[0] == sub)
        title = f"{info['title']}: {sub_row[1]}"
        text = sub_row[2]
    else:
        title = info["title"]
        text = info["text"]
    return f"{title}. {text}"


def main() -> int:
    if not MODEL.is_file():
        print("Missing model; download to tools/kokoro-models/", file=sys.stderr)
        return 1
    from kokoro_onnx import Kokoro

    if not SOURCES.is_file():
        print("Run: npx vite-node scripts/sync-narration-json.mjs", file=sys.stderr)
        return 1
    parts = load_parts()
    kokoro = Kokoro(str(MODEL), str(VOICES_BIN))
    manifest: dict = {"version": 1, "voices": {}, "clips": {}}

    for profile_id, cfg in VOICE_PROFILES.items():
        dest = OUT / profile_id
        dest.mkdir(parents=True, exist_ok=True)
        manifest["voices"][profile_id] = {"label": cfg["label"], "kokoroVoice": cfg["voice"]}
        clips: dict[str, str] = {}

        for key, text in [("welcome", WELCOME), ("sample", SAMPLES["sample"])]:
            path = dest / f"{key}.wav"
            audio, sr = kokoro.create(text, voice=cfg["voice"], speed=cfg["speed"], lang="en-us")
            sf.write(path, audio, sr)
            clips[key] = f"{profile_id}/{key}.wav"

        for part, info in parts.items():
            cid = clip_id(part, None)
            path = dest / f"{cid}.wav"
            audio, sr = kokoro.create(spoken(part, None, parts), voice=cfg["voice"], speed=cfg["speed"], lang="en-us")
            sf.write(path, audio, sr)
            clips[cid] = f"{profile_id}/{cid}.wav"
            for sid, _title, _text in info["subs"]:
                cid = clip_id(part, sid)
                path = dest / f"{cid}.wav"
                audio, sr = kokoro.create(spoken(part, sid, parts), voice=cfg["voice"], speed=cfg["speed"], lang="en-us")
                sf.write(path, audio, sr)
                clips[cid] = f"{profile_id}/{cid}.wav"

        manifest["clips"][profile_id] = clips
        print(f"Wrote {len(clips)} clips -> {dest}")

    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("manifest.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())