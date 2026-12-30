import assert from 'node:assert/strict'
import { test } from 'node:test'
import { acquaintance, buildings, gears, openings, startCoils, towers, wheels } from '../src/content/index.ts'
import { core, signLayouts } from '../src/core/index.ts'
import { adopt, buyWheel, canBuy, finishRun, firstRun, fresh, nextTower, remember, unlocked } from '../src/core/profile.ts'
import { strangers } from '../src/core/draw.ts'
import { rubies } from '../src/core/run.ts'
import { int, makeRng, pick, type RngState } from '../src/core/rng.ts'
import type { Basket, Choice, Command, Log, Profile, RunSetup, RunState } from '../src/core/types.ts'
import { everything, run, setup, shaft, systems, town } from './kit.ts'

const freeze = <T>(x: T): T => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(freeze) } return x }
const refusal = (s: RunState, c: Command) => { const r = core.apply(s, c); return r.ok ? 'ok' : r.why }
const rich = (s: RunState): RunState => ({ ...s, coins: 1e6 })
const def = (id: string) => buildings.find((b) => b.id === id)!
const size = (b: Basket) => Object.values(b).reduce((a, n) => a + n, 0)

// ── случайный игрок ──
function anything(r: RngState, s: RunState): Command {
  const at = () => ({ ring: int(r, 0, s.rings.length - 1), sector: int(r, 0, s.rings[0]!.length - 1) })
  if (s.phase === 'choice') return pick<Command>(r, [{ type: 'choose', option: int(r, -1, 2), at: at(), sector: int(r, 0, s.signs.length - 1) }])
  const offer = int(r, 0, 2), o = s.offers[offer]
  return pick<Command>(r, [
    { type: 'build', offer, at: { ring: int(r, 0, s.rings.length - 1), sector: o?.sector ?? at().sector } }, { type: 'build', offer: 'pocket', at: at() },
    { type: 'build', offer, at: at() }, { type: 'stash', offer }, { type: 'spin', to: at().sector }, { type: 'spin', to: at().sector }, { type: 'refresh' }, { type: 'restock' },
    { type: 'demolish', at: at() }, { type: 'buyGear', item: int(r, 0, 3) }, { type: 'buyGear', item: int(r, 0, 3), slot: int(r, 0, 5) }, { type: 'moveGear', from: int(r, 0, 5), to: int(r, 0, 5) },
    { type: 'launch' }, { type: 'launch' }, { type: 'launch' }, { type: 'payEarly' },
  ])
}

function sound(s: RunState) {
  const rules = core.rules(s), all = s.rings.flat().flatMap((b) => (b ? [b] : [])), uids = [...all, ...s.shaft].map((x) => x.uid)
  assert.equal(new Set(uids).size, uids.length, 'номера повторяются')
  assert.ok(uids.every((u) => u < s.nextUid))
  assert.ok(Number.isInteger(s.coins) && s.coins >= 0 && Number.isInteger(s.coils) && s.coils >= 0, `монеты ${s.coins}, витки ${s.coils}`)
  assert.ok(size(s.kept) >= 0 && Object.values(s.kept).every((n) => Number.isInteger(n) && n! > 0))
  assert.ok(all.every((b) => b.level >= 1 && b.level <= 3 && Number.isInteger(b.growth) && b.growth >= 0))
  for (const b of all) if (def(b.id).rarity === 'gold') assert.equal(all.filter((x) => x.id === b.id).length, 1, b.id)
  assert.ok(s.shaft.length <= rules.gearSlots && new Set(s.shaft.map((g) => g.id)).size === s.shaft.length)
  assert.ok(s.stand.length <= rules.standSize)
  assert.equal(new Set(s.offers.flatMap((o) => (o ? [o.id] : []))).size, s.offers.filter(Boolean).length)
  assert.ok(s.built <= rules.builds && s.turn >= 1 && s.turn <= rules.turnsPerHour)
  assert.equal(s.phase === 'choice', s.choices.length > 0)
}

/** Журнал сходится сам с собой: по нему идут счётчики, сцена и звук. */
function tells(log: Log, before: RunState, max: number) {
  let t = 0, total = 0, chime: number | null = null, order = 0, coils = before.coils
  for (const e of log.events) {
    assert.ok(e.t >= t - 1e-9 && e.t <= log.duration + 1e-9, `${e.type}: время идёт назад`)
    t = e.t
    if (log.beat) { const n = e.t / (log.beat / 8); assert.ok(Math.abs(n - Math.round(n)) < 1e-6, 'мимо восьмой доли') }
    if (e.type === 'start') chime = e.chime
    if (e.type === 'chime') { assert.equal(e.before, chime); chime = e.after }
    if (e.type === 'coins') { total += e.amount; assert.equal(e.total, total); assert.equal(e.chime, chime); assert.equal(e.amount, Math.floor(e.base * e.chime + 1e-6)) }
    if (e.type === 'activate') assert.equal(e.order, ++order)
    if (e.type === 'noon') assert.equal(e.coins, total)
    if (e.type === 'coils') { coils += e.amount; assert.equal(e.total, coils) }
    if ('basket' in e) assert.ok(size(e.basket) <= max && Object.values(e.basket).every((n) => n! > 0), 'корзина')
  }
}

test('2000 случайных команд не ломают правил, прогноз равен обороту, состояние переживает JSON', () => {
  const r = makeRng('random')
  let legal = 0, launches = 0, wins = 0
  for (let game = 0; legal < 2000; game++) {
    const features = ['pocket', 'wideStand', 'firstGear', 'freeLook'] as const
    const guilds = pick(r, [['bakers', 'ringers'], ['clockmakers', 'gardeners'], ['gardeners', 'ringers'], ['bakers', 'clockmakers']] as const)
    let s = core.start(setup({ seed: `g${game}`, tower: pick(r, towers).id, hand: pick(r, ['hour', 'minute', 'heavy', 'lame', 'reverse', 'generous'] as const), guilds, open: { ...everything, features } })).state
    sound(s)
    for (let i = 0; i < 1500 && s.phase !== 'won' && s.phase !== 'lost' && legal < 2000; i++) {
      // Наугад до последнего часа не дойти, поэтому монеты на плату иногда приходят сами.
      if (s.phase === 'build' && int(r, 0, 9) < 8) s = { ...s, coins: Math.max(s.coins, s.plan.payment) }
      const c = anything(r, s), text = JSON.stringify(s), out = core.apply(freeze(s), c)
      assert.equal(JSON.stringify(s), text, `${c.type} изменил переданное состояние`)
      if (!out.ok) continue
      legal++
      sound(out.state)
      tells(out.log, s, core.rules(s).basketMax)
      if (c.type === 'launch') {
        launches++
        const f = core.forecast(s), noon = out.log.events.find((e) => e.type === 'noon')!
        assert.equal(f.coins, noon.coins)
        assert.deepEqual(f.wasted, noon.wasted)
        assert.deepEqual(f.log.events, out.log.events.slice(0, f.log.events.length))
        assert.equal(f.steps.length, f.log.events.filter((e) => e.type === 'activate').length)
      }
      assert.deepEqual(core.apply(JSON.parse(text), c), out)
      s = out.state
    }
    if (s.phase === 'won') wins++
  }
  assert.ok(launches > 200 && wins > 0, `оборотов ${launches}, побед ${wins}`)
})

