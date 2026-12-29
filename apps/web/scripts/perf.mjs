import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 390, height: 780 } })
await p.goto('http://localhost:4173/'); await p.waitForTimeout(2500)
for (const [name, fn] of [['outside', () => {}], ['inside', () => window.__store.setState({ inside: true })], ['heart', () => window.__store.getState().focusPart('heart')]]) {
  await p.evaluate(fn); await p.waitForTimeout(4000)
  console.log(name, await p.evaluate(() => { const i = window.__gl.info; return JSON.stringify({ calls: i.render.calls, tris: i.render.triangles, geoms: i.memory.geometries }) }))
}
await b.close()
