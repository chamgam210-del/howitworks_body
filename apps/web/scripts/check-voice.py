"""Check every explorer clip and lip-sync envelope. No speech model needed."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/audio/zoom'
VISIBLE = {'hello', 'insideBody', 'head', 'eye', 'nose', 'mouth', 'chest'}


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def main():
    lines = read(ROOT / 'src/zoom/lines.json')
    stories = read(ROOT / 'src/zoom/stories.json')
    clips = [(None, key) for key in lines]
    clips += [(story, key) for story, steps in stories.items() for key in steps]
    groups = read(ROOT / 'src/zoom/clues.json')
    clues = [f"{system}-{item['target']}-{kind}" for system, items in groups.items()
             for item in items for kind in ('ask','hint','answer')]
    errors = []
    for voice in ('kid', 'kokoro', 'warm'):
        durations = []
        mouths = read(OUT / voice / 'mouth.json')
        checked = 0
        for story, key in clips + [('clues', name) for name in clues]:
            path = (OUT / 'stories' / voice / f'{story}-{key}.mp3' if story
                    else OUT / voice / f'{key}.mp3')
            if story == 'clues':
                path = OUT / 'clues' / voice / f'{key}.mp3'
            try:
                samples, rate = sf.read(path, dtype='float32')
                duration = len(samples) / rate
                durations.append(duration)
                if duration < 0.5 or not np.all(np.isfinite(samples)) or np.max(np.abs(samples)) < 0.03:
                    errors.append(f'{path.name} has incomplete or silent audio')
                if key in VISIBLE:
                    envelope = read(path.with_suffix('.json')) if story else mouths[key]
                    if abs(len(envelope)/20-duration) > 0.12 or not (0 <= min(envelope) < 35 < max(envelope) <= 100):
                        errors.append(f'{voice}/{path.name} lip sync is inconsistent with the audio')
                    checked += 1
            except (KeyError, ValueError, OSError, RuntimeError) as error:
                errors.append(f'{path} {error}')
        print(f'{voice} | {len(durations)} recordings | {checked} mouth cues | {sum(durations)/60:.1f} minutes')
    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'Passed {(len(clips)+len(clues))*3} recordings in {len(stories)} stories, free exploration and Find it.')


if __name__ == '__main__':
    main()
