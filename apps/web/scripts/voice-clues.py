"""Generate spoken questions, hints and answers for the body maps."""
import json
from milo_voice import OUT, ROOT, Renderer

if __name__ == '__main__':
    groups = json.loads((ROOT / 'src/zoom/clues.json').read_text(encoding='utf-8'))
    lines = {f"{system}-{item['target']}-{kind}": item[kind]
             for system, items in groups.items() for item in items
             for kind in ('ask', 'hint', 'answer')}
    renderer = Renderer()
    for voice in renderer.voices:
        renderer.render(voice, lines, out=OUT / 'clues')