test('одинаковое зерно и команды дают одинаковый забег', () => {
  const play = (seed: string) => {
    const r = makeRng('same')
    let s = core.start(setup({ seed })).state
    for (let i = 0; i < 400; i++) { const out = core.apply(s.phase === 'build' ? rich(s) : s, anything(r, s)); if (out.ok) s = out.state }
    return s
  }
  assert.deepEqual(play('a'), play('a'))
  assert.notDeepEqual(play('a').offers, play('b').offers)
})

test('preview не меняет состояние и показывает разницу', () => {
  const s = freeze(town([['field', 1, 1], ['market', 1, 5], ['alarm', 1, 3]], {}, { built: 0, offers: [{ id: 'mill', sector: null }, { id: 'fair', sector: 6 }, null], coils: 1 })), text = JSON.stringify(s)
  const build = { type: 'build', offer: 0, at: { ring: 0, sector: 1 } } as const, p = core.preview(s, [build])
  assert.ok(p.ok)
  // Витка за безделье больше нет, зато мельница утроила цену зерна.
  assert.deepEqual([p.diff, p.coils, p.uid, p.gains], [core.forecast(run(s, build)).coins - core.forecast(s).coins, 0, 4, { 2: p.diff }])
  assert.ok(p.diff > 0)
  // Поворот ничего не стоит и примеряется вместе с постройкой.
  const near = { type: 'spin', to: 1 } as const, both = core.preview(s, [build, near])
  assert.ok(both.ok && both.coils === 0 && both.forecast.coins === core.forecast(run(s, build, near)).coins)
  const alarm = core.preview({ ...s, offers: [{ id: 'alarm', sector: null }] }, [{ ...build, at: { ring: 0, sector: 3 } }])
  assert.ok(alarm.ok && alarm.launches[0] === 2)
  assert.equal(JSON.stringify(s), text)
})

test('отказы', () => {
  const s = town([['field', 1, 1], ['oven', 1, 2], ['house', 1, 3, 3]], {}, { built: 0, coils: 0, offers: [{ id: 'field', sector: null }, { id: 'oven', sector: 4 }, { id: 'house', sector: null }] })
  const build = (offer: number | 'pocket', sector: number): Command => ({ type: 'build', offer, at: { ring: 0, sector } })
  assert.equal(refusal(s, build(0, 1)), 'cellTaken')
  assert.equal(refusal(s, build(0, 0)), 'ok')
  assert.equal(refusal(s, build(1, 4)), 'onlyOne')
  assert.equal(refusal(s, build(1, 1)), 'ok') // улучшение не ждёт своего сектора
  assert.equal(refusal(s, build(2, 2)), 'topLevel')
  assert.equal(refusal(s, build('pocket', 5)), 'noOffer')
  assert.equal(refusal({ ...s, offers: [{ id: 'fair', sector: 4 }] }, build(0, 5)), 'wrongTime')
  assert.equal(refusal({ ...s, pocket: 'fair' }, build('pocket', 5)), 'ok')
  assert.equal(refusal({ ...s, built: 1 }, build(0, 5)), 'noBuildsLeft')
  assert.equal(refusal(s, { type: 'spin', to: 12 }), 'badTarget')
  assert.equal(refusal(s, { type: 'demolish', at: { ring: 2, sector: 0 } }), 'cellEmpty')
  assert.equal(refusal(s, { type: 'payEarly' }), 'noCoins')
  assert.equal(refusal(s, { type: 'choose', option: 0 }), 'notNow')
  assert.equal(refusal({ ...s, shaft: shaft('oil', 'fork', 'loupe', 'can', 'gong'), coils: 9, stand: [{ id: 'broom', price: 4 }] }, { type: 'buyGear', item: 0 }), 'shaftFull')
})

test('цены: обновления, шестерни, лишние витки', () => {
  let s = town([['house', 1, 1]], {}, { built: 0, coils: 10, stand: [{ id: 'broom', price: 4 }] })
  s = run(s, { type: 'refresh' }, { type: 'refresh' })
  assert.equal(s.coils, 7)
  s = run(s, { type: 'buyGear', item: 0 })
  assert.equal(s.coils, 3)
  assert.equal(run(s, { type: 'launch' }).coils, 3 + 1 + core.rules(s).coilsPerTurn) // виток за ход без стройки и новый ход
  assert.equal(run({ ...s, coils: 14 }, { type: 'launch' }).coils, 14)
})

test('за витки приходит другое: и на подносе, и на витрине', () => {
  // Новичок в первой ратуше знает меньше всего: шесть зданий урока, а на поднос ложится четыре. Приходят все, кого ещё не было, и только потом прежние.
  const p = finishRun(fresh(), { ...core.start(firstRun('x')).state, phase: 'won' }).profile, ids = (s: RunState) => s.offers.map((o) => o!.id)
  for (let i = 0; i < 40; i++) {
    let s: RunState = { ...core.start(setup({ seed: `o${i}`, guilds: ['bakers', 'bakers'], open: { ...unlocked(p).open, calm: true, systems: ['coils'], later: [] }, flow: undefined })).state, coils: 10 }
    for (let turn = 0; turn < 2; turn++) {
      const first = ids(s), one = run(s, { type: 'refresh' }), two = run(one, { type: 'refresh' })
      assert.ok(first.length === 4 && ids(one).filter((id) => first.includes(id)).length === 2, `${first} → ${ids(one)}`)
      assert.ok(new Set(ids(two)).size === 4 && ids(two).some((id) => !ids(one).includes(id)), `${ids(one)} → ${ids(two)}`)
      s = { ...run(s, { type: 'launch' }), coils: 10 }
      assert.deepEqual(s.passed, [])
    }
  }
  // Витрина: другие шестерни, каждое следующее обновление за раунд дороже.
  let s: RunState = core.start(setup({ guilds: ['ringers', 'gardeners'], open: { ...everything, systems: systems.filter((x) => x !== 'forks' && x !== 'special') } })).state
  assert.equal(refusal({ ...s, coils: 9 }, { type: 'restock' }), 'noOffer')
  while (s.hour < 2) { s = run(rich(s), s.phase === 'choice' ? { type: 'choose', option: -1 } : { type: 'launch' }) }
  s = { ...s, coils: 20 }
  const seen = s.stand.map((x) => x.id), fresh1 = run(s, { type: 'restock' }), fresh2 = run(fresh1, { type: 'restock' })
  assert.deepEqual([fresh1.coils - s.coils, fresh2.coils - fresh1.coils], [-1, -2])
  assert.ok(fresh1.stand.length === 2 && fresh1.stand.every((x) => !seen.includes(x.id) && !x.sold) && fresh2.stand.every((x) => !seen.includes(x.id) && !fresh1.stand.some((y) => y.id === x.id)))
  assert.equal(refusal({ ...fresh2, coils: 2 }, { type: 'restock' }), 'noCoils')
})

/** Ратуша с витриной из двух шестерён и таким валом. */
const shop = (gears: string[], more: Partial<RunState> = {}) => town([['house', 1, 1]], {}, { coils: 9, shaft: shaft(...gears), nextUid: 990, stand: [{ id: 'broom', price: 4 }, { id: 'gong', price: 6 }], ...more })

test('за приезд витрины покупают одну шестерню, и обновить её после покупки нельзя', () => {
  const s = run(shop([]), { type: 'buyGear', item: 0 })
  assert.deepEqual([s.shaft.map((g) => g.id), s.coils], [['broom'], 5])
  assert.deepEqual([refusal({ ...s, coils: 9 }, { type: 'buyGear', item: 1 }), refusal(s, { type: 'restock' })], ['oneGear', 'oneGear'])
})

