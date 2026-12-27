import assert from 'node:assert/strict'
import { test } from 'node:test'
import { core } from '../src/core/index.ts'
import type { GameEvent, RunState } from '../src/core/types.ts'
import { type Plot, run, shaft, signsAt, town } from './kit.ts'

/** Кто сработал по порядку. Здания в town нумеруются с 1. */
const order = (s: RunState) => core.forecast(s).steps.map((x) => x.uid)
const events = <T extends GameEvent['type']>(s: RunState, type: T) => core.forecast(s).log.events.filter((e): e is Extract<GameEvent, { type: T }> => e.type === type)
const hand = (s: RunState) => events(s, 'hand').filter((e) => e.how !== 'step').map((e) => [e.how, e.from, e.to])

test('пример из GDD, раздел 7: 90 монет', () => {
  const f = core.forecast(town([['chapel', 1, 1], ['field', 1, 2], ['mill', 1, 3], ['alarm', 1, 5], ['market', 1, 6], ['field', 2, 1], ['bakery', 2, 3], ['tavern', 2, 5]], {}, { shaft: shaft('scales') }))
  assert.equal(f.coins, 90)
  assert.equal(f.chime, 1.7)
  assert.deepEqual(f.wasted, { bread: 2 })
  assert.deepEqual(f.steps.map((s) => [s.uid, s.by]), [[1, 'hand'], [6, 'hand'], [2, 'hand'], [3, 'hand'], [7, 'hand'], [4, 'hand'], [8, 'launch'], [8, 'hand'], [5, 'hand']])
})

test('над крышей: что здание положило, застало, забрало и кого запустило', () => {
  const of = (plots: Plot[], change: Partial<RunState> = {}) => core.forecast(town(plots, {}, change)).byBuilding
  // Поле кладёт 3 зерна, мельница мелет все три, рынок застаёт муку и рыбу, а продаёт четыре штуки из пяти.
  const chain = of([['field', 1, 1], ['mill', 1, 2], ['pier', 1, 3], ['market', 1, 4]])
  assert.deepEqual(chain[1], { runs: 1, coins: 0, chime: 0, made: { grain: 3 } })
  assert.deepEqual(chain[2], { runs: 1, coins: 0, chime: 0, made: { flour: 3 }, came: 3, took: 3 })
  assert.deepEqual(chain[4], { runs: 1, coins: 14, chime: 0, came: 5, took: 4 })
  // Мельница раньше поля сработала впустую, но в списке есть. Чужой товар она не считает.
  assert.deepEqual(of([['pier', 1, 1], ['mill', 1, 2], ['field', 1, 3]])[2], { runs: 1, coins: 0, chime: 0, came: 0, took: 0 })
  // Почта будит рынок напротив второй раз: при первом касании застал шесть рыб, продал их за два захода.
  const post = of([['pier', 1, 1, 2], ['pier', 2, 1], ['market', 1, 2], ['post', 1, 8]])
  assert.deepEqual(post[4], { runs: 1, coins: 0, chime: 0, launched: 1 })
  assert.deepEqual([post[3]!.runs, post[3]!.came, post[3]!.took], [2, 6, 6])
  // Почта запускает пустой участок: никого. Маяк запускает себя, это не «других».
  assert.equal(of([['post', 1, 1]])[1]!.launched, undefined)
  assert.equal(of([['lighthouse', 1, 1]])[1]!.launched, undefined)
  assert.deepEqual(of([['keymaker', 1, 1]], { coils: 2 })[1], { runs: 1, coins: 2, chime: 0, coils: 1 })
  // Весовая берёт монеты за чужую работу и сама товара не трогает.
  assert.deepEqual(of([['weighhouse', 1, 1], ['field', 1, 2], ['mill', 1, 3]])[1], { runs: 1, coins: 3, chime: 0 })
})

