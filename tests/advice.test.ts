// Совет после проигрыша называет то, что игрок сам сломал, а не общую мысль.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fitsOf } from '../src/app/where.ts'
import { beforeWhom, leftWithout } from '../src/content/advice.ts'
import { advice, buildings } from '../src/content/index.ts'
import { core } from '../src/core/index.ts'
import { type Plot, town } from './kit.ts'

/** caught: под аркой в этом раунде кто-нибудь уже побывал. */
const tip = (plots: Plot[], turn = {}, caught = true) => { const s = town(plots, { tower: 'kitchen' }, turn), x = { ...s, arch: { ...s.arch!, gates: [], caught } }; return advice(x, core.forecast(x)) }

test('разорванная цепочка названа по именам', () => {
  // Город из проверки 4: мельница сразу после двенадцати, пекарня без муки.
  assert.equal(tip([['mill', 1, 1], ['field', 1, 2], ['market', 2, 5], ['bakery', 2, 8]]), 'Мельница стоит раньше поля и осталась без зерна. Ставь цех дальше по кругу.')
  assert.equal(tip([['field', 1, 1], ['bakery', 1, 2], ['mill', 1, 3], ['market', 1, 5]]), 'Пекарня стоит раньше мельницы и осталась без муки. Ставь цех дальше по кругу.')
  assert.equal(tip([['still', 1, 1], ['pier', 1, 4], ['market', 1, 6]]), 'Перегонный куб стоит раньше причала и остался без рыбы. Ставь цех дальше по кругу.')
  // Цепочка цела, второе поле после мельницы никому не мешает.
  assert.doesNotMatch(tip([['field', 1, 1], ['mill', 1, 2], ['field', 1, 3], ['bakery', 1, 4], ['market', 1, 5]]), /раньше поля|раньше мельницы/)
  // Поля нет вовсе: винить порядок нельзя.
  assert.doesNotMatch(tip([['mill', 1, 1], ['house', 1, 2], ['market', 1, 5]]), /осталась/)
})

test('колокол после всех лавок назван, а колокол перед домами нет', () => {
  assert.equal(tip([['field', 1, 1], ['market', 1, 5], ['chapel', 1, 7]]), 'Часовня звонит позже всех лавок, и звон им не достался. Ставь колокол раньше лавок.')
  assert.doesNotMatch(tip([['field', 1, 1], ['chapel', 1, 2], ['market', 1, 5]]), /позже всех лавок/)
  assert.doesNotMatch(tip([['field', 1, 1], ['market', 1, 5], ['chapel', 1, 6], ['house', 1, 7], ['house', 1, 8]]), /позже всех лавок/)
})

test('кто за весь раунд никого не подвёз под арку, узнаёт о ней раньше общих советов, но после разорванной цепочки', () => {
  assert.match(tip([['field', 1, 1, 3]], {}, false), /под аркой не побывало/)
  assert.match(tip([['mill', 1, 1], ['field', 1, 2], ['market', 2, 5]], {}, false), /^Мельница стоит раньше поля/)
  const s = town([['field', 1, 1, 3]], { tower: 'kitchen' }), ice = { ...s, plan: { ...s.plan, rules: ['ice'] } }
  assert.match(advice(ice, core.forecast(ice)), /^Товар остался непроданным/)
})

test('общие советы остались тем, у кого порядок верный', () => {
  assert.match(tip([['field', 1, 1, 3]]), /^Товар остался непроданным/)
  assert.match(tip([['house', 1, 1], ['house', 1, 2]], { revolution: 2 }), /^Сравнивай участки/)
})

test('у каждого, кто кладёт товар, и у каждого цеха есть нужная форма слова', () => {
  for (const b of buildings) {
    const all = b.effects.map((e) => e.do.type), own = b.effects.filter((e) => e.when === 'activate' && !e.from && !e.master)
    if (all.includes('put') || all.includes('convert')) assert.ok(beforeWhom[b.id], `${b.id}: раньше кого?`)
    if (b.kind === 'workshop' && own.some((e) => e.do.type === 'convert' || e.pay)) assert.ok(leftWithout[b.id], `${b.id}: остался или осталась?`)
  }
})

test('совет о порядке считает путь стрелки, а не номера секторов: город мог быть повёрнут', () => {
  // Булочная просится после рынка. Рынок в десятом секторе, участки в пятом и одиннадцатом.
  const s = town([['market', 1, 10]], { tower: 'townhall' }), at = (turned: number, sector: number) => fitsOf({ ...s, turned }, 'bakeshop')!({ ring: 1, sector: sector - 1 })
  assert.deepEqual([at(0, 11), at(0, 5)], [1, 0])
  // Город повёрнут на четыре шага: рынок стоит вторым от двенадцати, пятый сектор теперь после него, а одиннадцатый по-прежнему сразу за ним.
  assert.deepEqual([at(4, 11), at(4, 5)], [1, 1])
  // Повёрнут на два: одиннадцатый сектор ушёл в начало круга, раньше рынка.
  assert.deepEqual([at(2, 11), at(2, 5)], [0, 0])
})
