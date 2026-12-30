// Стрелка всегда начинает сверху, город крутится внутри часов, а арки стоят на ободе и дают бонус тому, кто под ними.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { core } from '../src/core/index.ts'
import { chance, int, makeRng, pick } from '../src/core/rng.ts'
import type { BonusId, BuildingId, RunSetup, RunState } from '../src/core/types.ts'
import { everything, type Plot, run, setup, signsAt, town } from './kit.ts'

const chain: Plot[] = [['field', 1, 2], ['mill', 1, 3], ['bakery', 2, 5], ['chapel', 1, 1], ['market', 1, 7]]
/** Место на ободе считается с единицы, как сектор у игрока: первое сразу после двенадцати. */
type At = [place: number, bonus: BonusId]
const under = (s: RunState, ...list: At[]): RunState => ({ ...s, arch: { ...s.arch!, gates: list.map(([place, bonus]) => ({ place: place - 1, bonus })) } })
/** Кухня с цепочкой пекарей и заданными арками. */
const city = (...list: At[]) => under(town(chain, { tower: 'kitchen', guilds: ['bakers', 'bakers'] }), ...list)
/** Повернуть город на столько секторов по ходу стрелки от его нынешнего места. */
const turn = (s: RunState, by: number) => { const n = s.rings[0]!.length; return run(s, { type: 'spin', to: ((((s.turned ?? 0) + by) % n) + n) % n }) }
const why = (s: RunState, to: number) => { const r = core.apply(s, { type: 'spin', to }); return r.ok ? null : r.why }
const coins = (s: RunState) => core.forecast(s).coins
/** Имена зданий в том порядке, в каком их трогает стрелка. */
const order = (s: RunState) => { const id = new Map(s.rings.flat().flatMap((b) => (b ? [[b.uid, b.id] as const] : []))); return core.forecast(s).steps.filter((x) => x.by === 'hand').map((x) => id.get(x.uid)) }
/** Следующий ход, денег хватает всегда. */
const next = (s: RunState) => { let x = run({ ...s, coins: 1e6 }, { type: 'launch' }); while (x.phase === 'choice') x = run(x, { type: 'choose', option: x.choices[0]!.type === 'fork' ? 0 : -1 }); return x }
const lit = (s: RunState) => s.arch!.lit.map((x) => `${x.sector + 1} ${x.bonus}`)

test('стрелка всегда начинает сверху: повернул город, и порядок стал другим, а участки прежние', () => {
  const s = { ...city(), coils: 0 }
  assert.deepEqual(order(s), ['chapel', 'field', 'mill', 'bakery', 'market'])
  // Последний сектор пуст, поэтому на один шаг порядок не меняется, а на два рынок становится первым.
  assert.deepEqual([order(turn(s, 1)), coins(turn(s, 1))], [order(s), coins(s)])
  const x = turn(s, 2)
  assert.deepEqual(order(x), ['market', 'chapel', 'field', 'mill', 'bakery'])
  assert.ok(coins(x) < coins(s))
  assert.deepEqual([x.rings, x.coils, x.turned], [s.rings, 0, 2])
})

test('крутить можно сколько угодно, и всё возвращается обратно', () => {
  const s = city([3, 'coins']), far = turn(turn(turn(s, 3), 2), -1)
  assert.deepEqual([far.turned, far.rotations], [4, 1])
  const home = turn(far, 4)
  assert.deepEqual([home.turned, home.rotations, coins(home)], [0, 0, coins(s)])
  assert.deepEqual([why(s, 8), why(s, -1), why(s, 0.5)], ['badTarget', 'badTarget', 'badTarget'])
})

test('город стоит там, где его оставили', () => {
  const s = next(turn(city(), 3))
  assert.deepEqual([s.turned, s.rotations], [3, 0])
  // Повернуть обратно теперь тоже поворот: считаем от начала хода.
  assert.equal(turn(s, -3).rotations, 1)
})

test('кто стоит под аркой, когда завели ключ, держит бонус до конца раунда', () => {
  const s = city([8, 'coins']), market = s.rings[0]![6]!.uid, of = (x: RunState) => core.forecast(x).byBuilding[market]!.coins
  // 27 монет со звоном 1,5 это 40, а втрое дороже уже 121: дробь отбрасывают после бонуса.
  assert.deepEqual([of(s), of(turn(s, 1))], [40, 121])
  const after = next(turn(s, 1))
  assert.deepEqual(lit(after), ['7 coins'])
  // Арка уже в другом месте, а рынок своё держит, куда его ни поверни.
  const bare = (x: RunState, held = x.arch!.lit) => of({ ...x, arch: { ...x.arch!, gates: [], lit: held } })
  for (let by = 1; by < 8; by++) assert.ok(Math.abs(bare(turn(after, by)) - 3 * bare(turn(after, by), [])) <= 2)
  assert.equal(bare(turn(after, -1)), 121)
  // Раунд кончился: бонусы погасли, город остался как стоял.
  const last = next(next(after))
  assert.deepEqual([last.hour, lit(last), last.turned], [2, [], 1])
})

