// Writes narration-sources.json from src/data.ts for gen-narration.py
import { writeFileSync } from 'node:fs'
import { PARTS } from '../src/data.ts'

const out = {}
for (const [id, info] of Object.entries(PARTS)) {
  out[id] = {
    title: info.title,
    text: info.text,
    subs: info.subs.map((s) => [s.id, s.title, s.text]),
  }
}
writeFileSync(new URL('./narration-sources.json', import.meta.url), JSON.stringify(out, null, 2))
console.log('narration-sources.json', Object.keys(out).length, 'parts')