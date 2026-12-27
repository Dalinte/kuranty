// Арка: город крутится под ней целиком, сектор берёт бонус той стороны, откуда подъехал.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { core, stops } from '../src/core/index.ts'
import type { Arch, BonusId, RunState, Side } from '../src/core/types.ts'
import { everything, type Plot, run, setup, town } from './kit.ts'

const chain: Plot[] = [['field', 1, 2], ['mill', 1, 3], ['bakery', 2, 5], ['chapel', 1, 1], ['market', 1, 7]]
/** Кухня с цепочкой пекарей и заданными бонусами. */
const city = (left: BonusId | null, right: BonusId | null, more: Partial<Arch> = {}): RunState => {
  const s = town(chain, { tower: 'kitchen', guilds: ['bakers', 'bakers'] })
  return { ...s, arch: { ...s.arch!, left, right, ...more } }
}
const at = (s: RunState, side: Side) => stops(s).filter((x) => x.side === side).map((x) => x.sector + 1)
const why = (s: RunState, sector: number, side: Side) => { const r = core.apply(s, { type: 'spin', sector: sector - 1, side }); return r.ok ? null : r.why }
const coins = (s: RunState) => core.forecast(s).coins
/** Следующий ход, денег хватает всегда. */
const next = (s: RunState) => { let x = run({ ...s, coins: 1e6 }, { type: 'launch' }); while (x.phase === 'choice') x = run(x, { type: 'choose', option: x.choices[0]!.type === 'fork' ? 0 : -1 }); return x }

test('сектор подъезжает к арке короткой дорогой, нижний с любой стороны, верхний уже на месте', () => {
  const s = city('coins', 'again')
  assert.deepEqual([at(s, 'left'), at(s, 'right')], [[7, 5], [1, 2, 3]])
  const after = next(run(s, { type: 'spin', sector: 6, side: 'left' }))
  assert.equal(after.arch!.under, 6)
  // Под аркой седьмой сектор: первый, второй и третий справа, третий внизу, пятый слева.
  assert.deepEqual([at(after, 'left'), at(after, 'right')], [[5, 3], [1, 2, 3]])
  assert.equal(why({ ...after, arch: { ...after.arch!, used: [] } }, 7, 'left'), 'underArch')
  assert.equal(why(after, 5, 'right'), 'badTarget')
})

test('поворот не двигает здания, не стоит витков и бывает один раз за ход', () => {
  const s = { ...city('coins', 'again'), coils: 0 }, x = run(s, { type: 'spin', sector: 6, side: 'left' })
  assert.equal(x.rings.flat().filter(Boolean).length, 5)
  assert.deepEqual(x.rings, s.rings)
  assert.deepEqual([x.coils, x.arch!.left, x.arch!.right, x.rotations], [0, null, 'again', 1])
  assert.equal(why(x, 2, 'right'), 'spun')
  assert.deepEqual(stops(x), [])
})

test('бонусы: монеты вдвое, ещё раз, звон в полтора раза, уровень навсегда', () => {
  const s = city('coins', 'again'), base = core.forecast(s), market = s.rings[0]![6]!.uid
  const rich = core.forecast(run(s, { type: 'spin', sector: 6, side: 'left' }))
  // 27 монет со звоном 1,5 это 40, а 54 уже 81: дробь отбрасывают после удвоения.
  assert.deepEqual([base.byBuilding[market]!.coins, rich.byBuilding[market]!.coins], [40, 81])
  const twice = core.forecast(run(s, { type: 'spin', sector: 0, side: 'right' })), bell = s.rings[0]![0]!.uid
  assert.equal(twice.byBuilding[bell]!.runs, 2)
  assert.equal(twice.chime, 2)
  // Звон растёт при входе в сектор: рынок за ним продаёт дороже, а пустой сектор бонуса не берёт.
  assert.equal(core.forecast(run(city('chime', 'again'), { type: 'spin', sector: 4, side: 'left' })).chime, 2.25)
  assert.equal(why(s, 8, 'left'), 'emptySector')
  const grown = run(city('coins', 'star'), { type: 'spin', sector: 0, side: 'right' })
  assert.deepEqual([grown.rings[0]![0]!.level, grown.arch!.lit, grown.arch!.used], [2, [], [0]])
})

test('примерка обещает то же, что даёт поворот', () => {
  const s = city('chime', 'star')
  for (const c of stops(s)) {
    const p = core.preview(s, [{ type: 'spin', ...c }])
    assert.ok(p.ok)
    assert.equal(p.forecast.coins, coins(run(s, { type: 'spin', ...c })))
    assert.equal(p.diff, p.forecast.coins - coins(s))
    assert.equal(p.coils, 0)
  }
})

