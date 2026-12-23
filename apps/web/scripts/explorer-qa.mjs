// Exercise the shipping UI, including actual mesh hit tests. No dev globals.
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { launchBrowser, url } from './browser.mjs'

const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8').replace(/^\uFEFF/, ''))
const lines = json('../src/zoom/lines.json')
const stories = json('../src/zoom/stories.json')
for (const voice of ['kid', 'kokoro', 'warm']) {
  const dir = '../public/audio/zoom/' + voice + '/'
  const cues = json(dir + 'mouth.json')
  for (const [story, steps] of Object.entries(stories)) {
    for (const step of Object.keys(steps)) {
      const path = '../public/audio/zoom/stories/' + voice + '/' + story + '-' + step
      assert.ok(statSync(new URL(path + '.mp3', import.meta.url)).size > 1000, path)
      if (cues[step]) assert.ok(json(path + '.json').some(n => n > 35), path)
    }
  }
  for (const key of Object.keys(lines)) {
    assert.ok(statSync(new URL(dir + key + '.mp3', import.meta.url)).size > 1000, key + ' audio')
  }
  for (const key of ['hello', 'insideBody', 'head', 'eye', 'nose', 'mouth', 'chest']) {
    assert.ok(cues[key]?.length > 10 && cues[key].some(n => n > 35), key + ' mouth cues')
  }
}
console.log('Checked three voices for', Object.keys(lines).length, 'lines')
const browser = await launchBrowser()
const page = await browser.newPage({ viewport: { width: 1000, height: 680 } })
page.setDefaultTimeout(14000)
const errors = []
const clips = new Set()
page.on('pageerror', e => errors.push(e.message))
page.on('response', r => {
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  if (r.url().includes('/audio/zoom/') && r.url().endsWith('.mp3')) clips.add(r.url().split('/').at(-1))
})
const btn = name => page.getByRole('button', { name, exact: typeof name === 'string' })
const click = name => btn(name).click()
const settled = () => page.waitForTimeout(1220)
const home = async () => {
  await page.waitForSelector('.zoom', { state: 'detached' })
  await page.waitForSelector('.play-space canvas[data-ready]')
}
const stage = async (id, story) => {
  await page.waitForSelector('.zoom[data-stage="' + id + '"]:not(.zoom-wait):not(.zoom-out)')
  assert.equal(await page.locator('.zcard-fact').innerText(), story ? stories[story][id] : lines[id])
}
async function bodyTap(x, y, id) {
  const b = await page.locator('.play-space').boundingBox()
  const k = b.height / 3.28
  await page.mouse.click(b.x + b.width / 2 + k * x, b.y + 0.93 * b.height - k * y)
  await stage(id)
  console.log('Body →', id)
}
async function faceTap(label, id, dx, dy) {
  await settled()
  // Use the moving marker as a landmark, then aim off it at the feature.
  // A head turning toward the cursor can move an eye by over 30 pixels.
  const b = await page.locator('.zoom-area').boundingBox()
  const pin = await page.locator('[data-pin="' + label + '"] .zpin-dot').boundingBox()
  const x = pin.x + pin.width / 2 + dx * b.height
  const y = pin.y + pin.height / 2 + dy * b.height
  const target = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName, [x, y])
  assert.equal(target, 'CANVAS', label + ' covered by UI')
  await page.mouse.click(x, y, { delay: 125 })
  await stage(id)
  console.log('Head →', id)
}
async function explore() {
  await settled()
  // Milo invites a tap while he speaks. Keep every route available then.
  await page.locator('.milo-hello').click()
  await page.waitForTimeout(350)
  assert.equal(await page.locator('.part-chip:visible').count(), 5)
  await click('Head')
  await stage('head')
  await click('Blink!')
  await settled()
  await click('Whole body')
  await home()
  await settled()
  // A deliberate drag turns Milo without entering a part.
  await page.mouse.move(500, 310)
  await page.mouse.down()
  await page.mouse.move(627, 310, { steps: 5 })
  await page.mouse.up()
  await settled()
  assert.equal(await page.locator('.zoom').count(), 0)
  await click('Face front')
  await settled()
  await bodyTap(0, 2.33, 'head')
  await faceTap('Eyes', 'eye', 0.051, 0.026)
  await page.locator('.zcard').getByRole('button', { name: 'Look inside' }).click()
  await stage('sight')
  await click('Iris')
  await stage('iris')
  await click('Dim light')
  await click('Bright light')
  await page.keyboard.press('Backspace')
  await stage('sight')
  await page.keyboard.press('Escape')
  await stage('eye')
  await click('Back one step')
  await stage('head')
  await faceTap('Ear', 'ear', -0.019, 0.008)
  await page.mouse.click(189, 179, { button: 'right' })
  await stage('head')
  await faceTap('Nose', 'nose', 0.04, -0.004)
  await click('Back one step')
  await stage('head')
  await faceTap('Mouth', 'mouth', 0.064, 0.002)
  await click('Whole body')
  await home()
  for (const [x, y, part] of [[-0.08, 1.78, 'chest'], [0, 1.38, 'stomach'], [0.415, 1.37, 'arm'], [0.16, 0.37, 'legs']]) {
    await bodyTap(x, y, part)
    await click('Back one step')
    await home()
  }
  await click('Head')
  await stage('head')
  await click('Ear')
  await stage('ear')
  await click('How it works')
  await click('Pause')
  await page.waitForTimeout(6100)
  await stage('ear', 'hear')
  await click('Resume')
  await click('Next')
  await stage('canal', 'hear')
  await click('Previous step')
  await stage('ear', 'hear')
  await click('Stop')
  await stage('ear')
  assert.equal(await page.locator('.tour-controls').count(), 0)
  await click('Whole body')
  await home()
}

