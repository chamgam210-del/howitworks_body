import assert from 'node:assert/strict'
import { launchBrowser, url } from './browser.mjs'

const browser = await launchBrowser()
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const button = name => page.getByRole('button', {name, exact: true})
  const shot = async name => {
    if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/' + name + '.png'})
  }
  await page.goto(url)
  await page.waitForSelector('.play-space canvas[data-ready]')
  for (const [width, height] of [[1100,740], [390,844], [667,375], [320,640]]) {
    await page.setViewportSize({width, height})
    await button('How it works').click()
    const dialog = page.locator('dialog')
    const cards = dialog.locator('.tour-choice')
    await cards.first().waitFor()
    assert.ok(await cards.count() >= 15)
    if (width === 320 || width === 667) {
      await button('More stories').waitFor({timeout: 3000})
      await shot('tours-' + width)
      await button('More stories').click()
      assert.ok(await dialog.evaluate(el => el.scrollTop > 0))
    } else await shot('tours-' + width)
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Horizontal overflow at ' + width)
    assert.ok(await cards.evaluateAll(els => els.every(el => el.clientHeight >= 44 && el.scrollWidth <= el.clientWidth + 1)))
    await cards.last().scrollIntoViewIfNeeded()
    const close = await button('Close').boundingBox()
    assert.ok(close && close.y >= 0 && close.y + close.height <= height, 'Close is offscreen at ' + width)
    await button('Close').click()
    await button('How it works').click()
    await cards.filter({hasText:'Feed Milo'}).click()
    await button('All stories').click()
    await cards.filter({hasText:'Food helpers'}).click()
    await page.waitForSelector('.zoom[data-stage=liver]:not(.zoom-wait)')
    await button('Next').click()
    await page.waitForSelector('.zoom[data-stage=gallbladder]:not(.zoom-wait)')
    await page.waitForTimeout(1000)
    await shot('lesson-' + width)
    assert.ok(await page.locator('.zcard').evaluate(el => el.scrollHeight <= el.clientHeight + 1), 'Lesson controls clipped at ' + width)
    await button('Stop').click()
    await page.waitForSelector('.zoom', {state:'detached'})
    console.log('Passed', width, height)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