test('на полном валу новая шестерня встаёт на место старой, а половина цены старой идёт в зачёт', () => {
  const full = shop(['oil', 'fork', 'can', 'loupe', 'scales'], { coils: 1 })
  assert.equal(refusal(full, { type: 'buyGear', item: 0 }), 'shaftFull')
  // Метёлка стоит 4, за Лейку вернут 3.
  const s = core.apply(full, { type: 'buyGear', item: 0, slot: 2 })
  assert.ok(s.ok)
  assert.deepEqual([s.state.shaft.map((g) => g.id), s.state.coils], [['oil', 'fork', 'broom', 'loupe', 'scales'], 0])
  assert.deepEqual(s.log.events.flatMap((e) => (e.type === 'gearRemoved' || e.type === 'gearAdded' ? [`${e.type} ${e.gear.id} ${e.slot}`] : [])), ['gearRemoved can 2', 'gearAdded broom 2'])
  assert.deepEqual([refusal(full, { type: 'buyGear', item: 0, slot: 0 }), refusal(full, { type: 'buyGear', item: 0, slot: 5 })], ['noCoils', 'badTarget'])
  // Пока место есть, менять нечего.
  assert.equal(refusal(shop(['oil']), { type: 'buyGear', item: 0, slot: 0 }), 'badTarget')
})

test('на полном валу вместо шестерни в подарок приходит мастер', () => {
  const plan = { payment: 1, rules: [], reward: 'gear' as const }, paid = (gears: string[]) => run(shop(gears, { turn: 3, coins: 1e6, plan }), { type: 'launch' }).choices[0]
  assert.equal(paid(['oil'])!.type, 'gear')
  assert.deepEqual(paid(['oil', 'fork', 'can', 'loupe', 'scales']), { type: 'master', instead: true })
})

test('шестерня для одного вида зданий приходит вчетверо реже, пока таких зданий в городе нет', () => {
  // Лейка поливает сады. Сколько раз из тысячи её покажет витрина.
  const often = (home: 'house' | 'field') => {
    let n = 0
    for (let i = 0; i < 1000; i++) { const s = { ...town([[home, 1, 1]], { seed: `лейка ${i}`, guilds: ['bakers', 'bakers'], open: { ...everything, gears: ['can', 'gong', 'moneybox', 'knocker', 'compass', 'mug', 'bottom', 'mirror', 'ratchet'], systems: ['coils', 'gears'] } }), turn: 3, coins: 1e6 }; if (run(s, { type: 'launch' }).stand.some((x) => x.id === 'can')) n++ }
    return n
  }
  const rare = often('house'), usual = often('field')
  assert.ok(rare > 0 && usual > rare * 2.5 && usual < rare * 6, `без сада ${rare}, с садом ${usual}`)
  // Кого просит шестерня, тот в игре есть.
  const kinds = new Set<string>(['hand', ...buildings.flatMap((b) => [b.kind, b.guild ?? 'house'])])
  for (const g of gears) assert.ok(!g.wants || kinds.has(g.wants), g.id)
})

/** Забег, каким его сохранила прошлая версия: арка с бонусами по бокам двенадцати и ступень. first: ещё раньше, когда ни темпа, ни целей забег не помнил. */
function saved(s: RunState, more: { step?: number; first?: true; under?: number; lit?: { sector: number; bonus: string }[] } = {}): RunState {
  const { edition: _, flow, goals, ...plain } = s.setup, { turned: __, stood: ___, arch, ...rest } = s
  return JSON.parse(JSON.stringify({
    ...rest, rotations: more.under === undefined ? 0 : 1, setup: { ...plain, step: more.step ?? 0, ...(!more.first && { flow, goals }) },
    ...(arch && { arch: { left: 'coins', right: 'again', under: more.under ?? null, lit: more.lit ?? [], used: (more.lit ?? []).map((x) => x.sector), bag: [], rng: arch.rng } }),
  })) as RunState
}

test('забег первого издания доигрывается в своём темпе: три хода по одному зданию и прежние цели', () => {
  const p = finishRun(fresh(), { ...core.start(firstRun('x')).state, phase: 'won' }).profile, old = (more: Partial<RunSetup>) => core.adopt(saved(core.start(setup(more)).state, { first: true }))
  const mid = old({ open: { ...unlocked(p).open, calm: true } }), r = core.rules(mid)
  assert.deepEqual([r.turnsPerHour, r.builds, r.offers, mid.setup.goals], [3, 1, 3, [20, 85, 350, 680, 1250, 2200, 3800, 6200]])
  // Третий ход, подарок и развилка: раунд всё ещё из трёх ходов, а следующая цель прежняя.
  let s = old({ tower: 'station' })
  const goals = [40, 180, 500, 1300, 2600, 5500, 9200, 14600, 21600, 31500, 41000, 48500], turns: number[] = [], plain: number[] = []
  while (s.phase !== 'won') {
    if (s.phase === 'choice') { s = run(s, { type: 'choose', option: s.choices[0]!.type === 'fork' ? 0 : -1 }); continue }
    turns[s.hour] = s.turn
    if (!s.plan.rules.length && s.plan.payment !== goals[s.hour - 1]) plain.push(s.hour)
    // Переведённый забег второй раз не меняется.
    assert.equal(core.adopt(s), s)
    s = run(rich(s), { type: 'launch' })
  }
  assert.deepEqual([plain, turns.slice(1).filter((n) => n !== 3).length <= 3], [[], true])
  // Щедрая стрелка поднимала цель вдвое: так и осталось.
  assert.equal(core.start({ ...old({ hand: 'generous' }).setup }).state.road[0]!.payment, 80)
  // Новый забег запоминает темп башни: следующая версия игры его не поменяет.
  for (const { id, flow, payments } of towers) {
    const s = core.start(setup({ tower: id, flow: undefined })).state, now = core.rules(s)
    assert.deepEqual([now.turnsPerHour, now.builds, s.offers.length, s.setup.goals], [flow.turns, flow.builds, flow.offers, payments], id)
  }
})

test('забег прошлого издания продолжается с того же места, но уже с новой аркой', () => {
  const blank = core.start(setup()).state.stats, now = town([['house', 1, 7], ['field', 1, 1]], { flow: undefined }, { hour: 4, turn: 2, coins: 30, coils: 6, stats: { ...blank, hoursPaid: 3 } }), was = saved(now, { under: 6, lit: [{ sector: 6, bonus: 'coins' }] }), s = core.adopt(was)
  assert.deepEqual([s.rings, s.offers, s.coins, s.coils, s.hour, s.turn, s.taken], [was.rings, was.offers, 30, 6, 4, 2, was.taken])
  // Город встал прямо, взятый бонус горит, арка сначала одна, вторая придёт через раунд.
  assert.deepEqual([s.turned, s.arch!.lit, s.arch!.gates.length, s.setup.open.secondGate], [0, [{ sector: 6, bonus: 'coins' }], 1, 6])
  assert.ok(core.forecast(run(s, { type: 'spin', to: 3 })).coins >= 0)
  let x = s
  const gates: number[] = []
  while (x.hour < 7) { if (x.phase === 'choice') { x = run(x, { type: 'choose', option: x.choices[0]!.type === 'fork' ? 0 : -1 }); continue } gates[x.hour] = x.arch!.gates.length; x = run(rich(x), { type: 'launch' }) }
  assert.deepEqual(gates.slice(4), [1, 1, 2])
  // Сохранили посреди выбора: арки встанут, когда раунд начнётся, а награда на полном валу станет мастером.
  const choice = (gears: string[]) => core.adopt(saved({ ...now, phase: 'choice', shaft: shaft(...gears), nextUid: 990, choices: [{ type: 'gear', options: ['broom', 'gong'] }] }))
  assert.deepEqual([choice(['oil']).choices[0]!.type, choice(['oil']).arch!.gates, choice(['oil', 'fork', 'can', 'loupe', 'scales']).choices[0]], ['gear', [], { type: 'master', instead: true }])
})

