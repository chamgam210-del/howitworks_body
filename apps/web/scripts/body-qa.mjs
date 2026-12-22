import assert from 'node:assert/strict'
import { launchBrowser, url } from './browser.mjs'

const browser = await launchBrowser()
const page = await browser.newPage({ viewport: { width: 1100, height: 720 } })
page.setDefaultTimeout(16000)
const errors = []
page.on('pageerror', e => errors.push(e.message))
const click = name => page.getByRole('button', { name, exact: true }).click()
const wait = () => page.waitForTimeout(1200)
const shot = async name => {
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
}

try {
  await page.goto(url)
  await page.waitForSelector('.play-space canvas[data-ready]')
  await click('Settings')
  await page.getByLabel('Less motion').check()
  await click('Close')
  await wait()
  const box = await page.locator('.play-space').boundingBox()
  const k = box.height / 3.28
  const point = (x,y) => [box.x + box.width / 2 + k*x, box.y + 0.93*box.height - k*y]
  async function check(x,y,id,name = id[0].toUpperCase()+id.slice(1)) {
    const [mx,my] = point(x,y)
    await page.mouse.move(mx,my)
    await page.waitForTimeout(330)
    const actual = await page.locator('.part-name').allTextContents()
    console.log(id, actual[0])
    await shot('hover-'+id)
    assert.equal(actual[0],name)
    await page.mouse.click(mx,my)
    await page.waitForSelector('.zoom[data-stage="'+id+'"]:not(.zoom-wait)')
    await click('Back one step')
    await page.waitForSelector('.zoom', { state: 'detached' })
    await page.mouse.move(150,330)
  }
  await check(0,2.66,'hair')
  await check(0,2.35,'head','Face')
  await check(0,2.015,'neck')
  await check(-0.08,1.78,'chest')
  await check(0.415,1.37,'arm')
  await check(0.48,1,'hand')
  await check(0,1.38,'stomach')
  await check(0.15,0.81,'thigh')
  await check(0.16,0.37,'legs')
  await check(0.17,0.08,'foot')
  await click('Turn around')
  await wait()
  await shot('rear')
  await check(0,1.5,'back','Backbone')
  await check(-0.24,1.88,'shoulder')
  await check(0.16,0.4,'calf')
  await click('Face front')
  await wait()
  await page.mouse.move(...point(0,1.55))
  await page.mouse.down()
  await page.mouse.move(...point(3.28*0.52,1.55), { steps: 10 })
  await page.mouse.up()
  await wait()
  await page.waitForSelector('[data-part="back"] .part-chip')
  assert.equal(await page.locator('.zoom').count(), 0)
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