// Read the route list from the Vite dev server. Enter every stop using the
// public controls, checking actual narration requests and visible controls.
async function tours() {
  const { TOURS, STAGES } = await page.evaluate(async () => {
    const { TOURS, STAGES } = await import('/src/zoom/explorer.ts')
    return { TOURS, STAGES }
  })
  const seen = new Set()
  for (const [id, tour] of Object.entries(TOURS)) {
    assert.deepEqual(Object.keys(stories[id]), tour.steps)
    await click('How it works')
    await page.locator('dialog .tour-choice').filter({ hasText: tour.title }).click()
    if (id === 'feed') await click(/Apple/)
    for (const [i, key] of tour.steps.entries()) {
      await stage(key, id)
      await settled()
      assert.ok(clips.has(id + '-' + key + '.mp3'), id + ' missing ' + key)
      seen.add(key)
      const button = i === tour.steps.length - 1 ? 'Done' : 'Next'
      const box = await btn(button).boundingBox()
      assert.ok(box && box.y + box.height <= page.viewportSize().height + 1, key + ' controls offscreen')
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + key + '.png' })
      await click(button)
    }
    await home()
    console.log(tour.title, 'passed', tour.steps.length)
  }
  // Free exploration may include parts outside the guided paths.
  for (const key of Object.keys(STAGES)) {
    if (seen.has(key)) continue
    console.log('Free exploration only:', key)
    await page.evaluate(async key => {
      const { pathTo } = await import('/src/zoom/explorer.ts')
      window.__zoom.getState().open(pathTo(key))
    }, key)
    await stage(key)
    await settled()
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + key + '.png' })
    await click('Whole body')
    await home()
  }
  for (const key of Object.keys(STAGES)) if (!seen.has(key)) assert.ok(clips.has(key + '.mp3'), 'Missing audio request for ' + key)
}

async function features() {
  await click('Head')
  await stage('head')
  await click('Eyes')
  await stage('eye')
  for (const [label, id] of [['Iris','iris'], ['Pupil','iris'], ['Hair','hair']]) {
    await click(label)
    await stage(id)
    await click('Back one step')
    if (id === 'hair') {
      await stage('head')
      await click('Eyes')
    }
    await stage('eye')
  }
  await click('Eyebrow')
  await stage('eyebrow')
  await click('Eyebrow')
  await click('Lower')
  await click('Raise')
  await click('Nose')
  await stage('nose')
  await click('Nostrils')
  await stage('holes')
  await click('Back one step')
  await stage('nose')
  await click('Mouth')
  await stage('mouth')
  await click('Teeth')
  await stage('teeth')
  await click('Back one step')
  await stage('mouth')
  await click('Ear')
  await stage('ear')
  await click('Back one step')
  await stage('head')
  await click('Whole body')
  await home()
}

