import { launchBrowser, url } from './browser.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const clues = JSON.parse(readFileSync('src/zoom/clues.json', 'utf8'))
const labels = { insideBody:'Organs', skeleton:'Skeleton', circulation:'Blood flow', muscular:'Muscles', nervous:'Nerves' }
const browser = await launchBrowser()
const errors=[]
const voice=process.argv[2] || 'kid'
const page = await browser.newPage({hasTouch:true})
page.setDefaultTimeout(24000)
page.on('pageerror',e=>errors.push(e.message))
page.on('response',r=>{ if (r.status()>=400) errors.push(r.url()) })
await page.addInitScript(v=>{
  localStorage.setItem('milo-voice',v)
  const play = HTMLMediaElement.prototype.play
  window.clips=[]
  HTMLMediaElement.prototype.play=function(...args) {
    this.addEventListener('playing',()=>window.clips.push(this.src),{once:true})
    return play.apply(this,args)
  }
},voice)
const tap = name=>page.getByRole('button',{name,exact:true}).tap()
const pin = name=>page.locator('.zpins').getByRole('button',{name,exact:true})
const shot=async id=> {
  if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+id+'.png'})
}
async function verify(system,item,kind) {
  const path='/clues/'+voice+'/'+system+'-'+item.target+'-'+kind+'.mp3'
  await page.waitForFunction(src=>window.clips.some(s=>s.endsWith(src)),path)
  assert.equal(await page.locator('.zcard-fact').innerText(),item[kind])
}
try {
  await page.goto(url)
  await page.waitForSelector('.play-space canvas[data-ready]')
  await tap('Inside')
  const sizes = process.argv.includes('--desktop') ? [[1000,680]] : [[1000,680],[320,568],[667,375]]
  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height})
    for (const [system,items] of Object.entries(clues)) {
      await page.locator('.body-maps').getByRole('button',{name:labels[system]}).tap()
      await page.waitForSelector('.zoom[data-stage="'+system+'"]')
      await tap('Find it')
      await verify(system,items[0],'ask')
      await page.waitForTimeout(850)
      await shot(width+system+'-question')
      for (const [i,item] of items.entries()) {
        if (i>0) await verify(system,item,'ask')
        if (i===0) await pin(items[1].label).tap()
        else await tap('Hint')
        await verify(system,item,'hint')
        await tap('Show me')
        await page.locator('[data-active=true][data-pin="'+item.label+'"] button').waitFor()
        if (i===0) {
          await shot(width+system+'-hint')
          await tap('Ask again')
          await page.locator('.find-it').getByText(item.ask,{exact:true}).waitFor()
        }
        await pin(item.label).tap()
        await verify(system,item,'answer')
        if (i===0) await shot(width+system+'-answer')
        if (i<items.length-1) await tap('Next clue')
      }
      await tap('Play again')
      await page.locator('.find-it').getByText(items[0].ask,{exact:true}).waitFor()
      await page.keyboard.press('Escape')
      await page.locator('.find-it').waitFor({state:'detached'})
      await page.waitForSelector('.zoom[data-stage="'+system+'"]')
      await tap('Find it')
      if (width === 1000 && (system === 'muscular' || system === 'nervous')) {
        // Hit the opposite arm or hemisphere, well clear of the pin overlay.
        await page.waitForTimeout(800)
        const area=await page.locator('.zoom-area').boundingBox()
        const dot=await page.locator('[data-pin="'+items[0].label+'"] .zpin-dot').boundingBox()
        const x=2*area.x+area.width-dot.x-dot.width/2
        const y=dot.y+dot.height/2
        assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.tagName,[x,y]),'CANVAS')
        await page.touchscreen.tap(x,y)
        await page.locator('.zoom[data-clue=solved]').waitFor()
        await page.waitForTimeout(850)
        await shot(width+system+'-mesh')
      }
      await tap('Explore')
      await pin(items[0].label).tap()
      await page.waitForSelector('.zoom[data-stage="'+items[0].target+'"]')
      await tap('Back one step')
      await page.waitForSelector('.zoom[data-stage="'+system+'"]')
      console.log(voice,width,system,'passed')
    }
  }
  assert.deepEqual(errors,[])
} catch(e) {
  console.error(errors,await page.locator('body').innerText())
  await shot('error')
  throw e
} finally {
  await browser.close()
}
