// Screenshots of each cutaway stage: node scripts/zoom-shots.mjs [outDir] [w] [h]
import { chromium } from 'playwright-core'

const out = process.argv[2] ?? '/tmp/zoom-shots'
const w = +(process.argv[3] ?? 1280)
const h = +(process.argv[4] ?? 800)
const url = process.env.URL ?? 'http://localhost:5173/'
const paths = (process.env.PATHS ?? 'chest;chest,heart').split(';').map((p) => p.split(','))

const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: w, height: h } })
page.on('pageerror', (e) => console.log('pageerror', e.stack))
await page.goto(url)
await page.waitForTimeout(2500)
await page.screenshot({ path: `${out}/body-${w}.png` })
for (const p of paths) {
  await page.evaluate((p) => {
    const z = window.__zoom.getState()
    z.open(p.filter((s) => s !== 'exploded'))
    if (p.includes('exploded')) window.__zoom.getState().toggleExploded()
  }, p)
  await page.waitForTimeout(2600)
  await page.screenshot({ path: `${out}/${p.join('-')}-${w}${process.env.SUFFIX ?? ''}.png` })
}
await browser.close()
