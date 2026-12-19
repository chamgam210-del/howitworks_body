// Interleaved fps A/B of zoom screens: node scripts/fps-ab.mjs <urlA> <urlB> [rounds]
// PATHS env picks screens ("head,ear,canal;head,mouth,chew"). Prints the median per screen.
import { chromium } from 'playwright-core'

const [A, B, rounds = '2'] = process.argv.slice(2)
const paths = (process.env.PATHS ?? 'head;head,ear;head,ear,canal;head,mouth,chew;chest,breathe;chest,heart').split(';').map((p) => p.split(','))
const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const fps = (p) => p.evaluate(() => new Promise((res) => {
  let n = 0
  const t0 = performance.now()
  const tick = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(tick); else res(n / ((performance.now() - t0) / 1000)) }
  requestAnimationFrame(tick)
}))
const res = { A: {}, B: {} }
for (let r = 0; r < +rounds; r++) {
  for (const [k, url] of [['A', A], ['B', B]]) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await p.goto(url.replace('#nocss', ''))
    if (url.includes('#nocss')) await p.addStyleTag({ content: '.zbokeh{display:none!important}.zoom::after{display:none!important}.zoom{background:#eef6fb!important}' })
    await p.waitForTimeout(3000)
    for (const path of paths) {
      await p.evaluate((x) => window.__zoom.getState().open(x), path)
      await p.waitForFunction(() => window.__zoom.getState().painted !== false, null, { timeout: 60000 })
      await p.waitForTimeout(5000)
      const name = path.join('-')
      ;(res[k][name] ??= []).push(await fps(p))
    }
    await p.close()
  }
}
const med = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)].toFixed(1)
for (const path of paths) {
  const n = path.join('-')
  console.log(`${n}\tA ${med(res.A[n])}\tB ${med(res.B[n])}`)
}
await browser.close()
