"""Pass 1: synthesise every narrated string with Chatterbox Multilingual (MIT) into WORK/<lang>/<id>.wav.

Usage: python generate.py WORK_DIR LANG [LANG...]      (resumable: existing files are skipped)
"""
import json
import sys
import time
import zlib
from pathlib import Path

import torch
import torchaudio

import narration_text as nt

REFERENCE = Path(__file__).with_name("reference-voice.flac")
CAPTION = dict(exaggeration=0.55, cfg_weight=0.5)
CHEER = dict(exaggeration=0.9, cfg_weight=0.3)


def main():
    work, langs = Path(sys.argv[1]), sys.argv[2:]
    torch.set_num_threads(int(__import__("os").environ.get("NARRATION_THREADS", "2")))
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS

    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    for lang in langs:
        out = work / lang
        out.mkdir(parents=True, exist_ok=True)
        for key, text in nt.strings_for(lang).items():
            cid = nt.clip_id(text)
            wav = out / f"{cid}.wav"
            if wav.exists():
                continue
            attempt = int(__import__("os").environ.get("NARRATION_ATTEMPT", "0"))
            seed = zlib.crc32(f"{lang}:{key}:{attempt}".encode()) & 0x7FFFFFFF
            torch.manual_seed(seed)
            start = time.time()
            settings = CHEER if key.startswith("cheer_") else CAPTION
            if attempt >= 3:
                # a line that keeps failing the check gets a calmer, steadier delivery
                settings = dict(exaggeration=settings["exaggeration"] - 0.15, cfg_weight=settings["cfg_weight"] - 0.2)
            audio = model.generate(text, language_id=lang, audio_prompt_path=str(REFERENCE), **settings)
            torchaudio.save(wav, audio, model.sr)
            (out / f"{cid}.json").write_text(json.dumps(dict(lang=lang, key=key, text=text, seed=seed, attempt=attempt), ensure_ascii=False))
            print(f"{lang} {key} {audio.shape[-1] / model.sr:.1f}s in {time.time() - start:.0f}s", flush=True)


if __name__ == "__main__":
    main()
