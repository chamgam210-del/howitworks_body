// Shots + fps of every zoom screen: node scripts/gfx-shots.mjs <outDir> [prefix]
// PATHS env overrides the screen list ("head;head,ear"). FPS=0 skips the fps sample.
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const out = process.argv[2] ?? '/tmp/gfx'
const prefix = process.argv[3] ?? ''
const url = process.env.URL ?? 'http://localhost:5173/'
const all = 'body;head;head,ear;head,ear,canal;head,ear,eardrum;head,ear,ossicles;head,ear,cochlea;head,ear,nerve;head,eye;head,eye,sight;head,nose;head,nose,sniff;head,mouth;head,mouth,chew;head,mouth,chew,teeth;chest;chest,breathe;chest,breathe,ribs;chest,heart;tummy;arm'
const paths = (process.env.PATHS ?? all).split(';').map((p) => p.split(','))
fs.mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => console.log('pageerror', e.message))
await page.goto(url)
await page.waitForTimeout(3000)
const fps = () => page.evaluate(() => new Promise((res) => {
  let n = 0
  const t0 = performance.now()
  const tick = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(tick); else res(+(n / ((performance.now() - t0) / 1000)).toFixed(1)) }
  requestAnimationFrame(tick)
}))
const rows = []
for (const p of paths) {
  const name = p.join('-')
  await page.evaluate((p) => window.__zoom.getState().open(p[0] === 'body' ? [] : p), p)
  if (p[0] !== 'body') await page.waitForFunction(() => window.__zoom.getState().painted, null, { timeout: 60000 })
  await page.waitForTimeout(2800)
  if (process.env.DBG) console.log(await page.evaluate(() => { const z = document.querySelector('.zoom'); return z ? z.className + ' ' + getComputedStyle(z).opacity + ' ' + z.getAnimations().map((a) => a.animationName + ':' + a.playState + ':' + Math.round(a.currentTime)).join(',') : 'nozoom' }))
  await page.screenshot({ path: `${out}/${prefix}${name}.png` })
  const f = process.env.FPS === '0' ? '-' : await fps()
  rows.push(`${name}\t${f}`)
  console.log(name, f)
}
fs.writeFileSync(`${out}/${prefix}fps.tsv`, rows.join('\n') + '\n')
await browser.close()