async function experiments() {
  const check = async (part, label, first, second) => {
    await click(label)
    await stage(part)
    await click(first)
    await settled()
    await click(second)
    await settled()
    await click('Back one step')
  }
  await click('Arms')
  await stage('arm')
  await click('Hand')
  await stage('hand')
  await click('Grip')
  await settled()
  await click('Open')
  await check('finger', 'Fingers', 'Curl', 'Stretch')
  await check('thumb', 'Thumb', 'Pinch', 'Open')
  await check('touch', 'Touch', 'Press', 'Release')
  await stage('hand')
  await click('Whole body')
  await home()
  await click('Tummy')
  await stage('tummy')
  await click('Pee trail')
  await stage('water')
  await click('Kidneys')
  await stage('kidneys')
  await click('Back one step')
  await click('Ureters')
  await stage('ureters')
  await click('Send drops')
  await click('Back one step')
  await check('bladder', 'Bladder', 'Fill', 'Empty')
  await stage('water')
  await click('Whole body')
  await home()
  await click('Chest')
  await stage('chest')
  await page.locator('.zcard').getByRole('button', { name: 'Look inside' }).click()
  await stage('breathe')
  await check('diaphragm', 'Diaphragm', 'Breathe in', 'Breathe out')
  await click('The lungs')
  await stage('lungs')
  await check('airway', 'Windpipe', 'Breathe in', 'Breathe out')
  await click('Air sacs')
  await stage('airSacs')
  await check('capillary', 'Capillary', 'Slow down', 'Normal speed')
  await stage('airSacs')
  await click('Whole body')
  await home()
}

async function shirt() {
  const enter = async () => {
    await click('Chest')
    await stage('chest')
    await settled()
  }
  // Scale the reference taps with the vertical field of view. Both sleeves
  // and both forearms should navigate even where there is no label.
  for (const [x, y, id] of [
    [0.353, 0.72, 'arm'], [0.646, 0.72, 'arm'],
    [0.38, 0.59, 'arm'], [0.62, 0.59, 'arm'],
    [0.5, 0.24, 'head'], [0.5, 0.45, 'head'],
    [0.5, 0.525, 'breathe'], [0.49, 0.802, 'tummy'],
  ]) {
    await enter()
    const box = await page.locator('.zoom-area').boundingBox()
    const point = { x: box.x + box.width / 2 + (x - 0.5) * 1.47 * box.height, y: box.y + y * box.height }
    console.log('Shirt tap', x, y, id)
    assert.equal(await page.evaluate(p => document.elementFromPoint(p.x, p.y)?.tagName, point), 'CANVAS')
    await page.mouse.click(point.x, point.y)
    await stage(id)
    await click('Back one step')
    if (id === 'breathe') {
      await stage('chest')
      await click('Whole body')
    }
    await home()
  }
  await enter()
  for (const [label, id] of [['Lungs','lungs'], ['Ribs','ribs'], ['Heart','heart']]) {
    await click(label)
    await stage(id)
    await click('Back one step')
    await stage('chest')
  }
  await click('Arms')
  await stage('arm')
  await click('Back one step')
  await home()
}

async function helpers() {
  await click('Tummy')
  await stage('tummy')
  await click('Liver')
  await stage('liver')
  await click('Follow bile')
  await click('Bile duct')
  await stage('liver')
  await click('Bile drops')
  await stage('bile')
  await click('Back one step')
  await stage('liver')
  await click('Gallbladder')
  await stage('gallbladder')
  await click('Squeeze!')
  await click('Bile')
  await stage('bile')
  await click('Split!')
  await click('Tummy')
  await stage('tummy')
  await click('Small intestine')
  await stage('gut')
  await click('Pancreas')
  await stage('pancreas')
  await click('Send juice')
  await click('Back one step')
  await stage('gut')
  await click('Villi')
  await stage('villi')
  await click('Absorb!')
  await click('Whole body')
  await home()
}

async function stride() {
  await click('Legs & feet')
  await stage('legs')
  await click('Knee')
  await stage('knee')
  await click('Kneecap')
  await stage('kneecap')
  await click('Bend')
  await settled()
  await click('Stretch')
  await click('Back one step')
  await stage('knee')
  await click('Back one step')
  await stage('legs')
  await click('Foot')
  for (const [key, label, action] of [
    ['ankle', 'Ankle', 'Point'], ['heel', 'Heel', 'Land'],
    ['arch', 'Arch', 'Press'], ['toes', 'Toes', 'Wiggle!'],
  ]) {
    await stage('foot')
    await click(label)
    await stage(key)
    await click(action)
    await settled()
    await page.keyboard.press('Escape')
    console.log('Foot →', key)
  }
  await stage('foot')
  await click('Whole body')
  await home()
}

