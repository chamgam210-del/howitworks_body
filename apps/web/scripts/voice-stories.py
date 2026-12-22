"""Render offline How it works stories. Run from apps/web after voice-zoom.py."""
import json
import sys
from pathlib import Path
import runpy

import numpy as np
import onnxruntime as rt
import soundfile as sf
from kokoro_onnx import Kokoro

base = runpy.run_path(str(Path(__file__).with_name('voice-zoom.py')))
root = base['ROOT']
models = base['MODELS']
out = base['OUT'] / 'stories'
source = root / 'src/zoom/stories.json'


def render():
    stories = json.loads(source.read_text(encoding='utf-8'))
    options = rt.SessionOptions()
    options.intra_op_num_threads = 3
    session = rt.InferenceSession(str(models / 'kokoro-v1.0.onnx'), options, providers=['CPUExecutionProvider'])
    voices = str(models / 'voices-v1.0.bin')
    model = Kokoro.from_session(session, voices)
    with np.load(voices) as styles:
        kid = styles['af_sky'] * 0.57 + styles['am_fenrir'] * 0.33 + styles['af_heart'] * 0.10
    for name, voice in {'kid': kid, 'kokoro': 'af_heart', 'warm': 'af_bella'}.items():
        dest = out / name
        dest.mkdir(parents=True, exist_ok=True)
        pitch = 1.28 if name == 'kid' else 1
        for story, chapters in stories.items():
            if sys.argv[1:] and story not in sys.argv[1:]:
                continue
            for stage, text in chapters.items():
                key = f'{story}-{stage}'
                audio, rate = model.create(text, voice=voice, speed=0.94 / pitch, lang='en-us')
                if pitch != 1:
                    audio = np.interp(np.arange(0, len(audio), pitch), np.arange(len(audio)), audio)
                sf.write(dest / f'{key}.mp3', audio, rate, bitrate_mode='AVERAGE', compression_level=0.55)
                if stage in base['VISIBLE_FACE']:
                    (dest / f'{key}.json').write_text(json.dumps(base['mouth_cues'](audio, rate)))
                print(name, key, round(len(audio)/rate, 2), flush=True)


if __name__ == '__main__':
    render()
