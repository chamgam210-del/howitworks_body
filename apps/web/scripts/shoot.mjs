// Usage: node scripts/shoot.mjs <outDir> [url] [mobile]
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const out = process.argv[2]
const url = process.argv[3] || 'http://localhost:4173/'
const mobile = process.argv[4] === 'mobile'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/local/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
})
const ctx = await browser.newContext({
  viewport: mobile ? { width: 390, height: 780 } : { width: 1280, height: 800 },
  deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile,
  hasTouch: mobile,
})
const page = await ctx.newPage()
const logs = []
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(m.type() + ': ' + m.text()) })
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message))
await page.goto(url)
await page.waitForTimeout(2500)
const S = (fn, arg) => page.evaluate(fn, arg)
const shot = async (name, wait = 7000) => { await page.waitForTimeout(wait); await page.screenshot({ path: `${out}/${name}.png` }) }
const set = (o) => S((o) => window.__store.setState(o), o)
const focus = (p, side = 1) => S(([p, side]) => { window.__store.getState().focusPart(p, side); window.__store.setState({ inside: true }) }, [p, side])

await shot('01-outside', 500)
await set({ peelTarget: 0.5, inside: true })
await shot('01b-half-peeled', 6000)
await set({ peelTarget: 1 })
await shot('02-inside-body', 6000)
await focus('heart'); await shot('03-heart', 7500)
await S(() => window.__store.getState().setSub('ventricles')); await shot('04-heart-ventricles', 2500)
await focus('lungs'); await shot('05-lungs', 7500)
await focus('eye'); await shot('06-eye', 7500)
await S(() => window.__store.getState().setSub('lens')); await shot('07-eye-lens', 2500)
await focus('arm'); await shot('08-arm', 7500)
await S(() => window.__store.getState().setSub('muscles')); await shot('09-arm-muscles', 2500)
await focus('brain'); await shot('10-brain', 7500)
await focus('tummy'); await shot('11-tummy', 7500)
await S(() => { window.__store.getState().focusPart('body'); window.__store.setState({ inside: false, excite: false }) }); await shot('12-back-outside', 7500)
fs.writeFileSync(`${out}/console.log`, logs.join('\n'))
console.log(logs.slice(0, 20).join('\n') || 'no console errors')
await browser.close()
