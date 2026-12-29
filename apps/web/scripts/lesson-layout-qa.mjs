// Validate the smallest lesson layouts, including real taps and keyboard exits.
// Uses the same Vite development entry point as zoom-shots.mjs.
import assert from 'node:assert/strict'
import { launchBrowser, url } from './browser.mjs'

const browser = await launchBrowser()
const page = await browser.newPage({hasTouch:true})
const errors = []
page.on('pageerror', e => errors.push(e.message))
const btn = name => page.getByRole('button',{name,exact:true})
const settle = async id => {
  await page.waitForSelector('.zoom[data-stage="'+id+'"]:not(.zoom-wait)')
  await page.waitForTimeout(1190)
}
const open = async (id,story) => {
  await page.evaluate(async ({id,story}) => {
    const {pathTo, TOURS} = await import('/src/zoom/explorer.ts')
    const z = window.__zoom.getState()
    z.open(pathTo(id))
    if (story) {
      z.startTour(story)
      const i = TOURS[story].steps.indexOf(id)
      if (i) z.stepTour(i)
    }
  },{id,story})
  await settle(id)
}
async function inspect(width, id) {
  const problems = await page.evaluate(() => {
    const issues = []
    const targets = [...document.querySelectorAll('.body-maps button, .zpin-tap button, .listening-game button, .zcard-actions button, .tour-controls button')]
    for (const el of targets) {
      const r = el.getBoundingClientRect()
      const name = el.textContent.trim()
      if (r.left < -1 || r.right > innerWidth+1 || r.top < -1 || r.bottom > innerHeight+1) issues.push(name+' outside screen')
      if (el.disabled) continue
      const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      if (!el.contains(hit)) issues.push(name+' covered by '+(hit?.className || hit?.tagName))
    }
    // Anchors move with the 3D model. Keep the middle of each marker tappable.
    const stage = document.querySelector('.zoom').dataset.stage
    const pair = stage === 'synapse' ? ['Gap','Messengers']
      : stage === 'nervous' || stage === 'relay' ? ['Synapse','Spinal cord'] : null
    if (pair) {
      const ys = pair.map(label => {
        const node = document.querySelector('[data-pin="'+label+'"] .zpin-dot')
        const rect = node.getBoundingClientRect()
        const y = rect.y + rect.height / 2
        if (document.elementFromPoint(rect.x+rect.width/2,y)?.closest('[data-pin]')?.dataset.pin !== label) {
          issues.push(label+' marker is covered')
        }
        return y
      })
      if (ys[1]-ys[0] < 24) issues.push('Marker centers too close: '+pair.join(', '))
    }
    return issues
  })
  if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+width+'-'+id+'.png'})
  if (problems.length) errors.push([width,id,problems])
  console.log(width,id,problems)
}
try {
  await page.goto(url)
  await page.waitForSelector('.play-space canvas[data-ready]')
  for (const [width,height] of [[320,568],[667,375],[390,844]]) {
    await page.setViewportSize({width,height})
    await open('insideBody')
    await inspect(width,'organs')
    await btn('Skeleton').tap()
    await settle('skeleton')
    await inspect(width,'skeleton')
    await btn('Blood flow').tap()
    await settle('circulation')
    await inspect(width,'circulation')
    for (const [label,id] of [['Muscles','muscular'],['Nerves','nervous']]) {
      await page.locator('.body-maps').getByRole('button',{name:label}).tap()
      await settle(id)
      await inspect(width,id)
    }
    for (const [id,action] of [['pair','Bend'],['core','Curl up'],['fibers','Tighten'],['synapse','Send'],['relay','Send']]) {
      await open(id)
      await btn(action).tap()
      await page.waitForTimeout(880)
      await inspect(width,id)
    }
    for (const [id,guide] of [['pair','pull'],['relay','message']]) {
      await open(id,guide)
      await btn('Pause').tap()
      await inspect(width,id+'-guide')
      await btn('Resume').tap()
    }
    await open('circulation','circulate')
    await inspect(width,'circulate-guide')
    await open('ear')
    await inspect(width,'ear')
    await open('cochlea')
    await btn('High note').tap()
    await btn('Low note').waitFor()
    await inspect(width,'high')
    await btn('Low note').tap()
    await btn('High note').waitFor()
    await inspect(width,'low')
    await open('soundBrain','hear')
    await btn('Play a sound').tap()
    await inspect(width,'game')
    await btn('Pause').tap()
    await btn('Resume').tap()
    await btn('Bell').tap()
    if (await btn('Drum').isVisible()) await btn('Drum').tap()
    await btn('Play again').waitFor()
    await open('chew','feed')
    await inspect(width,'chew')
    await open('gut','feed')
    await inspect(width,'gut')
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
