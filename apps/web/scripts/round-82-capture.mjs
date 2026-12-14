import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const outDir =
  process.env.OUT ||
  '/cursor/stores/bc-cbf54027-3a03-4dc4-8c68-bb715394f140/media/web-living-body/round-82/parts'
await mkdir(outDir, { recursive: true })

const base = process.env.URL || 'http://127.0.0.1:4173/?fx=0&welcome=0'
const b = await chromium.launch({
  executablePath: '/usr/local/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
})
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
await p.goto(base)
await p.waitForTimeout(2000)
await p.evaluate(() => window.__store.setState({ welcome: false, inside: true, peelTarget: 1 }))
const hold = (o) => p.evaluate((o) => (window.__freeze = o), o)
const go = async (part, sub, opts = {}) => {
  await hold(null)
  await p.evaluate(([part, sub]) => {
    window.__store.getState().focusPart(part)
    window.__store.setState({ inside: true, sub: sub || null, excite: false, sound: false })
  }, [part, sub])
  if (opts.excite) await p.evaluate(() => window.__store.setState({ excite: true }))
  if (opts.sound) await p.evaluate(() => window.__store.setState({ sound: true }))
  if (opts.freeze) await hold(opts.freeze)
  await p.waitForTimeout(+(opts.wait || 4000))
}
const shot = async (name) => {
  await p.screenshot({ path: `${outDir}/${name}.png`, timeout: 120000 })
  console.log('OK', name)
}

await go('heart', 'circulation', { freeze: { breathT: 0.5, breath: 0.58, beatT: 0.02, atria: 0.48, vent: 0.1 }, wait: 3500 })
await shot('01-circulation-return-surge')
await go('heart', 'atria', { freeze: { breathT: 0.5, breath: 0.58, beatT: 0.02, atria: 0.48, vent: 0.1 }, wait: 3500 })
await shot('02-atria-return-surge')
await go('heart', 'pacemaker', { freeze: { beatT: 0.16, vent: 0.5, atria: 0.35, breath: 0.3 }, wait: 3500 })
await shot('03-pacemaker-lub-dub')
await go('ears', 'drum', { freeze: { beatT: 0.16, vent: 0.5, atria: 0.35, breath: 0.3 }, sound: true, wait: 3500 })
await shot('04-drum-lub-dub')
await go('kidneys', 'nephron', { freeze: { bladderT: 0.4, bladder: 0.75, breath: 0.3, vent: 0.5 }, wait: 3500 })
await shot('05-nephron-tubule-drain')
await go('kidneys', 'out', { freeze: { bladderT: 0.4, bladder: 0.75, breath: 0.3, vent: 0.5 }, wait: 3500 })
await shot('06-out-tubule-drain')
await go('mouth', 'chew', { freeze: { chewT: 0.45, chew: 0.42, breath: 0.3 }, wait: 3500 })
await shot('07-chew-bubble-foam')
await go('mouth', 'teeth', { freeze: { chewT: 0.45, chew: 0.42, breath: 0.3 }, wait: 3500 })
await shot('08-teeth-bubble-foam')
await go('brain', 'memory', { excite: true, freeze: { breathT: 0.3, breath: 0.4, beatT: 0.6, excite: 1 }, wait: 3500 })
await shot('09-memory-recall-split')
await go('brain', 'hemispheres', { excite: true, freeze: { breathT: 0.3, breath: 0.4, beatT: 0.6, excite: 1 }, wait: 3500 })
await shot('10-hemispheres-recall-split')
await go('eye', 'pupil', { freeze: { blinkT: 0.5, blink: 0.5, beatT: 0.16, vent: 0.45, breath: 0.3 }, wait: 3500 })
await shot('11-pupil-stem-dub')
await go('nerves', 'reflex', { freeze: { blinkT: 0.5, blink: 0.5, beatT: 0.16, vent: 0.45, breath: 0.3 }, wait: 3500 })
await shot('12-reflex-stem-dub')

await hold(null)
await b.close()
console.log('ROUND-82-DONE', outDir)