// Usage: node scripts/qa.mjs <outDir> [mobile]
// Walks every part, sub-system and control with real clicks; logs page errors and failed expectations.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
const [out, mobile] = process.argv.slice(2)
const m = mobile === 'mobile'
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const ctx = await b.newContext({ viewport: m ? { width: 390, height: 780 } : { width: 1280, height: 800 }, deviceScaleFactor: m ? 2 : 1, isMobile: m, hasTouch: m })
const p = await ctx.newPage()
const problems = []
p.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
p.on('console', (c) => { if (c.type() === 'error') problems.push('console: ' + c.text()) })
const base = process.env.URL || 'http://localhost:4173/?fx=0&welcome=1'
let n = 0
const shot = async (name) => p.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.png`, timeout: 120000 })
const expect = async (label, fn) => { try { if (!(await fn())) problems.push('expect failed: ' + label) } catch (e) { problems.push('expect threw: ' + label + ' ' + e.message) } }
const click = async (sel, label) => { try { await p.locator(sel).first().click({ timeout: 4000, force: true }) } catch (e) { problems.push('click failed: ' + (label || sel)) } }
const wait = (ms) => p.waitForTimeout(ms)
const part = () => p.evaluate(() => window.__store.getState().part)

await p.goto(base)
await wait(2500)
await p.evaluate(() => { delete window.__endingShown })
await shot('welcome')
await expect('welcome overlay visible', () => p.locator('.welcome').isVisible())
await click('.welcome .go', 'start')
await wait(1200)
await expect('welcome gone', async () => !(await p.locator('.welcome').count()))
await expect('onboarding on body', async () => {
  if (await p.locator('.hint').isVisible().catch(() => false)) return true
  const card = await p.locator('.card.bodycard p').innerText().catch(() => '')
  return /look inside|glowing dots/i.test(card)
})
await shot('body-hint')

await click('.btn.inside', 'look inside')
await wait(3500)
await shot('inside')
await click('.btn.inside', 'cover up')
await wait(2500)
await click('.btn.jump', 'jump on')
await wait(1500)
await expect('jump hint', async () => /faster|race/i.test(await p.locator('.hint').innerText()))
await shot('jump-outside')
await click('.btn.jump', 'jump off')

let seenEnding = false
const partIds = { Heart: 'heart', Blood: 'blood', Lungs: 'lungs', Brain: 'brain', Nerves: 'nerves', Eyes: 'eye', Ears: 'ears', Mouth: 'mouth', Arm: 'arm', Muscles: 'muscles', Bones: 'bones', Tummy: 'tummy', Kidneys: 'kidneys', Hormones: 'hormones', Skin: 'skin' }
const parts = ['Heart', 'Blood', 'Lungs', 'Brain', 'Nerves', 'Eyes', 'Ears', 'Mouth', 'Arm', 'Muscles', 'Bones', 'Tummy', 'Kidneys', 'Hormones', 'Skin']
for (const name of parts) {
  await p.evaluate((id) => window.__store.getState().focusPart(id), partIds[name])
  await wait(3000)
  await expect('part focused ' + name, async () => (await part()) === partIds[name])
  await shot('part-' + name.toLowerCase())
  const chips = p.locator('.card .chips:not(.picker) .chip')
  const cnt = await chips.count()
  for (let i = 0; i < cnt; i++) {
    await chips.nth(i).click().catch(() => problems.push(`sub chip ${name}#${i}`))
    await wait(1200)
    if (i === 0) await shot(`sub-${name.toLowerCase()}-0`)
  }
  if (cnt) await shot(`sub-${name.toLowerCase()}-last`)
  await click('.btn.jump', 'jump in ' + name)
  await wait(800)
  await click('.btn.jump', 'rest in ' + name)
  await click('.speak', 'speaker ' + name).catch(() => {})
  await click('.back', 'back from ' + name)
  await wait(1200)
  await expect('back to body from ' + name, async () => (await part()) === 'body')
  if (await p.locator('.overlay-card:has-text("Great exploring")').count()) {
    if (!seenEnding) { await shot('ending-auto'); seenEnding = true }
    await click('.overlay .btn:has-text("Keep playing")', 'keep playing')
    await wait(500)
  }
}

await expect('ending auto-shown after 3+ parts', async () => seenEnding)
await click('.btn:has-text("I\'m done")', 'im done')
await wait(800)
await shot('ending')
await click('.overlay .go', 'all done')
await wait(1500)
await shot('after-rest')

// Next chain needs at least one unvisited part (full tour leaves all visited).
await p.evaluate(() => window.__store.setState({ visited: ['heart'], part: 'body', sub: null, inside: false, ending: false }))
await click('.chips.picker .chip:has-text("Heart")', 'picker heart for next')
await wait(2000)
await expect('next visible on heart', () => p.locator('.btn.next').isVisible())
await click('.btn.next', 'next to lungs')
await wait(2500)
await expect('advanced to lungs', async () => (await part()) === 'lungs')
await shot('next-chain')
for (let i = 0; i < 12; i++) await p.locator('.chip, .btn.next, .crumb').nth(i % 4).click({ timeout: 800, force: true }).catch(() => {})
await shot('rapid-taps')
await p.mouse.move(m ? 195 : 640, 400)
for (let i = 0; i < 12; i++) await p.mouse.wheel(0, -400)
await wait(800)
await shot('zoom-in-edge')
for (let i = 0; i < 25; i++) await p.mouse.wheel(0, 500)
await wait(800)
await shot('zoom-out-edge')
await click('.btn.snd', 'sounds')
await wait(500)

console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'NO PROBLEMS')
await b.close()