test('разные бонусы на одном секторе складываются, а одинаковые нет', () => {
  const s = next(city([7, 'coins'])), market = s.rings[0]![6]!.uid
  const twice = under(s, [7, 'coins']), both = under(s, [7, 'again'])
  assert.equal(core.forecast(twice).byBuilding[market]!.coins, 121)
  assert.equal(core.forecast(both).byBuilding[market]!.runs, 2)
  assert.deepEqual([lit(next(twice)), lit(next(both))], [['7 coins'], ['7 coins', '7 again']])
})

test('звон удваивается, а пустой сектор бонуса не чувствует', () => {
  assert.equal(core.forecast(city([5, 'chime'])).chime, 3)
  assert.equal(core.forecast(city([4, 'chime'])).chime, 1.5)
})

test('уровень приходит, когда завели ключ, и прогноз его уже считает', () => {
  const s = city([1, 'star']), f = core.forecast(s), chapel = s.rings[0]![0]!
  assert.equal(chapel.level, 1)
  assert.ok(f.coins > coins(city()))
  const r = core.apply(s, { type: 'launch' })
  assert.ok(r.ok)
  assert.deepEqual(r.log.events.filter((e) => e.type === 'leveled').map(({ t: _, ...e }) => e), [{ type: 'leveled', uid: chapel.uid, at: { ring: 0, sector: 0 }, level: 2, source: { bonus: 0 } }])
  assert.deepEqual([r.state.rings[0]![0]!.level, r.state.arch!.lit, r.state.coins], [2, [], f.coins])
  // Из двух зданий сектора растёт то, у которого уровень ниже, при равных то, что ближе к краю.
  const pair = under(town([['house', 1, 1, 2], ['house', 2, 1]], { tower: 'kitchen' }), [1, 'star']), same = under(town([['house', 1, 1], ['house', 2, 1]], { tower: 'kitchen' }), [1, 'star'])
  assert.deepEqual([next(pair), next(same)].map((x) => x.rings.map((ring) => ring[0]!.level)), [[2, 2], [1, 2]])
})

test('прогноз раскладывается: город как стоял, порядок и арки вместе дают ход', () => {
  const s = city([1, 'coins'], [4, 'again'])
  for (let by = 0; by < 8; by++) {
    const f = core.forecast(by ? turn(s, by) : s), plain = (x: RunState) => coins({ ...x, arch: { ...x.arch!, gates: [], lit: [] } })
    assert.equal(f.parts.order, plain(by ? turn(s, by) : s) - plain(s))
    assert.equal(plain(s) + f.parts.order + f.parts.arch, f.coins)
    // Прибавки арок по одной вместе дают всё, что дали арки.
    assert.equal(f.parts.gates.reduce((a, n) => a + n, 0), f.parts.arch)
  }
  assert.deepEqual(core.forecast(city()).parts, { order: 0, arch: 0, gates: [] })
  // Бонус прошлого хода принесла не нынешняя арка.
  const kept = under(next(city([7, 'coins'])), [2, 'coins']), { parts } = core.forecast(kept)
  assert.deepEqual([parts.gates, parts.arch], [[0], 81])
  assert.equal(core.forecast(turn(city(), 2)).parts.order < 0, true)
})

test('примерка обещает то же, что даёт поворот', () => {
  const s = city([1, 'chime'], [4, 'star'])
  for (let to = 1; to < 8; to++) {
    const p = core.preview(s, [{ type: 'spin', to }])
    assert.ok(p.ok)
    assert.equal(p.forecast.coins, coins(run(s, { type: 'spin', to })))
    assert.deepEqual([p.diff, p.coils], [p.forecast.coins - coins(s), 0])
  }
})

