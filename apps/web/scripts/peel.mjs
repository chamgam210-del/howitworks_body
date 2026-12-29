import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
await p.goto('http://localhost:4173/'); await p.waitForTimeout(3000)
const sl = p.locator('#peel-slider'); const bb = await sl.boundingBox()
// drag thumb from bottom up to the middle with the real mouse
await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height - 8); await p.mouse.down(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height * 0.5, { steps: 10 }); await p.mouse.up()
console.log(await p.evaluate(() => window.__store.getState().peelTarget))
await p.waitForTimeout(9000); await p.screenshot({ path: '/tmp/peel-mid.png' })
await b.close()
