import { chromium } from 'playwright-core'
const out = process.argv[2]
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto('http://localhost:5173/'); await p.waitForTimeout(3500)
// log per-rAF state: body hidden? zoom visible?
await p.evaluate(() => { window.__log = []; const t0 = performance.now(); const f = () => { const st = getComputedStyle(document.querySelector('.stage')).visibility; const z = document.querySelector('.zoom'); window.__log.push([Math.round(performance.now()-t0), st, z ? z.className : 'none']); if (performance.now()-t0 < 1500) requestAnimationFrame(f) }; requestAnimationFrame(f); window.__zoom.getState().open(['head']) })
for (const t of [0, 30, 80, 200, 500]) { await p.screenshot({ path: `${out}/in-head-${String(t).padStart(4,'0')}.png` }) }
await p.waitForTimeout(1500)
const log = await p.evaluate(() => window.__log)
console.log(log.map(l => l.join(' ')).join('\n'))
console.log('BLANK frames:', log.filter(l => l[1] === 'hidden' && /zoom-wait|none/.test(l[2])).length)
await b.close()