test('повернуть город всё равно что построить его в других секторах', () => {
  const r = makeRng('сдвиг', 'проба'), ids: BuildingId[] = ['field', 'mill', 'bakery', 'market', 'chapel', 'house', 'tavern', 'barn', 'post', 'square', 'keymaker', 'watchtower']
  for (let k = 0; k < 60; k++) {
    const tower = pick(r, ['kitchen', 'townhall', 'station'] as const), hand = pick(r, ['hour', 'minute', 'heavy', 'lame', 'reverse', 'moon'] as const), n = { kitchen: 8, townhall: 12, station: 24 }[tower], wide = n > 12 ? 2 : 1, by = int(r, 1, n / wide - 1) * wide
    const cells = Array.from({ length: n * 2 }, (_, i) => i).filter(() => chance(r, 0.45)), plots = (shift: number): Plot[] => cells.map((c, i) => [ids[(i * 7 + k) % ids.length]!, 1 + Math.floor(c / n), 1 + (((c % n) + shift) % n), (1 + (i % 3)) as 1 | 2 | 3])
    const sign = int(r, 0, n - 1), place = int(r, 0, n / wide - 1) * wide, bonus = pick(r, ['coins', 'again', 'chime'] as const), revolution = int(r, 1, 2)
    const make = (shift: number, turned: number) => { const s = town(plots(shift), { tower, hand }, { revolution, turned }); return under({ ...s, signs: signsAt(n, { [((sign + shift) % n) + 1]: 'golden' }) }, [place + 1, bonus]) }
    const spun = core.forecast(make(0, by)), built = core.forecast(make(by, 0))
    assert.deepEqual([spun.coins, spun.chime, spun.steps.length], [built.coins, built.chime, built.steps.length], `${tower} ${hand} ${by}`)
  }
})

test('гололёд не даёт крутить, но арки работают, а сквозняк гасит бонусы каждый ход', () => {
  const ruled = (rule: string, ...list: At[]) => { const s = city(...list); return { ...s, plan: { ...s.plan, rules: [rule] } } as RunState }
  const ice = ruled('ice', [7, 'coins'])
  assert.equal(why(ice, 2), 'frozen')
  assert.ok(coins(ice) > coins(city()))
  assert.deepEqual([lit(next(ice)), lit(next(ruled('gust', [7, 'coins'])))], [['7 coins'], []])
})

/** Все арки забега по ходам. */
const walk = (s: RunState, turns: number) => { const out = [s]; for (let i = 0; i < turns; i++) out.push((s = next(s))); return out }
/** Город этого забега с теми арками, с которыми забег начался. */
const hung = (more: Partial<RunSetup>) => ({ ...town(chain, more), arch: core.start(setup(more)).state.arch! })
const fresh = (open: Partial<RunSetup['open']> = {}, seed = 'arch') => hung({ seed, tower: 'kitchen', guilds: ['bakers', 'bakers'], open: { ...everything, ...open } })

test('каждый ход две арки встают в новых местах, не рядом и не внизу, где их закрыл бы поднос', () => {
  for (const tower of ['kitchen', 'townhall', 'station'] as const) for (let k = 0; k < 12; k++) {
    let past: number[] = []
    for (const s of walk(hung({ seed: `арки ${k}`, tower, guilds: ['bakers', 'bakers'] }), 9)) {
      const { gates } = s.arch!, n = s.rings[0]!.length, wide = n > 12 ? 2 : 1, at = gates.map((g) => g.place / wide), places = n / wide
      assert.equal(gates.length, 2)
      assert.notEqual(gates[0]!.bonus, gates[1]!.bonus)
      const gap = Math.abs(at[0]! - at[1]!)
      assert.ok(at.every(Number.isInteger) && Math.min(gap, places - gap) >= 2, `${tower}: ${at}`)
      for (const p of at) { assert.ok(Math.abs(((p + 0.5) * 360) / places - 180) > 25, `${tower}: внизу ${p}`); assert.ok(!past.includes(p), `${tower}: снова ${p}`) }
      past = at
    }
  }
})

test('арка встаёт над самым пустым местом: бонус не достаётся сам, под него надо подвезти здания', () => {
  // Дома стоят в пяти секторах из восьми, три сектора пусты, и одно пустое место внизу закрыто подносом.
  for (let i = 0; i < 30; i++) {
    const s = fresh({}, `пусто ${i}`), { gates } = next({ ...s, turned: i % 8, stood: i % 8 }).arch!, homes = new Set(chain.map(([, , sector]) => (sector - 1 + (i % 8)) % 8))
    const open = Array.from({ length: 8 }, (_, p) => p).filter((p) => Math.abs((p + 0.5) * 45 - 180) > 25 && !s.arch!.gates.some((g) => g.place === p) && !homes.has(p))
    if (open.length) assert.ok(!homes.has(gates[0]!.place), `зерно ${i}: ${gates.map((g) => g.place)}, пусто ${open}`)
  }
})

test('арки приходят по одной: пока игрок знает один бонус, арка одна', () => {
  const list = walk(fresh({ bonuses: ['coins'], laterBonuses: [{ bonus: 'again', hour: 2 }] }), 4), kinds = list.map((s) => s.arch!.gates.map((g) => g.bonus).sort().join())
  assert.deepEqual(list.map((s) => s.hour), [1, 1, 1, 2, 2])
  assert.deepEqual(kinds, ['coins', 'coins', 'coins', 'again,coins', 'again,coins'])
})