test('забег на ступени идёт по обычным правилам, и цель начатого забега никогда не растёт', () => {
  const { payments } = towers.find((t) => t.id === 'station')!, base = core.start(setup({ tower: 'station', flow: undefined })).state, at = (s: RunState) => [s.plan, ...s.road].map((h) => h?.payment)
  // Четвёртая ступень поднимала цели на 15 и ещё на 25 процентов.
  const step = saved({ ...base, plan: { ...base.plan, payment: Math.round(base.plan.payment * 1.44) }, road: base.road.map((h) => h && { ...h, payment: Math.round(h.payment * 1.44) }) }, { step: 4 })
  const s = core.adopt(step)
  assert.deepEqual(at(s), at(base))
  assert.ok(!('step' in s.setup) && !s.setup.open.systems.includes('steps' as never) && core.rules(s).coilsMax === 10)
  // Прежние цели ниже нынешних: забег доигрывают по ним.
  const low = payments.map((n) => Math.round(n / 2)), kind = core.adopt(saved({ ...base, setup: { ...base.setup, goals: low }, plan: { ...base.plan, payment: low[0]! }, road: base.road.map((h, i) => h && { ...h, payment: low[i]! }) }))
  assert.deepEqual([kind.setup.goals, kind.plan.payment, kind.road[0]!.payment], [low, low[0], low[0]])
})

test('показ: новости рассказывают, знакомое проезжают, а монеты сходятся с суммой хода', () => {
  let s: RunState = core.start(setup({ open: { ...everything, systems: ['growth'] }, flow: undefined })).state
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 2; k++) {
      const all = s.offers.flatMap((o, offer) => (o ? s.rings.flatMap((r, ring) => r.flatMap((b, sector) => (b ? [] : [{ type: 'build' as const, offer, at: { ring, sector } }]))) : []))
      const ok = all.find((c) => core.apply(s, c).ok)
      if (ok) s = run(s, ok)
    }
    const r = core.apply(rich(s), { type: 'launch', slow: true }), fast = core.apply(rich(s), { type: 'launch' })
    assert.ok(r.ok && fast.ok)
    const acts = r.log.events.flatMap((e) => (e.type === 'activate' ? [e] : [])), told = acts.filter((e) => e.told), noon = r.log.events.find((e) => e.type === 'noon')!
    const coins = r.log.events.reduce((n, e) => n + (e.type === 'coins' ? e.amount : 0), 0)
    assert.equal(coins, (noon as { coins: number }).coins)
    // Рассказывают новые здания, ещё не больше двух и главная продажа, каждому хватает времени. На быстрой скорости не рассказывает никто.
    if (i) assert.ok(told.length <= 5 && told.length >= 1, `ход ${i + 1}: ${told.length} из ${acts.length}`)
    assert.ok(told.every((e) => e.span > (e.by === 'hand' ? 0.59 : 0.39)) && acts.every((e) => e.told || e.span < 0.151), JSON.stringify(acts.map((e) => [e.told, e.by, e.span])))
    assert.ok(fast.log.events.every((e) => e.type !== 'activate' || !e.told) && fast.log.duration < r.log.duration)
    assert.deepEqual(fast.state, r.state)
    s = r.state
    while (s.phase === 'choice') s = run(s, { type: 'choose', option: -1 })
  }
  // В уроке рассказывает каждое здание.
  const lesson = run(core.start(firstRun('x')).state, { type: 'build', offer: 0, at: { ring: 0, sector: 0 } }), first = core.apply(lesson, { type: 'launch', slow: true })
  assert.ok(first.ok && first.log.events.every((e) => e.type !== 'activate' || e.told))
})

test('раунд с первого хода: город и покупки те же, здания другие, новое здание раунда на месте', () => {
  const p = finishRun(fresh(), { ...core.start(firstRun('x')).state, phase: 'won' }).profile, start = newcomer(p).rounds[3]!
  const again = ['а', 'б', 'в'].map((seed) => core.rewind(start, seed)), same = ({ offers: _, passed: __, rng: { offers: ___, ...rng }, ...s }: RunState) => ({ ...s, rng })
  for (const s of again) { assert.deepEqual(same(s), same(start)); assert.equal(s.offers[0]!.id, start.offers[0]!.id) }
  assert.ok(new Set(again.map((s) => JSON.stringify(s.offers))).size > 1)
  // В уроке здания заданы заранее.
  const lesson = core.start(firstRun('x')).state
  assert.equal(core.rewind(lesson, 'а'), lesson)
})

test('плата, досрочная плата, награда, развилка, новый час', () => {
  const s = core.start(setup()).state
  assert.equal(s.plan.reward, 'blueprint')
  const early = run({ ...s, turn: 2, revolution: 2, coins: s.plan.payment, coils: 9 }, { type: 'payEarly' })
  assert.equal(early.coils, 9 + 12)
  assert.deepEqual(early.choices.map((c) => c.type), ['blueprint', 'fork'])
  const fork = run(early, { type: 'choose', option: 0, at: { ring: 2, sector: 0 } })
  assert.equal(fork.rings[2]![0]?.id, (early.choices[0] as Extract<Choice, { type: 'blueprint' }>).options[0])
  assert.equal(refusal(fork, { type: 'choose', option: -1 }), 'badTarget')
  const [easy, hard] = (fork.choices[0] as Extract<RunState['choices'][number], { type: 'fork' }>).options
  assert.deepEqual([easy.rules.length, hard.rules.length], [0, 1])
  const next = run(fork, { type: 'choose', option: 1 })
  assert.deepEqual([next.phase, next.hour, next.turn, next.coins, next.plan], ['build', 2, 1, 0, hard])
  assert.equal(next.coils, 21) // запас сверх предела не сгорает и не растёт

  const lost = run({ ...town([]), turn: 3 }, { type: 'launch' })
  assert.equal(lost.phase, 'lost')
  const saved = run({ ...town([]), turn: 3, shaft: shaft('fuse') }, { type: 'launch' })
  assert.deepEqual([saved.phase, saved.turn, saved.shaft.length], ['build', 3, 0])
  assert.equal(run(saved, { type: 'launch' }).phase, 'lost')
  const won = run(rich({ ...town([]), hour: 8, turn: 3 }), { type: 'launch' })
  assert.equal(won.phase, 'won')
  assert.equal(refusal(won, { type: 'launch' }), 'notNow')
})

