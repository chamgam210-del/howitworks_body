// Usage: node scripts/controls.mjs <outDir> [mobile]
// Corner cases: Jump, Look inside / Cover up / Whole body, Back, speaker, sounds.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
const [out, mobile] = process.argv.slice(2)
const m = mobile === 'mobile'
if (!out) throw new Error('outDir required')
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const ctx = await b.newContext({ viewport: m ? { width: 390, height: 780 } : { width: 1280, height: 800 }, deviceScaleFactor: m ? 2 : 1, isMobile: m, hasTouch: m })
const p = await ctx.newPage()
const problems = []
const base = process.env.URL || 'http://localhost:4173/?fx=0&welcome=1'
const shot = async (name) => p.screenshot({ path: `${out}/${name}.png`, timeout: 120000 })
const fail = (msg) => problems.push(msg)
const wait = (ms) => p.waitForTimeout(ms)
const tap = (sel) => p.locator(sel).first().click({ force: true, timeout: 8000 })
const st = () => p.evaluate(() => {
  const s = window.__store.getState()
  return { part: s.part, inside: s.inside, excite: s.excite, sound: s.sound, reading: s.reading }
})

await p.goto(base)
await wait(2000)
await tap('.welcome .go')
await wait(1000)

await tap('.btn.jump')
await wait(1200)
let s = await st()
if (!s.excite) fail('jump did not set excite')
await shot('01-jump-on')
await tap('.btn.inside')
await wait(3000)
s = await st()
if (!s.inside) fail('look inside from jump outside')
await shot('02-inside-from-jump')
await tap('.btn.jump')
await wait(800)
if ((await st()).excite) fail('rest did not clear excite on inside')
await shot('03-rest-inside')

await tap('.chips.picker .chip')
await wait(2500)
if (await p.locator('.speak').count()) {
  await tap('.speak')
  await wait(800)
  if (!(await p.locator('.speak.on').count())) fail('speaker not active after tap')
  await shot('04-speaker-on')
  await tap('.speak')
  await wait(400)
  if (await p.locator('.speak.on').count()) fail('speaker still on after stop')
} else {
  fail('skip: speechSynthesis unavailable in headless chrome')
  await shot('04-no-speaker-api')
}

await tap('.btn.snd')
await wait(400)
if (!(await p.locator('.btn.snd.on').count())) fail('sounds not toggled on')
await shot('05-sounds-on')

await p.locator('.card .chips:not(.picker) .chip').first().click({ force: true, timeout: 8000 })
await wait(1200)
if (!(await st()).sub) fail('sub not selected before back test')
await p.getByRole('button', { name: 'Back' }).click({ force: true })
await wait(600)
if ((await st()).part !== 'heart' || (await st()).sub) fail('first back should clear sub only')
await p.getByRole('button', { name: 'Back' }).click({ force: true })
await wait(800)
if ((await st()).part !== 'body') fail('back did not return to body')
await shot('06-back-to-body')

await tap('.btn.inside')
await wait(2000)
if ((await st()).inside) fail('whole body / cover up did not peel closed')
await shot('07-covered-outside')

console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'NO PROBLEMS')
await b.close()