test('бонус горит до конца раунда, за раунд сектор берёт его один раз', () => {
  let s = run(city('coins', 'again'), { type: 'spin', sector: 6, side: 'left' })
  s = next(s)
  assert.deepEqual(s.arch!.lit, [{ sector: 6, bonus: 'coins' }])
  s = next(run(s, { type: 'spin', sector: 0, side: 'right' }))
  assert.equal(why(s, 7, at(s, 'left').length ? 'left' : 'right'), 'hadBonus')
  assert.equal(s.turn, 3)
  s = next(s)
  assert.deepEqual([s.hour, s.arch!.lit, s.arch!.used, s.arch!.under], [2, [], [], 0])
  assert.ok(stops(s).some((x) => x.sector === 6))
})

test('на пустую сторону приходит новый бонус, одинаковых рядом не бывает', () => {
  for (let k = 0; k < 40; k++) {
    let s = town(chain, { seed: 'arch' + k, tower: 'kitchen', guilds: ['bakers', 'bakers'] })
    for (let turn = 0; turn < 9; turn++) {
      const { left, right } = s.arch!
      assert.ok(left && right && left !== right, `${left} и ${right}`)
      const to = stops(s)[turn % stops(s).length]
      if (to) { const x = run(s, { type: 'spin', ...to }); assert.equal(x.arch![to.side], null); s = x }
      s = next(s)
    }
  }
})

test('виды приходят по одному: сначала с обеих сторон одинаковые, новый сразу висит справа', () => {
  const s = core.start(setup({ tower: 'kitchen', open: { ...everything, bonuses: ['coins'], laterBonuses: [{ bonus: 'again', hour: 2 }] } })).state
  let x = town(chain, { ...s.setup })
  assert.deepEqual([x.arch!.left, x.arch!.right], ['coins', 'coins'])
  for (let i = 0; i < 3; i++) x = next(x)
  assert.deepEqual([x.hour, x.arch!.left, x.arch!.right], [2, 'coins', 'again'])
})

test('арка приходит посреди забега и не ждёт пружины', () => {
  const systems = everything.systems.filter((x) => x !== 'spin' && x !== 'coils' && x !== 'forks' && x !== 'gifts' && x !== 'gears')
  let s = core.start(setup({ tower: 'kitchen', open: { ...everything, systems, later: [{ system: 'spin', hour: 2 }] } })).state
  assert.equal(s.arch, undefined)
  assert.equal(why(s, 1, 'left'), 'notNow')
  for (let i = 0; i < 3; i++) s = next(s)
  assert.deepEqual([s.hour, s.coils], [2, 0])
  assert.ok(s.arch!.left && s.arch!.right && stops(s).length)
  assert.equal(why(s, stops(s)[0]!.sector + 1, stops(s)[0]!.side), null)
})

test('уровень не висит, когда расти некому, и не предлагается сектору третьего уровня', () => {
  const s = city('coins', 'star'), done = { ...s, rings: s.rings.map((r) => r.map((b) => b && { ...b, level: 3 as const })) }
  assert.deepEqual(at(done, 'right'), [])
  assert.equal(why(done, 1, 'right'), 'topLevel')
  assert.notEqual(next(done).arch!.right, 'star')
})

test('на вокзале под аркой помещаются два узких сектора', () => {
  const s = town([['field', 1, 3], ['market', 1, 4], ['house', 1, 20]], { tower: 'station' }), x = { ...s, arch: { ...s.arch!, left: 'coins' as const, right: 'again' as const } }
  assert.deepEqual(stops(x), [{ sector: 18, side: 'left' }, { sector: 2, side: 'right' }])
  const y = run(x, { type: 'spin', sector: 3, side: 'right' })
  assert.deepEqual([y.arch!.under, y.arch!.lit, y.arch!.used], [2, [{ sector: 2, bonus: 'again' }, { sector: 3, bonus: 'again' }], [2, 3]])
  // Звон вырастает один раз на двоих, а не в каждом узком секторе, и во втором, если первый пуст.
  const chime = (right: BonusId, ...plots: Plot[]) => { const c = town(plots, { tower: 'station' }); return core.forecast(run({ ...c, arch: { ...c.arch!, left: 'coins', right } }, { type: 'spin', sector: 2, side: 'right' })).chime }
  assert.deepEqual([chime('chime', ['chapel', 1, 3], ['chapel', 1, 4]), chime('chime', ['chapel', 1, 4])], [2.5, 2])
})

test('журнал: поворот, новый уровень и новые бонусы', () => {
  const r = core.apply(city('coins', 'star'), { type: 'spin', sector: 0, side: 'right' })
  assert.ok(r.ok)
  assert.deepEqual(r.log.events.map(({ t: _, ...e }) => e), [
    { type: 'spun', sector: 0, side: 'right', bonus: 'star', from: null },
    { type: 'leveled', uid: 4, at: { ring: 0, sector: 0 }, level: 2, source: { bonus: 0 } },
  ])
  const l = core.apply(r.state, { type: 'launch' })
  assert.ok(l.ok)
  const e = l.log.events.find((x) => x.type === 'bonuses')
  assert.ok(e && e.type === 'bonuses' && e.left === 'coins' && e.right && e.right !== 'coins')
})