test('награды ставятся в город, примерка чертежа и знака не двигает забег', () => {
  const wait = (choice: RunState['choices'][number]): RunState => ({ ...town([['house', 1, 1], ['market', 1, 3]]), phase: 'choice', choices: [choice], stats: { ...core.start(setup()).state.stats, hoursPaid: 1 }, road: core.start(setup()).state.road.map((p) => p ?? { payment: 70, rules: [], reward: 'gear' }) })
  const at = { ring: 0, sector: 0 }
  const blueprint = wait({ type: 'blueprint', options: ['fair', 'fountain', 'theatre'] })
  const p = core.preview(blueprint, [{ type: 'choose', option: 1, at: { ring: 1, sector: 5 } }])
  assert.ok(p.ok && p.uid === 3)
  assert.deepEqual(core.preview(blueprint, [{ type: 'choose', option: 1, at }]), { ok: false, why: 'cellTaken' })
  assert.equal(run(blueprint, { type: 'choose', option: 1, at: { ring: 1, sector: 5 } }).rings[1]![5]!.id, 'fountain')
  const master = wait({ type: 'master' }), up = core.preview(master, [{ type: 'choose', option: 0, at }])
  assert.ok(up.ok && up.diff === 2)
  assert.equal(run(master, { type: 'choose', option: 0, at }).rings[0]![0]!.level, 2)
  const sign = wait({ type: 'sign', options: ['double'] }), twice = core.preview(sign, [{ type: 'choose', option: 0, sector: 0 }])
  assert.ok(twice.ok && twice.diff === 2)
  assert.equal(run(sign, { type: 'choose', option: 0, sector: 0 }).signs[0], 'double')
  assert.equal(run(sign, { type: 'choose', option: -1 }).hour, 2)
})

test('дорога: постоянные особые часы известны сразу, правила не повторяются', () => {
  for (let i = 0; i < 60; i++) {
    const { state } = core.start(setup({ seed: `d${i}`, tower: 'station' }))
    const [a, b, c] = [3, 7, 11].map((h) => state.road[h]!)
    assert.deepEqual([a!.rules.length, b!.rules.length, c!.rules.length, c!.reward], [1, 1, 1, null])
    assert.ok(a!.rules[0] !== b!.rules[0] && b!.rules[0] !== c!.rules[0])
    assert.equal(state.road.filter((h) => h).length, 4)
    assert.equal(state.road[0]!.payment, towers.find((t) => t.id === 'station')!.payments[0]!)
    assert.equal(state.signs.filter(Boolean).length, 8)
  }
  assert.deepEqual(core.start(setup()).state.signs, signLayouts(setup())[0])
})

test('системы открываются по одной', () => {
  const early = (...open: typeof systems) => core.start(setup({ open: { ...everything, systems: open } })).state
  assert.deepEqual(early('gifts', 'heart', 'silver', 'gears').road.map((h) => h!.reward), ['blueprint', 'gear', 'blueprint', 'gear', 'blueprint', 'gear', 'blueprint', null])
  const forks = early('gifts', 'heart', 'silver', 'gears', 'forks')
  assert.ok(forks.signs.every((x) => !x) && forks.road[3] === null)
  assert.equal(early().stand.length, 0)
})

/** Забег новичка с начала: что приходит, пока он дошёл до раунда hour. Плата всегда собрана. */
function newcomer(p = finishRun(fresh(), { ...core.start(firstRun('x')).state, phase: 'won' }).profile, tower: RunSetup['tower'] = 'townhall') {
  let s = core.start(setup({ tower, guilds: ['bakers', 'ringers'], open: unlocked(p).open, flow: undefined })).state
  const rounds: RunState[] = [s], logs: Log[] = []
  for (let guard = 0; s.phase !== 'won' && guard < 200; guard++) {
    const c: Command = s.phase === 'choice' ? { type: 'choose', option: s.choices[0]!.type === 'fork' ? 0 : -1 } : { type: 'launch' }, r = core.apply(s.phase === 'choice' ? s : rich(s), c)
    assert.ok(r.ok)
    s = r.state
    p = remember(p, s)
    if (s.phase !== 'won' && s.hour > rounds.length && s.phase === 'build') { rounds.push(s); logs.push(r.log) }
  }
  return { rounds, logs, end: finishRun(p, s) }
}

test('первая ратуша: системы приходят в свои раунды и сразу работают', () => {
  const { rounds, end } = newcomer(), names = rounds.map((s) => s.setup.open.systems)
  const came = names.map((list, i) => list.filter((x) => !(names[i - 1] ?? []).includes(x)))
  // В первом раунде новое одно: второе здание за ход.
  assert.deepEqual(came, [[], ['coils'], ['spin'], ['gifts'], [], ['growth'], ['gears'], []])
  assert.deepEqual([end.opened, end.profile.systems, end.profile.rubies], [['heart'], ['coils', 'spin', 'gifts', 'growth', 'gears', 'heart'], 5])
  assert.deepEqual([core.rules(rounds[0]!).turnsPerHour, core.rules(rounds[0]!).builds, rounds[0]!.offers.length], [2, 2, 4])
  // Подарок лежит за четвёртым раундом. Шестерни приходят под конец, поэтому в подарок этого забега не попадают.
  assert.deepEqual(rounds.map((s) => s.plan.reward), [null, null, null, ...Array<string>(4).fill('blueprint'), null])
  // Арка приходит одна и с монетами, вторую в пятом раунде приносит новый бонус.
  assert.deepEqual(rounds.map((s) => s.arch?.gates.map((g) => g.bonus).sort().join(' ')), [undefined, undefined, 'coins', 'coins', 'again coins', 'again coins', 'again coins', 'again coins'])
  assert.deepEqual([end.profile.bonuses, end.profile.gates], [['coins', 'again'], 2])
  // Поле стоит как посажено пять раундов, в шестом растёт каждый ход.
  const field = (s: RunState) => s.rings.flat().find((b) => b?.id === 'field')!.growth
  assert.deepEqual(rounds.map(field), [1, 1, 1, 1, 1, 1, 3, 5])
  // Пружина приходит заведённой: на первом ходу ровно стартовые витки, поэтому обновить поднос можно сразу.
  assert.deepEqual([rounds[0]!.coils, rounds[1]!.coils], [0, startCoils])
  assert.equal(run(rounds[1]!, { type: 'launch' }).coils, startCoils + 1 + core.rules(rounds[1]!).coilsPerTurn)
  // Витрина приезжает вместе с шестернями и дальше раз в два раунда.
  assert.deepEqual(rounds.map((s) => s.stand.length), [0, 0, 0, 0, 0, 0, 2, 0])
  // Серебро ждёт вокзала.
  assert.ok(rounds.every((s) => s.offers.every((o) => !o || def(o.id).rarity === 'copper')))
})

test('первым рубинам есть куда деться, и купленное играет уже в следующем забеге', () => {
  const p = newcomer().end.profile, can = wheels.filter((w) => canBuy(p, w.id) === 'yes'), one = (w: (typeof wheels)[number]) => w.opens
  assert.equal(p.rubies, 5)
  // Три разные покупки: гильдия, стрелка и шестерни. Серебряные здания ждут серебряных часов.
  assert.ok(can.some((w) => one(w).guilds) && can.some((w) => one(w).hands) && can.some((w) => one(w).gears), can.map((w) => w.id).join())
  assert.equal(canBuy(p, 'fairground'), 'system')
  const guild = unlocked(buyWheel(p, 'gardeners')), city = core.start(setup({ tower: 'station', guilds: ['bakers', 'gardeners'], open: guild.open })).state
  assert.deepEqual([guild.guilds, city.setup.guilds, city.rings.flat().some((b) => b?.id === 'bed')], [['bakers', 'ringers', 'gardeners'], ['bakers', 'gardeners'], true])
  assert.ok(unlocked(buyWheel(p, 'minute')).hands.includes('minute') && unlocked(buyWheel({ ...newcomer(p, 'station').end.profile, rubies: 9 }, 'fairground')).open.queue!.includes('fair'))
})

