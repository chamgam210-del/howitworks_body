// Usage: node scripts/shoot-exterior.mjs <outDir> [url]
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const out = process.argv[2]
const url = process.argv[3] || 'http://localhost:4173/'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/local/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
})
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
const page = await ctx.newPage()
await page.goto(url)
await page.waitForTimeout(2500)
const shot = async (name, wait = 4000) => {
  await page.waitForTimeout(wait)
  await page.screenshot({ path: `${out}/${name}.png` })
}
await shot('01-outside-v31', 500)
await page.evaluate(() => window.__store.setState({ peelTarget: 0.35, inside: true }))
await shot('02-peeled-mid', 5000)
await page.evaluate(() => {
  window.__store.setState({ peelTarget: 0, inside: false, part: 'body', sub: null, excite: false })
})
await shot('03-feed-milo-actions', 1500)
await browser.close()
console.log('EXTERIOR-DONE', out)