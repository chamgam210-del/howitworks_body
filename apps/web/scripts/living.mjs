// Captures breath (inhale/exhale), heartbeat (systole/diastole) and blink frames, cropped
import { chromium } from 'playwright-core'
const out = process.argv[2]
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
await p.goto('http://localhost:4173/'); await p.waitForTimeout(2500)
const L = (o) => p.evaluate((o) => Object.assign(window.__life, o), o)
const st = (o) => p.evaluate((o) => window.__store.setState(o), o)
const frame = async (name, clip) => { await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${name}.png`, clip }) }
const body = { x: 440, y: 40, width: 420, height: 560 }
// freeze life updates by hacking: set periods huge through excite not possible; instead poll set after each tick
await p.evaluate(() => { const l = window.__life; window.__freeze = null; setInterval(() => { if (window.__freeze) Object.assign(l, window.__freeze) }, 5) })
const hold = (o) => p.evaluate((o) => (window.__freeze = o), o)
await hold({ breathT: 0.0 }); await frame('breath-exhale-outside', body)
await hold({ breathT: 0.5 }); await frame('breath-inhale-outside', body)
await hold({ breathT: 0.0, blinkT: -1, nextBlink: 99 }); await frame('face-open', { x: 540, y: 60, width: 240, height: 200 })
await hold({ blinkT: 0.5, nextBlink: 99, breathT: 0 }); await frame('face-blink', { x: 540, y: 60, width: 240, height: 200 })
await hold(null); await st({ inside: true }); await p.waitForTimeout(5000)
await p.evaluate(() => window.__store.getState().focusPart('heart')); await p.waitForTimeout(9000)
const heart = { x: 380, y: 100, width: 720, height: 560 }
await hold({ beatT: 0.7 }); await frame('heart-relaxed', heart)
await hold({ beatT: 0.14 }); await frame('heart-squeezed', heart)
await hold(null)
await p.evaluate(() => window.__store.getState().focusPart('lungs')); await p.waitForTimeout(9000)
await hold({ breathT: 0.0 }); await frame('lungs-exhale', heart)
await hold({ breathT: 0.5 }); await frame('lungs-inhale', heart)
await b.close()
