// Usage: node scripts/one.mjs <out.png> <part> [sub] [mobile] [waitMs]
import { chromium } from 'playwright-core'
const [out, part, sub, mobile, wait] = process.argv.slice(2)
const m = mobile === 'mobile'
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const ctx = await b.newContext({ viewport: m ? { width: 390, height: 780 } : { width: 1280, height: 800 }, deviceScaleFactor: m ? 2 : 1, isMobile: m, hasTouch: m })
const p = await ctx.newPage()
p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(process.env.URL || 'http://localhost:4173/'); await p.waitForTimeout(2000)
await p.evaluate(([part, sub]) => { const s = window.__store; if (part === 'inside') s.setState({ inside: true, peelTarget: 1 }); else if (part !== 'outside') { s.getState().focusPart(part); s.setState({ inside: true }); } if (sub && sub !== '-') s.getState().setSub(sub) }, [part, sub])
if (process.env.FLASH) await p.evaluate(() => window.__store.setState({ flash: true }))
if (process.env.EXCITE) await p.evaluate(() => window.__store.setState({ excite: true }))
if (process.env.SOUND) await p.evaluate(() => window.__store.setState({ sound: true }))
await p.waitForTimeout(+(wait || 3500))
await p.screenshot({ path: out }); await b.close()