test('кто знает прежнюю арку, тоже сначала видит одну', () => {
  assert.deepEqual(walk(fresh({ secondGate: 2 }), 4).map((s) => s.arch!.gates.length), [1, 1, 1, 2, 2])
})

test('новый вид висит на первом же ходу своего раунда, и журнал о нём говорит', () => {
  let s: RunState = fresh({ bonuses: ['coins', 'again'], laterBonuses: [{ bonus: 'chime', hour: 2 }] })
  for (let i = 0; i < 2; i++) s = next(s)
  const r = core.apply({ ...s, coins: 1e6 }, { type: 'launch' })
  assert.ok(r.ok)
  let x = r
  while (x.state.phase === 'choice') { const y = core.apply(x.state, { type: 'choose', option: x.state.choices[0]!.type === 'fork' ? 0 : -1 }); assert.ok(y.ok); x = y }
  const e = x.log.events.find((y) => y.type === 'gates')
  assert.ok(e?.type === 'gates' && e.fresh === 'chime' && e.gates.some((g) => g.bonus === 'chime'))
  assert.deepEqual(e.gates, x.state.arch!.gates)
})

test('арка приходит посреди забега и не ждёт пружины', () => {
  const systems = everything.systems.filter((x) => x !== 'spin' && x !== 'coils' && x !== 'forks' && x !== 'gifts' && x !== 'gears')
  let s = core.start(setup({ tower: 'kitchen', open: { ...everything, systems, later: [{ system: 'spin', hour: 2 }] } })).state
  assert.deepEqual([s.arch, why(s, 1)], [undefined, 'notNow'])
  for (let i = 0; i < 3; i++) s = next(s)
  assert.deepEqual([s.hour, s.coils, s.arch!.gates.length, why(s, 1)], [2, 0, 2, null])
})

test('уровень не висит, когда расти некому', () => {
  let s: RunState = under(fresh({ bonuses: ['star', 'coins'] }), [1, 'coins'])
  s = { ...s, rings: s.rings.map((r) => r.map((b) => b && { ...b, level: 3 as const })) }
  for (let i = 0; i < 6; i++) { s = next(s); assert.ok(s.arch!.gates.every((g) => g.bonus !== 'star')) }
})

test('на вокзале арка стоит над двумя узкими секторами, и город крутится по два', () => {
  const s = under(town([['field', 1, 3], ['market', 1, 4], ['house', 1, 20]], { tower: 'station' }), [5, 'again'])
  assert.deepEqual([why(s, 1), why(s, 2)], ['badTarget', null])
  assert.deepEqual(lit(next(turn(s, 2))), ['3 again', '4 again'])
  // Звон вырастает один раз на двоих, а не в каждом узком секторе, и во втором, если первый пуст.
  const chime = (...plots: Plot[]) => core.forecast(under(town(plots, { tower: 'station' }), [3, 'chime'])).chime
  assert.deepEqual([chime(['chapel', 1, 3], ['chapel', 1, 4]), chime(['chapel', 1, 4])], [3, 2.5])
})

test('серебряные часы и знак едут вместе со своим сектором города', () => {
  const s = turn({ ...city(), built: 0, offers: [{ id: 'fountain', sector: 3 }, null, null], signs: signsAt(8, { 7: 'golden' }) }, 1)
  const build = (sector: number) => core.apply(s, { type: 'build', offer: 0, at: { ring: 0, sector } })
  assert.deepEqual([build(3).ok, build(6).ok], [true, false])
  // Знак лежит на седьмом секторе города, там, где рынок, а не на седьмом месте обода.
  assert.ok(coins(s) > coins({ ...s, signs: s.signs.map(() => null) }))
  assert.equal(coins(s), coins({ ...turn(s, -1) }))
})

test('журнал: поворот, ход стрелки по ободу и новые арки', () => {
  const r = core.apply(city([1, 'coins']), { type: 'spin', to: 2 })
  assert.ok(r.ok)
  assert.deepEqual(r.log.events.map(({ t: _, ...e }) => e), [{ type: 'spun', from: 0, to: 2 }])
  const l = core.apply(r.state, { type: 'launch' })
  assert.ok(l.ok)
  // Стрелка идёт по местам обода, а участок в событии это участок города.
  assert.deepEqual(l.log.events.flatMap((e) => (e.type === 'hand' ? [e.to] : [])), [0, 1, 2, 3, 4, 5, 6, 7, 8])
  const first = l.log.events.find((e) => e.type === 'activate')
  assert.ok(first?.type === 'activate' && first.at.sector === 6)
  assert.ok(l.log.events.some((e) => e.type === 'gates' && e.gates.length === 2))
})
