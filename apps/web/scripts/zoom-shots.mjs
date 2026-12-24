// Screenshots of each cutaway stage: node scripts/zoom-shots.mjs [outDir] [w] [h]
import { launchBrowser, url } from './browser.mjs'

const out = process.argv[2] ?? '/tmp/zoom-shots'
const w = +(process.argv[3] ?? 1280)
const h = +(process.argv[4] ?? 800)
const paths = (process.env.PATHS ?? 'chest;chest,heart').split(';').map((p) => p.split(','))

const browser = await launchBrowser()
const page = await browser.newPage({ viewport: { width: w, height: h } })
page.once('pageerror', (error) => { throw error })
await page.goto(url)
await page.waitForFunction(() => window.__zoom && document.querySelector('canvas'))
await page.waitForTimeout(3000)
await page.screenshot({ path: `${out}/body-${w}.png` })
for (const p of paths) {
  await page.evaluate((p) => {
    const z = window.__zoom.getState()
    z.open(p)
  }, p)
  await page.waitForFunction(() => window.__zoom.getState().painted)
  await page.waitForTimeout(2300)
  await page.screenshot({ path: `${out}/${p.join('-')}-${w}${process.env.SUFFIX ?? ''}.png` })
}
await browser.close()
