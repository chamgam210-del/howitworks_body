// Quick parent/kid flow checks → JSON findings
import { chromium } from 'playwright-core'
const base = process.env.URL || 'http://localhost:4173/?fx=0&welcome=0'
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const p = await ctx.newPage()
const st = () => p.evaluate(() => {
  const s = window.__store.getState()
  return { part: s.part, sub: s.sub, inside: s.inside, peel: s.peelTarget, visited: s.visited.length }
})
await p.goto(base)
await p.waitForTimeout(2000)
const pinsOutside = await p.locator('button.pin').count()
await p.evaluate(() => window.__store.getState().toggleInside())
await p.waitForTimeout(2500)
const pinsInsideFirst = await p.locator('button.pin').count()
await p.evaluate(() => window.__store.getState().focusPart('heart'))
await p.waitForTimeout(2000)
const chipsVisible = await p.locator('.bottom-focus .chips .chip').first().isVisible().catch(() => false)
const cardCollapsed = await p.locator('.bottom-focus .card-collapsed').count()
await p.evaluate(() => { window.__store.getState().focusPart('body'); window.__store.setState({ inside: true, peelTarget: 1 }) })
await p.waitForTimeout(1500)
const pinsInsideAfterVisit = await p.locator('button.pin').count()
await p.evaluate(() => { window.__store.getState().focusPart('arm'); window.__store.setState({ sub: 'muscles' }) })
await p.waitForTimeout(1500)
const biceps = p.locator('button.pin[aria-label="Biceps"]')
const hasBiceps = (await biceps.count()) > 0
let bicepsWorks = false
if (hasBiceps) {
  const before = await st()
  await biceps.click()
  await p.waitForTimeout(500)
  const after = await st()
  bicepsWorks = JSON.stringify(before) !== JSON.stringify(after) || await p.evaluate(() => !!window.__store.getState().handoff)
}
const pickerChips = await p.evaluate(() => window.__store.getState().part === 'body' ? document.querySelectorAll('.picker .chip').length : 0)
await p.evaluate(() => { window.__store.getState().focusPart('tummy'); window.__store.getState().setSub('liver') })
await p.waitForTimeout(1200)
const liverCopyMentionsBile = await p.locator('.card p').innerText().then((t) => /bile/i.test(t)).catch(() => false)
await p.evaluate(() => window.__store.getState().setSub('bile'))
await p.waitForTimeout(1200)
const bileChipExists = await p.locator('.chip:has-text("Bile")').count()
await p.screenshot({ path: '/opt/cursor/artifacts/playtest-mobile-heart.png' })
await b.close()
console.log(JSON.stringify({
  pinsOutside,
  pinsInsideBeforeAnyVisit: pinsInsideFirst,
  pinsInsideAfterHeartVisit: pinsInsideAfterVisit,
  heartSubChipsVisibleWithoutExpand: chipsVisible,
  heartCardCollapsedClass: cardCollapsed > 0,
  tourPickerChipCount: pickerChips,
  armBicepsPinExists: hasBiceps,
  bicepsTapDoesSomething: bicepsWorks,
  liverTextMentionsBile: liverCopyMentionsBile,
  tummyBileChipInDom: bileChipExists > 0,
}, null, 2))