async function blood() {
  await click('Arms')
  await stage('arm')
  await click('Blood')
  await stage('armBlood')
  await click('Blood cells')
  for (const [part, label, action] of [
    ['redCell', 'Red cell', 'Deliver!'], ['whiteCell', 'White cell', 'Catch!'],
    ['platelet', 'Platelet', 'Patch!'], ['plasma', 'Plasma', 'Slow down'],
    ['marrow', 'Bone marrow', 'Make cells'],
  ]) {
    await stage('bloodstream')
    await click(label)
    await stage(part)
    await click(action)
    await settled()
    if (part === 'plasma') await click('Speed up')
    await click('Back one step')
    console.log('Blood →', part)
  }
  await stage('bloodstream')
  await click('Whole body')
  await home()
}

async function movement() {
  await click('Inside')
  await stage('insideBody')
  for (const [label, guide] of [['Muscles','pull'],['Nerves','message']]) {
    const keys = Object.keys(stories[guide])
    await page.locator('.body-maps').getByRole('button',{name:label}).click()
    await stage(keys[0])
    const exercises = guide === 'pull'
      ? [['Biceps','pair','Bend','Straighten'],['Belly','core','Curl up','Lie back']]
      : [['Hand','relay','Send'],['Synapse','synapse','Send']]
    for (const [pin,id,start,end] of exercises) {
      await click(pin)
      await stage(id)
      await click(start)
      await settled()
      if (end) await click(end)
      if (id === 'pair') {
        await click('Biceps')
        await stage('fibers')
        await click('Tighten')
        await settled()
        await click('Relax')
        await page.keyboard.press('Escape')
        await stage('pair')
      }
      await click('Back one step')
      await stage(keys[0])
    }
    if (guide === 'message') {
      await click('Arm nerve')
      await stage('armNerve')
      await click('Send signal')
      await settled()
      await click('Muscle')
      await stage('fibers')
      await click('Nerves')
      await stage('nervous')
      await click('Nerve cell')
      await stage('neuron')
      await click('Axon')
      await click('Nerve ending')
      await stage('synapse')
      await click('Nerves')
      await stage('nervous')
    }
    await click('How it works')
    for (const id of keys) {
      await stage(id,guide)
      console.log(guide, '→', id)
      if (process.env.SHOTS) {
        await settled()
        await page.screenshot({path:process.env.SHOTS+'/'+id+'-early.png'})
        await page.waitForTimeout(2600)
        await page.screenshot({path:process.env.SHOTS+'/'+id+'-late.png'})
      }
    }
    await settled()
    for (const id of keys) assert.ok(clips.has(guide+'-'+id+'.mp3'),id)
    await click('Done')
    await stage(keys[0])
  }
  await click('Whole body')
  await home()
}

async function systems() {
  await click('Inside')
  await stage('insideBody')
  const choose = async (label, id) => {
    await page.getByRole('group', { name: 'Body systems' }).getByRole('button', { name: label }).click()
    await stage(id)
    assert.equal(await page.locator('.body-maps [aria-pressed=true]').innerText(), label)
  }
  await choose('Skeleton','skeleton')
  for (const [pin, id, start, end] of [
    ['Skull','skull','Open jaw','Close jaw'], ['Pelvis','pelvis','Swing leg','Lower leg'],
  ]) {
    await click(pin)
    await stage(id)
    await click(start)
    await settled()
    await click(end)
    await click('Back one step')
    await stage('skeleton')
  }
  await choose('Blood flow','circulation')
  await click('Slow down')
  await click('Speed up')
  for (const [pin, id] of [['Artery','artery'],['To capillaries','bodyCaps'],['To vein','vein']]) {
    await click(pin)
    await stage(id)
    await click('Slow down')
    await settled()
    await click('Speed up')
  }
  await click('To heart')
  await stage('heart')
  await click('Blood flow')
  await stage('circulation')
  await choose('Organs','insideBody')
  for (const [label, guide] of [['Blood flow','circulate'],['Skeleton','bonesTour']]) {
    const keys = Object.keys(stories[guide])
    await choose(label,keys[0])
    await click('How it works')
    for (const id of keys) {
      await stage(id,guide)
      console.log(guide, '→', id)
    }
    await settled()
    for (const id of keys) assert.ok(clips.has(guide+'-'+id+'.mp3'), id)
    await click('Done')
    await stage(keys[0])
  }
  await click('Whole body')
  await home()
}

