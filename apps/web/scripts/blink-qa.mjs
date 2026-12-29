import assert from 'node:assert/strict'
import { life, triggerTeachBlink, updateLife } from '../src/life.ts'

// Run with Node 22.18+ using its built-in TypeScript support.
for (const fps of [10, 24, 60, 120]) {
  triggerTeachBlink()
  let shut = 0
  for (let i = 0; i < fps; i++) {
    updateLife(1 / fps, false)
    assert.ok(life.blink >= 0 && life.blink <= 1)
    if (life.blink > 0.92) shut++
  }
  assert.ok(shut / fps >= 0.24, 'Teaching blink should stay visible at ' + fps + ' fps')
  assert.equal(life.blink, 0)
  assert.equal(life.teachingBlink, false)
  life.nextBlink = 0
  for (let i = 0; i < Math.ceil(0.3 * fps); i++) updateLife(1 / fps, false)
  assert.equal(life.blink, 0, 'Next blink should use natural timing')
}
console.log('Teaching and natural blink timing passed at 10, 24, 60 and 120 fps')

