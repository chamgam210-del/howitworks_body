// Captures breath (inhale/exhale), heartbeat (systole/diastole) and blink frames
import { chromium } from 'playwright-core'
const out = process.argv[2]
const base = process.env.URL || 'http://localhost:4173/?fx=0&welcome=0'
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
await p.goto(base)
await p.waitForTimeout(2500)
await p.evaluate(() => window.__store.setState({ welcome: false, part: 'body', inside: false, peelTarget: 0 }))
await p.waitForTimeout(3500)
const st = (o) => p.evaluate((o) => window.__store.setState(o), o)
const frame = async (name, clip) => { await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${name}.png`, clip, timeout: 120000 }) }
const body = { x: 340, y: 20, width: 600, height: 740 }
await p.evaluate(() => {
  const l = window.__life
  window.__freeze = null
  setInterval(() => { if (window.__freeze) Object.assign(l, window.__freeze) }, 5)
})
const hold = (o) => p.evaluate((o) => (window.__freeze = o), o)
await hold({ breathT: 0.0, breath: 0, flow: 0, vent: 0, atria: 0, beat: 0, beatT: 0.6 })
await frame('breath-exhale-outside', body)
await hold({ breathT: 0.5, breath: 1, flow: 0, vent: 0, atria: 0, beat: 0, beatT: 0.6 })
await frame('breath-inhale-outside', body)
await hold({ breathT: 0.0, breath: 0, blinkT: -1, nextBlink: 99, beatT: 0.6 })
await frame('face-open', { x: 500, y: 30, width: 300, height: 260 })
await hold({ blinkT: 0.5, nextBlink: 99, breathT: 0, breath: 0, beatT: 0.6 })
await frame('face-blink', { x: 500, y: 30, width: 300, height: 260 })
await hold(null)
await st({ inside: true, peelTarget: 1 })
await p.waitForTimeout(5000)
await p.evaluate(() => window.__store.getState().focusPart('heart'))
await p.waitForTimeout(9000)
const heart = { x: 320, y: 80, width: 760, height: 620 }
await hold({ beatT: 0.72, vent: 0, atria: 0.1, breath: 0.2, breathT: 0.2 })
await frame('heart-relaxed', heart)
await hold({ beatT: 0.12, vent: 1, atria: 0.8, breath: 0.2, breathT: 0.2 })
await frame('heart-squeezed', heart)
await hold(null)
await p.evaluate(() => window.__store.getState().focusPart('lungs'))
await p.waitForTimeout(9000)
await hold({ breathT: 0.0, breath: 0, vent: 0 })
await frame('lungs-exhale', heart)
await hold({ breathT: 0.5, breath: 1, vent: 0 })
await frame('lungs-inhale', heart)
await b.close()
console.log('LIVING-DONE')