test('манёвры: задержка, отход, прыжок, пропуск, дополнительные секторы', () => {
  assert.deepEqual(order(town([['anchor', 1, 2], ['house', 2, 2], ['house', 1, 3]])), [1, 2, 1, 2, 3])
  assert.deepEqual(order(town([['house', 1, 1], ['house', 1, 2], ['lever', 1, 3]])), [1, 2, 3, 2, 3])
  // Отойти дальше первого сектора нельзя.
  const back = town([['lever', 1, 1, 3], ['house', 1, 2]])
  assert.deepEqual(order(back), [1, 1, 1, 2])
  assert.deepEqual(hand(back), [['back', 0, 0], ['back', 0, 0]])

  const jump = town([['springboard', 1, 1], ['house', 1, 2], ['house', 3, 3], ['house', 1, 4]])
  assert.deepEqual(order(jump), [1, 4])
  assert.equal(core.forecast(jump).chime, 1.6) // шесть пропущенных участков
  const last = town([['springboard', 1, 11], ['house', 1, 12]])
  assert.equal(core.forecast(last).chime, 1.3) // до двенадцати остался один сектор
  assert.deepEqual(hand(last), [['jump', 10, 12]])

  const rusty = (revolution: number) => town([['house', 1, 1]], {}, { signs: signsAt(12, { 1: 'rusty' }), revolution })
  assert.deepEqual(order(rusty(2)), [])
  assert.deepEqual(order(rusty(1)), [1, 1, 1])
  assert.deepEqual(hand(rusty(2)), [['pass', 0, 0]])

  const over = town([['house', 1, 1], ['house', 1, 3], ['hourglass', 1, 5]])
  assert.deepEqual(order(over), [1, 2, 3, 1])
  assert.deepEqual(hand(over), [['over', 12, 0], ['over', 1, 12]])
})

test('вторая команда ждёт, пока стрелка снова закончит сектор, а чужой механизм двигает стрелку с её места', () => {
  assert.deepEqual(hand(town([['house', 1, 1], ['anchor', 1, 3], ['lever', 2, 3]])), [['stay', 2, 2], ['back', 2, 1]])
  // Набат в четвёртом секторе запускает рычаг из восьмого: стрелка отходит в третий.
  assert.deepEqual(hand(town([['alarm', 1, 4], ['lever', 1, 8]])), [['back', 3, 2]])
})

test('стрелки', () => {
  const plots: Plot[] = [['house', 1, 1], ['house', 2, 1, 2], ['house', 3, 1, 2], ['house', 1, 2], ['house', 3, 2]]
  const by = (id: 'hour' | 'minute' | 'heavy' | 'lame' | 'reverse', revolution = 1) => order(town(plots, { hand: id }, { revolution }))
  assert.deepEqual(by('hour'), [1, 2, 3, 4, 5])
  assert.deepEqual(by('minute'), [1, 2, 3, 4, 5, 3, 5])
  assert.deepEqual(by('heavy'), [2, 2, 4, 4])
  assert.deepEqual(by('lame', 1), [1, 1, 1, 2, 2, 2, 3, 3, 3])
  assert.deepEqual(by('lame', 2), [4, 4, 4, 5, 5, 5])
  assert.deepEqual(by('reverse', 1), [1, 2, 3, 4, 5])
  assert.deepEqual(by('reverse', 2), [4, 5, 1, 2, 3])
  const swing = town([['field', 1, 1], ['chapel', 1, 2]], { hand: 'reverse' })
  assert.deepEqual(core.forecast(swing).wasted, {})
  const next = run(swing, { type: 'launch' })
  assert.deepEqual([next.kept, next.carried], [{ grain: 3 }, 0.5])
  assert.deepEqual(core.forecast(next).wasted, { grain: 6 })
  assert.equal(core.forecast(next).chime, 2)
})

