import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const p = await ctx.newPage()
await p.goto('http://localhost:4173/'); await p.waitForTimeout(3000)
const part = () => p.evaluate(() => window.__store.getState().part + '|' + window.__store.getState().sub + '|' + window.__store.getState().inside)
// tap chest (shirt) directly on the 3D canvas, no pin
await p.touchscreen.tap(195, 330); await p.waitForTimeout(1500); console.log('tap chest ->', await part())
await p.evaluate(() => { window.__store.getState().focusPart('body'); window.__store.setState({ inside: false }) }); await p.waitForTimeout(6000)
// drag-rotate must NOT trigger a tap
await p.mouse.move(195, 500); await p.mouse.down(); await p.mouse.move(120, 500, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(800)
console.log('after drag ->', await part())
// tap the eye pin
await p.locator('button.pin[aria-label="Eyes"]').tap(); await p.waitForTimeout(1500); console.log('tap eye pin ->', await part())
await p.getByRole('button', { name: 'Back' }).tap(); await p.waitForTimeout(500)
console.log('after back ->', await part())
await b.close()
