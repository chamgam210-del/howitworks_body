// End-to-end check of the built app. No seeking, fast-forwarding, or dev globals.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { launchBrowser } from './browser.mjs'

const stories = JSON.parse(readFileSync('src/zoom/stories.json','utf8'))
const voices = process.argv.slice(2)
if (!voices.length) voices.push('kid')
const server = await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const browser = await launchBrowser()
const address = 'http://127.0.0.1:' + server.httpServer.address().port + '/'

async function run(voice) {
  const page = await browser.newPage({viewport:{width:950,height:638}})
  const errors = []
  page.setDefaultTimeout(25000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if (r.status() >= 400) errors.push(r.url())})
  await page.addInitScript(v=>{
    localStorage.setItem('milo-voice',v)
    window.finished = []
    const play = HTMLMediaElement.prototype.play
    const observed = new WeakSet()
    HTMLMediaElement.prototype.play = function(...args) {
      if (!observed.has(this)) {
        observed.add(this)
        this.addEventListener('ended',()=>window.finished.push(new URL(this.src).pathname))
      }
      return play.apply(this,args)
    }
  },voice)
  const button = name => page.getByRole('button',{name,exact:typeof name === 'string'})
  try {
    await page.goto(address)
    await page.waitForSelector('.play-space canvas[data-ready]')
    const pending = new Set(Object.keys(stories))
    for (let i=0;i<Object.keys(stories).length;i++) {
      await button('How it works').click()
      const cards = page.locator('dialog .tour-choice')
      await cards.first().waitFor()
      assert.equal(await cards.count(),Object.keys(stories).length)
      await cards.nth(i).click()
      if (await button(/Apple/).isVisible()) await button(/Apple/).click()
      const caption = page.locator('.zcard-fact')
      await caption.waitFor()
      const start = await caption.innerText()
      const key = [...pending].find(k=>Object.values(stories[k])[0] === start)
      assert.ok(key,'Unknown opening line: '+start)
      pending.delete(key)
      for (const [id,line] of Object.entries(stories[key])) {
        await page.locator('.zoom[data-stage="'+id+'"] .zcard-fact').waitFor()
        assert.equal(await caption.innerText(),line)
        const path = '/audio/zoom/stories/'+voice+'/'+key+'-'+id+'.mp3'
        if (process.env.SHOTS && ['pull','message'].includes(key)) {
          await page.waitForTimeout(2800)
          await page.screenshot({path:process.env.SHOTS+'/'+voice+'-'+key+'-'+id+'.png'})
        }
        await page.waitForFunction(src=>window.finished.includes(src),path)
        assert.deepEqual(errors,[])
      }
      console.log(new Date().toISOString(),voice,key,Object.keys(stories[key]).length,'complete')
      await button('Done').click()
      await page.waitForSelector('.zoom',{state:'detached'})
      await page.waitForSelector('.play-space canvas[data-ready]')
    }
    assert.equal(pending.size,0)
    const count = await page.evaluate(()=>window.finished.filter(path=>path.includes('/stories/')).length)
    assert.equal(count,Object.values(stories).reduce((n,s)=>n+Object.keys(s).length,0))
    console.log(voice,count,'chapters passed')
  } catch (e) {
    console.error(voice,(await page.locator('body').innerText()).slice(-450),errors)
    if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+voice+'-error.png'})
    throw e
  } finally { await page.close() }
}

try {
  for (const voice of voices) await run(voice)
} finally {
  await browser.close()
  await server.close()
}
