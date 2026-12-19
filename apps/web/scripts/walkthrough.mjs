// Records a real-click walkthrough video. Usage: node scripts/walkthrough.mjs <outDir> [mobile]
import { chromium } from 'playwright-core'
import fs from 'node:fs'
const out = process.argv[2]
const mobile = process.argv[3] === 'mobile'
const size = mobile ? { width: 390, height: 780 } : { width: 1100, height: 680 }
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const ctx = await b.newContext({ viewport: size, recordVideo: { dir: out + '/tmp', size }, hasTouch: mobile, isMobile: mobile })
const p = await ctx.newPage()
await p.goto('http://localhost:4173/')
await p.addStyleTag({ content: '#cur{position:fixed;z-index:99999;width:26px;height:26px;border-radius:50%;background:rgba(255,80,120,.55);border:3px solid #fff;pointer-events:none;transform:translate(-50%,-50%);box-shadow:0 2px 8px rgba(0,0,0,.3)}' })
await p.evaluate(() => { const d = document.createElement('div'); d.id = 'cur'; d.style.left = '50px'; d.style.top = '50px'; document.body.appendChild(d); window.addEventListener('pointermove', (e) => { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px' }, true) })
const click = async (loc, wait = 2500) => { const bb = await loc.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 12 }); await p.waitForTimeout(250); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(wait) }
await p.waitForTimeout(3500)
await click(p.getByRole('button', { name: /Look inside/ }), 6000)
await click(p.locator('button.pin[aria-label="Heart"]'), 9000)
await click(p.getByRole('button', { name: /Big pumps/ }).first(), 7000)
await click(p.getByRole('button', { name: 'Jump!' }), 5000)
await click(p.getByRole('button', { name: /Rest/ }), 1000)
await click(p.getByRole('button', { name: 'Back' }), 1500)
await click(p.getByRole('button', { name: 'Back' }), 7000)
await click(p.locator('button.pin[aria-label="Arm"]'), 9000)
await click(p.getByRole('button', { name: /Muscles/ }).first(), 6000)
await click(p.getByRole('button', { name: 'Whole body' }), 6000)
await click(p.locator('button.pin[aria-label="Eyes"]'), 9000)
await click(p.getByRole('button', { name: /Flashlight/ }), 5000)
await click(p.getByRole('button', { name: 'Whole body' }), 6000)
await click(p.getByRole('button', { name: /Cover up/ }), 5000)
const v = p.video()
await ctx.close()
fs.copyFileSync(await v.path(), out + '/walkthrough-' + (mobile ? 'mobile' : 'desktop') + '.webm')
fs.rmSync(out + '/tmp', { recursive: true, force: true })
await b.close()