async function hearing() {
  await click('Head')
  await stage('head')
  await click('Ear')
  await stage('ear')
  await click('Ring bell')
  for (const [label, id] of [
    ['Ear canal', 'canal'], ['Eardrum', 'eardrum'], ['Hammer', 'ossicles'],
    ['Oval window', 'cochlea'], ['Hair cells', 'hairCells'], ['To the nerve', 'nerve'], ['Brain', 'soundBrain'],
  ]) {
    await click(label)
    await stage(id)
    console.log('Follow sound →', id)
    if (id === 'cochlea') {
      await click('High note')
      await settled()
      await click('Low note')
    }
    if (id === 'hairCells') await click('Move bristles')
  }
  await click('Play a sound')
  await click('Replay')
  await click('Bell')
  if (await btn('Drum').isVisible()) await click('Drum')
  await click('Play again')
  await click('Whole body')
  await home()
  await click('Head')
  await stage('head')
  await click('Ear')
  await stage('ear')
  await click('How it works')
  for (const id of Object.keys(stories.hear)) {
    await stage(id, 'hear')
    console.log('Hearing story →', id)
  }
  await settled()
  for (const id of Object.keys(stories.hear)) assert.ok(clips.has('hear-' + id + '.mp3'), id)
  await click('Done')
  await stage('ear')
  await click('Whole body')
  await home()
}

async function bites() {
  // Voice clips use HTML audio. Count the separate Web Audio effects at
  // playback time, without relying on a particular sample rate or duration.
  let effects = 0
  await page.exposeFunction('countBiteEffect', () => { effects++ })
  await page.evaluate(() => {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      const result = start.apply(this, args)
      window.countBiteEffect()
      return result
    }
  })
  const openMouth = async () => {
    await click('Head')
    await stage('head')
    await click('Mouth')
    await stage('mouth')
    await page.locator('.zcard').getByRole('button', { name: 'Look inside' }).click()
    await stage('chew')
    await settled()
    if (await btn('Stop voice').isVisible()) await click('Stop voice')
  }
  const bite = async (expected, description) => {
    const before = effects
    await click('Bite!')
    // Let the jaw close several times. Only the first contact makes a sound.
    await page.waitForTimeout(3400)
    assert.equal(effects - before, expected, description)
    console.log(description)
  }
  await openMouth()
  await bite(1, 'One apple crackle')
  await click('Mute voice')
  await bite(0, 'Muted apple stays quiet')
  await click('Unmute voice')
  await click('Whole body')
  await home()
  await click('Feed')
  await click(/Bean/)
  await stage('mouth', 'feed')
  await click('Stop')
  await home()
  await openMouth()
  await bite(0, 'No apple sound for a bean')
}

async function feed() {
  await click('Feed')
  await click(/Bean/)
  const steps = ['mouth', 'chew', 'teeth', 'tongue', 'spit', 'swallow', 'tummy', 'pipe', 'stomach', 'gut', 'colon', 'poop']
  for (const id of steps) {
    await stage(id, 'feed')
    console.log('Feed →', id)
  }
  await page.waitForTimeout(1100)
  for (const id of steps) assert.ok(clips.has('feed-' + id + '.mp3'), id + ' clip was never served')
  await click('Done')
  await home()
}

try {
  await page.goto(url)
  await home()
  if (process.argv.includes('--feed')) await feed()
  else if (process.argv.includes('--bites')) await bites()
  else if (process.argv.includes('--movement')) await movement()
  else if (process.argv.includes('--systems')) await systems()
  else if (process.argv.includes('--hearing')) await hearing()
  else if (process.argv.includes('--features')) await features()
  else if (process.argv.includes('--shirt')) await shirt()
  else if (process.argv.includes('--helpers')) await helpers()
  else if (process.argv.includes('--stride')) await stride()
  else if (process.argv.includes('--blood')) await blood()
  else if (process.argv.includes('--tours')) await tours()
  else if (process.argv.includes('--experiments')) await experiments()
  else await explore()
  assert.deepEqual(errors, [])
  console.log('Passed with', clips.size, 'different narration clips')
} catch (error) {
  console.error('Current stage:', await page.locator('.zoom').first().evaluate(el => el.dataset.stage, null, { timeout: 500 }).catch(() => 'body'), errors)
  if (process.env.ERROR_SHOT) await page.screenshot({ path: process.env.ERROR_SHOT })
  throw error
} finally {
  await browser.close()
}