test('очередь запусков идёт по одному, предел три срабатывания, тугая пружина два', () => {
  // Карильон бьёт в обе звонницы. Мастерская звонница запускает следующий колокол, и его запуск встаёт в конец очереди.
  const s = town([['belfry', 2, 1], ['carillon', 1, 1], ['belfry', 1, 2, 3], ['belfry', 1, 3]])
  assert.deepEqual(order(s), [2, 1, 3, 4, 1, 3, 4, 4])
  const many = town([['post', 1, 1, 2], ['post', 1, 7, 2]])
  assert.deepEqual(core.forecast(many).byBuilding[1]!.runs, 3)
  assert.ok(events(many, 'blocked').every((e) => e.why === 'worn'))
  assert.ok(events(many, 'blocked').length > 0)
  const tight = { ...many, plan: { ...many.plan, rules: ['tight'] } }
  assert.equal(core.forecast(tight).byBuilding[1]!.runs, 2)
  assert.equal(core.forecast(tight).byBuilding[2]!.runs, 2)
})

test('порядок откликов: здание, знак, другие здания по пути, стрелка, шестерни слева направо', () => {
  const s = town([['weighhouse', 1, 1, 3], ['field', 1, 2, 2], ['market', 1, 4, 3], ['house', 2, 4, 3], ['weighhouse', 1, 9, 3]], {}, { signs: signsAt(12, { 4: 'golden' }), shaft: shaft('gong', 'scales') })
  const log = core.forecast(s).log.events, sell = log.findIndex((e) => e.type === 'sell')
  const sources = log.slice(sell).flatMap((e) => (e.type === 'coins' || e.type === 'chime' ? [e.source] : [])).slice(0, 8)
  assert.deepEqual(sources, [{ building: 3 }, { building: 3 }, { sign: 3 }, { building: 1 }, { building: 4 }, { building: 5 }, { gear: 900 }, { gear: 901 }])
  const at = log.flatMap((e) => (e.type === 'react' && e.t > log[sell]!.t ? [e.t] : [])).slice(0, 5)
  assert.ok(at[0]! > log[sell]!.t)
  assert.equal(at[2], at[4]) // после третьего все звучат вместе
})

test('полдень: сначала эффекты, потом рост, товар пропадает, звон падает', () => {
  const s = town([['field', 1, 1, 1, 2], ['warehouse', 1, 2], ['chapel', 1, 3], ['bed', 1, 5, 1, 2]], {}, { shaft: shaft('broom', 'flywheel') })
  const f = core.forecast(s), next = run(s, { type: 'launch' })
  // Склад прячет 2 зерна из 3 раньше, чем метёлка считает непроданное: здания откликаются до шестерён.
  assert.equal(f.coins, 4 + 1)
  assert.deepEqual(f.wasted, { grain: 1 })
  assert.deepEqual(next.kept, { grain: 4 })
  assert.equal(next.carried, 0.13)
  assert.deepEqual([next.rings[0]![0]!.growth, next.rings[0]![4]!.growth], [3, 3])
  assert.equal(events(next, 'start')[0]!.chime, 1.13)
})

test('спрятанное здание не срабатывает и никем не считается, но растёт', () => {
  const s = town([['house', 1, 1], ['house', 1, 2], ['bed', 1, 4]])
  const rings = s.rings.map((r) => r.map((b) => (b && b.uid !== 1 ? { ...b, hidden: true as const } : b)))
  assert.deepEqual(core.forecast({ ...s, rings }).coins, 2)
  assert.equal(run({ ...s, rings }, { type: 'launch' }).rings[0]![3]!.growth, 2)
})

test('цена, побег, одноразовый знак', () => {
  const s = run(town([['atelier', 1, 1, 3], ['ivy', 1, 5]], { guilds: ['clockmakers', 'gardeners'] }, { revolution: 2 }), { type: 'launch' })
  assert.deepEqual(s.prices, { watch: 1 })
  assert.deepEqual(s.rings[0]![5], { uid: 3, id: 'sprout', level: 1, growth: 2 })
  const lucky = town([], {}, { built: 0, offers: [{ id: 'house', sector: null }], signs: signsAt(12, { 2: 'lucky' }), shaft: shaft('trowel'), coils: 1 })
  const built = run(lucky, { type: 'build', offer: 0, at: { ring: 0, sector: 1 } })
  assert.equal(built.rings[0]![1]!.level, 2)
  assert.equal(built.signs[1], null)
  assert.equal(built.coils, 4)
})