test('вокзал: вторая гильдия сразу, потом серебро, развилка, знаки и особые раунды, пройденное не меняется', () => {
  const { rounds, logs, end } = newcomer(newcomer().end.profile, 'station'), open = (s: RunState) => s.setup.open.systems
  assert.ok(open(rounds[0]!).includes('guilds') && rounds[0]!.setup.guilds[1] === 'ringers')
  assert.deepEqual(['silver', 'forks', 'signs', 'special'].map((x) => rounds.findIndex((s) => open(s).includes(x as (typeof systems)[number])) + 1), [2, 4, 6, 9])
  assert.deepEqual([core.rules(rounds[0]!).turnsPerHour, core.rules(rounds[0]!).builds, rounds[0]!.offers.length], [2, 3, 5])
  // Первое серебряное здание приходит вместе с серебром, бонусы арки в тихих третьем и пятом раундах.
  assert.equal(rounds[1]!.offers[0]!.id, 'canteen')
  const hangs = (s: RunState, bonus: string) => s.arch!.gates.some((g) => g.bonus === bonus)
  assert.ok(rounds.every((s, i) => s.arch!.gates.length === 2 && (i >= 2 || !hangs(s, 'chime')) && (i >= 4 || !hangs(s, 'star'))) && hangs(rounds[2]!, 'chime') && hangs(rounds[4]!, 'star'))
  // До развилки дорога известна вся, после неё впереди пусто. Прожитые раунды остались как были.
  assert.ok(rounds[2]!.road.every(Boolean) && rounds[3]!.road.slice(4, -1).every((h) => !h))
  for (const [i, s] of rounds.entries()) for (let k = 0; k < i; k++) assert.deepEqual(s.road[k], rounds[k]!.plan)
  // Особый раунд не сваливается на голову: нынешний остаётся обычным, а двенадцатый объявлен заранее.
  assert.deepEqual([rounds[8]!.plan.rules.length, rounds[8]!.road[11]!.rules.length, rounds[7]!.road[11]!.rules.length], [0, 1, 0])
  // Знаки ложатся на циферблат событиями.
  assert.ok(rounds[4]!.signs.every((x) => !x))
  assert.deepEqual(logs[4]!.events.flatMap((e) => (e.type === 'signPlaced' ? [e.sector] : [])), rounds[5]!.signs.flatMap((x, i) => (x ? [i] : [])))
  assert.deepEqual([end.opened, end.profile.systems.length], [[], openings.length])
})

test('плата первого знакомства держится весь забег, а кто знает всё, платит полную', () => {
  const town = towers.find((t) => t.id === 'townhall')!, { rounds } = newcomer()
  assert.deepEqual(rounds.map((s) => s.plan.payment), town.first)
  assert.deepEqual(rounds[7]!.road.map((h) => h!.payment), town.first)
  assert.deepEqual(core.start(setup({ open: { ...everything, systems: ['gifts'] } })).state.road.map((h) => h!.payment), town.payments)
})

test('брошенный забег ничего не теряет: неоткрытое придёт в следующем в свои раунды', () => {
  const p = finishRun(fresh(), { ...core.start(firstRun('x')).state, phase: 'won' }).profile
  const third = newcomer(p).rounds[2]!, quit = finishRun(remember(p, third), run(third, { type: 'surrender' }))
  assert.deepEqual([quit.opened, quit.profile.systems, quit.profile.bonuses], [[], ['coils', 'spin'], ['coins']])
  assert.deepEqual(unlocked(quit.profile).open.later, [{ system: 'gifts', hour: 4 }, { system: 'growth', hour: 6 }, { system: 'gears', hour: 7 }])
  assert.deepEqual([unlocked(quit.profile).open.bonuses, unlocked(quit.profile).open.laterBonuses], [['coins'], [{ bonus: 'again', hour: 5 }]])
  // На кухне всего четыре раунда: то, что не поместилось, ждёт следующего забега.
  assert.deepEqual(core.start(setup({ tower: 'kitchen', open: unlocked(quit.profile).open })).state.setup.open.later, [{ system: 'gifts', hour: 4 }])
  // Ключник даёт витки, поэтому ждёт обновления, а очередь из-за него не встаёт. Серебра в первой ратуше нет.
  const { coming } = strangers(core.start(setup({ open: unlocked(p).open })).state.setup), at = (id: string) => coming.indexOf(id) + 1
  assert.ok(coming.every(Boolean) && at('keymaker') === 3 && coming.every((id) => def(id!).rarity === 'copper'))
  // С первого спокойного раунда всё сдвигается на один. Сквер приходит уже после роста, о котором говорит его карточка.
  assert.deepEqual(strangers(core.start(setup({ open: { ...unlocked(p).open, calm: true } })).state.setup).coming, [null, 'tavern', 'barn', 'keymaker', 'bakeshop', 'pier', 'square', 'weighhouse'])
  // Кто знал пружину до забега, ключника ждать не заставляет.
  assert.equal(strangers(core.start(setup({ open: { ...unlocked({ ...p, systems }).open, queue: ['keymaker', 'post'] } })).state.setup).coming[0], 'keymaker')
})

test('новое здание уступает первый ход новой системе и бонусу арки', () => {
  const p = finishRun(fresh(), { ...core.start(firstRun('x')).state, phase: 'won' }).profile
  for (const seed of ['а', 'б', 'в']) {
    const wish = setup({ seed, guilds: ['bakers', 'bakers'], open: { ...unlocked(p).open, calm: true }, flow: undefined }), { coming } = strangers(core.start(wish).state.setup), came: string[] = []
    let s = core.start(wish).state
    while (s.phase !== 'won') {
      if (s.phase === 'choice') { s = run(s, { type: 'choose', option: -1 }); continue }
      const news = coming.indexOf(s.offers[0]!.id) === s.hour - 1
      if (news && !came.some((x) => x.startsWith(`${s.hour}:`))) came.push(`${s.hour}:${s.turn}`)
      // До своего хода новинка раунда не выпадает и случайно.
      if (s.turn === 1 && !news) assert.ok(!s.offers.some((o) => o!.id === coming[s.hour - 1]), `раунд ${s.hour}`)
      s = run(rich(s), { type: 'launch' })
    }
    // Обновить, арка, «ещё раз», рост и шестерни занимают первый ход, подарок приходит после раунда.
    assert.deepEqual(came, ['2:2', '3:2', '4:1', '5:2', '6:2', '7:2', '8:1'])
  }
})

