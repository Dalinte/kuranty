import assert from 'node:assert/strict'
import { test } from 'node:test'
import { core } from '../src/core/index.ts'
import { shaft, town } from './kit.ts'

test('пример из GDD, раздел 7: 66 монет', () => {
  const f = core.forecast(town([['chapel', 1, 1], ['field', 1, 2], ['mill', 1, 3], ['alarm', 1, 5], ['market', 1, 6], ['field', 2, 1], ['bakery', 2, 3], ['tavern', 2, 5]], {}, { shaft: shaft('scales') }))
  assert.equal(f.coins, 66)
  assert.equal(f.chime, 1.7)
  assert.deepEqual(f.wasted, { grain: 2 })
  assert.deepEqual(f.steps.map((s) => [s.uid, s.by]), [[1, 'hand'], [6, 'hand'], [2, 'hand'], [3, 'hand'], [7, 'hand'], [4, 'hand'], [8, 'launch'], [8, 'hand'], [5, 'hand']])
})
