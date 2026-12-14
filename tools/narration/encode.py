"""Pass 3: trim, level and compress the clips that passed QA into the app's assets as mono Ogg Opus.

Usage: python encode.py WORK_DIR ASSETS_DIR LANG [LANG...]
"""
import json
import subprocess
import sys
from pathlib import Path

BITRATE = "20k"
FILTER = ",".join([
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05",
    "areverse", "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12", "areverse",
    "loudnorm=I=-17:TP=-1.5:LRA=9",
    "afade=t=in:d=0.01",
    "apad=pad_dur=0.12",
])


def main():
    work, assets, langs = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
    for lang in langs:
        out = assets / lang
        out.mkdir(parents=True, exist_ok=True)
        count = size = 0
        for qa_path in sorted((work / lang).glob("*.qa.json")):
            if not json.loads(qa_path.read_text())["ok"]:
                continue
            cid = qa_path.name.removesuffix(".qa.json")
            target = out / f"{cid}.ogg"
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(work / lang / f"{cid}.wav"), "-af", FILTER, "-ac", "1", "-ar", "24000",
                 "-c:a", "libopus", "-b:a", BITRATE, "-application", "voip", "-vbr", "on", "-map_metadata", "-1", str(target)],
                check=True,
            )
            count += 1
            size += target.stat().st_size
        print(f"{lang}: {count} clips, {size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