test('закрытая система молчит', () => {
  const play = (...open: typeof systems) => core.start(setup({ guilds: ['ringers', 'gardeners'], open: { ...everything, systems: open } })).state
  const none = play(), all = { ...none, coils: 9 }, turn: Command = { type: 'spin', to: 1 }
  // Без пружины: ни запаса, ни прихода, ни мастера, ни рычага, а всё, что стоит витков, не работает.
  assert.deepEqual([none.coils, run(none, { type: 'launch' }).coils], [0, 0])
  for (const c of [turn, { type: 'refresh' }, { type: 'demolish', at: { ring: 0, sector: 1 } }, { type: 'hire', at: { ring: 0, sector: 1 } }, { type: 'crank' }, { type: 'payEarly' }] as const) assert.equal(refusal(rich({ ...all, hour: 5, turn: 3 }), c), 'notNow', c.type)
  const keymaker = { ...town([['keymaker', 1, 1]], { open: { ...everything, systems: [] } }), coils: 0 }
  assert.equal(run(keymaker, { type: 'launch' }).coils, 0)
  // Арка живёт без пружины, а пружина без арки.
  assert.deepEqual([refusal(play('coils'), { type: 'refresh' }), refusal(play('coils'), turn), refusal(play('spin'), turn)], ['ok', 'notNow', 'ok'])
  // Подарка нет: после платы сразу следующий раунд.
  assert.ok(none.road.every((h) => h!.reward === null))
  assert.deepEqual([run(rich({ ...none, turn: 3 }), { type: 'launch' }).phase, run(rich({ ...play('gifts'), turn: 3 }), { type: 'launch' }).choices.map((c) => c.type)], ['build', ['blueprint']])
  // Вторая гильдия закрыта: в забеге одни пекари.
  assert.deepEqual([none.setup.guilds, play('guilds').setup.guilds], [['bakers', 'bakers'], ['ringers', 'gardeners']])
  assert.deepEqual(none.rings.flat().flatMap((b) => (b ? [b.id] : [])), ['field', 'market'])
  assert.deepEqual([rubies({ ...none, stats: { ...none.stats, hoursPaid: 3 } }), rubies({ ...play('heart'), stats: { ...none.stats, hoursPaid: 3 } })], [0, 3])
})

test('шестерни приходят парами: витрина по чётным раундам, невзятая возвращается рядом с новой', () => {
  for (let i = 0; i < 40; i++) {
    let s = core.start(setup({ seed: `f${i}`, tower: pick(makeRng(`${i}`), towers).id, open: { ...everything, features: ['firstGear'] } })).state
    const met: Set<string> = new Set(), pair = (ids: readonly string[], stand = false) => {
      const news = ids.filter((id) => !met.has(id)), waits = [...met].some((id) => !s.shaft.some((g) => g.id === id))
      assert.ok(ids.length === 2 && new Set(ids).size === 2 && !ids.some((id) => s.shaft.some((g) => g.id === id)))
      if (stand) assert.equal(news.length, waits ? 1 : 2, `${ids}`)
      news.forEach((id) => met.add(id))
    }
    assert.deepEqual([s.phase, s.choices[0]?.type], ['choice', 'gear'])
    while (s.phase !== 'won') {
      if (s.phase === 'choice') {
        const c = s.choices[0]!
        if (c.type === 'gear') pair(c.options)
        if (c.type === 'sign' || c.type === 'blueprint') assert.equal(c.options.length, 2)
        s = c.type === 'gear' && s.shaft.length < core.rules(s).gearSlots ? run(s, { type: 'choose', option: 0 }) : run(s, { type: 'choose', option: c.type === 'fork' ? 0 : -1 })
        continue
      }
      if (s.turn === 1) { assert.equal(s.stand.length, s.hour % 2 ? 0 : 2); if (s.stand.length) pair(s.stand.map((x) => x.id), true) }
      s = run(rich(s), { type: 'launch' })
    }
  }
})

test('подкрутить пружину можно только на последнем обороте часа, и звона хватает на один оборот', () => {
  const s = town([['house', 1, 1]], {}, { hour: 5, turn: 3, coils: 2 }), refuse = (x: typeof s) => { const r = core.apply(x, { type: 'crank' }); return r.ok ? 'прошло' : r.why }
  assert.equal(refuse({ ...s, turn: 2 }), 'notNow')
  assert.equal(refuse({ ...s, coils: 0 }), 'noCoils')
  const up = run(run(s, { type: 'crank' }), { type: 'crank' })
  assert.deepEqual([up.coils, up.carried, core.forecast(up).coins, core.forecast(s).coins], [0, 0.8, 3, 2])
  assert.equal(run({ ...up, coins: 1e6 }, { type: 'launch' }).carried, 0)
})

test('профиль: рубины, покупки, открытия', () => {
  let p = fresh()
  assert.deepEqual([unlocked(p).towers, unlocked(p).hands, unlocked(p).guilds], [['kitchen'], ['hour'], ['bakers']])
  assert.equal(canBuy(p, 'mainspring'), 'owned')
  assert.deepEqual([canBuy(p, 'clockmakers'), canBuy(p, 'gardeners')], ['system', 'rubies'])
  // Ящик с бумагами цепляется за Окраину, поэтому шестерён ему мало.
  assert.deepEqual([canBuy({ ...p, systems: ['gears'] }, 'copperbox'), canBuy({ ...p, systems: ['gears'] }, 'paperbox'), canBuy({ ...p, systems: ['gears', 'silver'] }, 'paperbox')], ['rubies', 'system', 'parent'])
  const start = core.start(firstRun('x')).state, won = { ...start, phase: 'won' as const, revolution: 12, stats: { ...start.stats, hoursPaid: 4 } }
  const end = finishRun(p, won)
  assert.equal(end.rubies, 0)
  assert.deepEqual([end.opened, end.profile.systems], [[], []])
  // Сердце башни открывается с рубинами ровно на первое колесо, дальше их приносит сам забег.
  const before = openings.slice(0, openings.findIndex((o) => o.system === 'heart')).map((o) => o.system)
  assert.deepEqual(finishRun({ ...end.profile, systems: before.slice(1) }, won).opened, [])
  const second = finishRun({ ...end.profile, systems: before }, won), later = finishRun(second.profile, { ...won, setup: setup({ tower: 'kitchen' }) })
  assert.deepEqual([second.opened, second.profile.rubies, later.rubies], [['heart'], 5, 8])
  // Учебный забег бросили: он не засчитан и ничего не открыл.
  const cut = finishRun(p, { ...start, phase: 'lost', revolution: 5, stats: { ...start.stats, hoursPaid: 1 } })
  assert.deepEqual([cut.profile.runs, cut.profile.rubies, cut.opened], [0, 0, []])
  p = { ...end.profile, rubies: 8, systems }
  assert.deepEqual([p.runs, p.rubies, p.wins, p.records.fastestWin], [1, 8, { kitchen: 0 }, { kitchen: 11 }])
  const bought = buyWheel(p, 'gardeners')
  assert.equal(bought.rubies, 3)
  assert.ok(unlocked(bought).open.queue!.includes('oak') && !unlocked(p).open.queue!.includes('oak'))
  assert.equal(buyWheel(bought, 'clockmakers'), bought)
  const seen = remember(p, start)
  assert.deepEqual(seen.seen.buildings, ['market', 'field'])
  assert.equal(remember(seen, start), seen)
  const all: RunSetup['open'] = unlocked({ ...p, wheels: wheels.map((w) => w.id) }).open
  assert.equal(all.gears.length, gears.length)
  assert.equal(all.buildings.length + all.queue!.length, buildings.filter((b) => !b.token).length)
})

test('кто знает прежнюю арку, знакомится с новой по одной, а кто видел обе, получает их сразу', () => {
  const old: Profile = { ...fresh(), runs: 5, systems, bonuses: ['coins', 'again', 'chime'] }, second = (p: Profile) => unlocked(p).open.secondGate
  assert.deepEqual([second(old), second({ ...old, gates: 1 }), second({ ...old, gates: 2 })], [3, 3, undefined])
  assert.equal(unlocked({ ...fresh(), runs: 5, systems }).open.secondGate, 3)
  // Новичок знает один бонус: вторую арку принесёт второй.
  assert.equal(unlocked({ ...old, bonuses: ['coins'], gates: 1 }).open.secondGate, undefined)
  const s = core.start(setup()).state, met = remember(old, s)
  assert.deepEqual([s.arch!.gates.length, met.gates, remember(met, s) === met], [2, 2, true])
})

test('старый профиль: ступени забыты, рубины за исчезнувшие колёса возвращаются один раз', () => {
  const old: Profile = { ...fresh(), rubies: 3, wheels: ['mainspring', 'townhall', 'gardeners', 'station'], wins: { kitchen: 0, townhall: 4 }, systems: ['coils', 'steps' as never] }, now = adopt(old)
  assert.deepEqual(now.systems, ['coils'])
  assert.deepEqual([now.wheels, now.rubies, now.wins], [['mainspring', 'gardeners'], 23, old.wins])
  assert.equal(adopt(now), now)
  assert.equal(nextTower(now), 'station')
})

test('башни открываются победой, подряд, и следующий уровень всегда известен', () => {
  const p = fresh(), start = core.start(firstRun('x')).state
  assert.equal(nextTower(p), 'kitchen')
  // Урок это победа на кухне: второй забег сразу ратуша.
  let now = finishRun(p, { ...start, phase: 'won' }).profile
  assert.deepEqual([unlocked(now).towers, nextTower(now)], [['kitchen', 'townhall'], 'townhall'])
  const win = (tower: RunSetup['tower']) => { now = finishRun(now, { ...core.start(setup({ tower })).state, phase: 'won' }).profile; return nextTower(now) }
  const lost = finishRun(now, { ...core.start(setup()).state, phase: 'lost' }).profile
  assert.equal(nextTower(lost), 'townhall')
  assert.deepEqual([win('townhall'), win('station'), win('astro')], ['station', 'astro', 'astro'])
  assert.deepEqual(unlocked(now).towers, towers.map((t) => t.id))
})

test('незнакомые здания приходят по одному в раунд, первым предложением первого хода', () => {
  const p = { ...fresh(), runs: 1 }, open = unlocked(p).open
  assert.deepEqual(open.buildings, ['house', 'market', 'chapel', 'field', 'mill', 'bakery'])
  assert.deepEqual(open.queue!.slice(0, 8), acquaintance.slice(0, 8))
  for (let i = 0; i < 20; i++) {
    let s = core.start(setup({ seed: `n${i}`, tower: 'kitchen', open })).state
    const met: Set<string> = new Set(open.buildings)
    while (s.phase !== 'won') {
      const news: string[] = s.offers.flatMap((o) => (o && !met.has(o.id) ? [o.id] : []))
      assert.deepEqual(news, s.turn === 1 ? [['tavern', 'barn', 'keymaker', 'bakeshop'][s.hour - 1]] : [])
      if (s.turn === 1) assert.equal(s.offers[0]!.id, news[0])
      news.forEach((id) => met.add(id))
      s = run(rich(s), { type: 'launch' })
      for (const c of s.choices) if (c.type === 'blueprint') assert.ok(c.options.every((id) => met.has(id)))
      while (s.phase === 'choice') s = run(s, { type: 'choose', option: -1 })
    }
    assert.equal(met.size, open.buildings.length + 4)
  }
})

test('незнакомое серебро приходит в сектор, где от него больше всего толку', () => {
  // Столовая ещё ни разу не попадалась. Со случайным сектором её совет «после пекарни и перед рынком» чаще всего было не выполнить.
  const open = { ...everything, systems: systems.filter((x) => x !== 'spin'), buildings: ['field', 'mill', 'bakery', 'market', 'house'], queue: ['tavern', 'canteen'] }
  let s = run(town([['field', 1, 1, 3, 9], ['mill', 1, 3, 2], ['bakery', 1, 5, 2], ['market', 1, 9, 2]], { guilds: ['bakers', 'bakers'], open }, { turn: 3, coins: 1e6 }), { type: 'launch' })
  while (s.phase === 'choice') s = run(s, { type: 'choose', option: s.choices[0]!.type === 'fork' ? 0 : -1 })
  const { id, sector } = s.offers[0]!
  assert.deepEqual([s.hour, s.turn, id], [2, 1, 'canteen'])
  // Пекарня в пятом секторе, рынок в девятом.
  assert.ok(sector! >= 4 && sector! <= 8, `сектор ${sector}`)
  const worth = (to: number) => Math.max(...s.rings.map((_, ring) => { const p = core.preview({ ...s, offers: [{ id, sector: to }] }, [{ type: 'build', offer: 0, at: { ring, sector: to } }]); return p.ok ? p.forecast.coins : -1 }))
  assert.equal(worth(sector!), Math.max(...s.rings[0]!.map((_, to) => worth(to))))
})

test('первое здание незнакомой гильдии стоит в городе и занимает раунд, а чужая очередь не мешает', () => {
  const open = unlocked({ ...fresh(), runs: 6, systems, wheels: ['mainspring', 'gardeners'] }).open
  const play = (guilds: RunSetup['guilds'], calm?: true) => {
    let s = core.start(setup({ guilds, open: calm ? { ...open, calm } : open })).state
    const city = s.rings.flat().flatMap((b) => (b ? [b.id] : [])), met = new Set([...open.buildings, ...city]), news: string[][] = []
    for (; s.hour < 5; s = run(rich(s), { type: 'launch' })) {
      while (s.phase === 'choice') s = run(s, { type: 'choose', option: s.choices[0]!.type === 'fork' ? 0 : -1 })
      if (s.hour > news.length) news.push([])
      s.offers.forEach((o, i) => { if (o && !met.has(o.id)) { met.add(o.id); news.at(-1)!.push(o.id); assert.deepEqual([i, s.turn], [0, 1]) } })
    }
    return { city: city.sort(), news: news.slice(0, 4) }
  }
  assert.deepEqual(play(['bakers', 'ringers']), { city: ['belfry', 'field', 'market'], news: [[], ['tavern'], ['barn'], ['keymaker']] })
  // Незнакомы обе гильдии: стоят оба здания, часы приносят новое с третьего раунда. Амбар чужой, его в очереди нет.
  assert.deepEqual(play(['ringers', 'gardeners']), { city: ['bed', 'belfry', 'market'], news: [[], [], ['tavern'], ['keymaker']] })
  // Спокойное начало освобождает только первый раунд и с незнакомой гильдией не складывается.
  const known = { ...open, buildings: [...open.buildings, 'belfry'], queue: open.queue!.filter((id) => id !== 'belfry') }
  const first = (calm?: true) => core.start(setup({ open: calm ? { ...known, calm } : known })).state.offers.filter((o) => !known.buildings.includes(o!.id)).map((o) => o!.id)
  assert.deepEqual([first(), first(true)], [['tavern'], []])
  assert.deepEqual(play(['bakers', 'ringers'], true), play(['bakers', 'ringers']))
  assert.deepEqual(play(['ringers', 'gardeners'], true), play(['ringers', 'gardeners']))
})

test('ходы раунда: видно, сколько принёс каждый, новый раунд начинает с пустых мест', () => {
  const s = core.start(setup({ tower: 'kitchen' })).state, one = run(s, { type: 'launch' }), two = run(one, { type: 'launch' })
  assert.deepEqual([s.taken, one.taken, two.taken], [[], [core.forecast(s).coins], [core.forecast(s).coins, core.forecast(one).coins]])
  let next = run({ ...two, coins: 1e6 }, { type: 'launch' })
  while (next.phase === 'choice') next = run(next, { type: 'choose', option: next.choices[0]!.type === 'fork' ? 0 : -1 })
  assert.deepEqual([next.hour, next.taken], [2, []])
})
