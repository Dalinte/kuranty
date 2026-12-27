// Учебный забег: каждая плата требует понять мысль раунда, и ни один раунд не заводит в тупик.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGame } from '../src/app/game.ts'
import { lessonOf, reached } from '../src/app/lesson.ts'
import type { Slot } from '../src/app/save.ts'
import { arrivals, greetings, guilds, hints, late, openings, school } from '../src/content/index.ts'
import * as core from '../src/core/index.ts'
import * as profiles from '../src/core/profile.ts'
import { int, makeRng } from '../src/core/rng.ts'
import type { Cell, Profile, RunState } from '../src/core/types.ts'
import { check } from '../tools/school.ts'

type Step = [offer: number, ring: number, sector: number]
const put = (s: RunState, [offer, ring, sector]: Step) => core.core.apply(s, { type: 'build', offer, at: { ring, sector } })
const wind = (s: RunState) => { const r = core.apply(s, { type: 'launch' }); assert.ok(r.ok); return r.state }
const first = () => core.start(profiles.firstRun('школа')).state
/** Сыграть ходы подряд. Останавливается на проваленном раунде. */
function play(steps: Step[], s = first()): RunState {
  for (const step of steps) { if (s.phase !== 'build') break; const r = put(s, step); assert.ok(r.ok, `${step}`); s = wind(r.state) }
  return s
}
const cells = (s: RunState): Cell[] => s.rings.flatMap((r, ring) => r.map((_, sector) => ({ ring, sector })))
const ways = (s: RunState) => s.offers.flatMap((_, offer) => cells(s).flatMap((at) => { const r = core.apply(s, { type: 'build', offer, at }); return r.ok ? [r.state] : [] }))

const chain: Step[] = [[0, 0, 0], [0, 0, 2], [0, 0, 3]], levels: Step[] = [[0, 0, 0], [0, 0, 5], [0, 1, 6]], homes: Step[] = [[0, 1, 7], [0, 0, 6], [0, 0, 7]], bells: Step[] = [[0, 1, 0], [0, 0, 1], [1, 1, 5]]

test('урок: кто делает как сказано, проходит четыре раунда', () => {
  const s = play([...chain, ...levels, ...homes, ...bells])
  assert.equal(s.phase, 'won')
  assert.deepEqual(s.road.map((h) => [h!.payment, h!.reward]), school.map((r) => [r.payment, null]))
})

test('урок: кто не понял мысль раунда, платы не соберёт', () => {
  const failed = (steps: Step[], hour: number) => { const s = play(steps); assert.deepEqual([s.phase, s.hour], ['lost', hour], `${steps}`) }
  failed([[0, 0, 0], [0, 0, 2], [0, 0, 1]], 1)
  failed([[0, 0, 0], [0, 0, 2], [0, 0, 6]], 1)
  failed([...chain, ...levels, [0, 1, 4], [0, 1, 2], [0, 1, 0]], 3)
  failed([...chain, ...levels, ...homes, [0, 1, 5], [1, 1, 4], [1, 1, 3]], 4)
})

test('урок: из любого пройденного раунда следующий проходит тот, кто берёт лучшее число', () => {
  const r = makeRng('тупик', 'offers'), at: RunState[][] = [[first()], [], [], []]
  // Как попало, но с пройденной платой: так собираем города, с которыми игрок входит в каждый раунд.
  for (let hour = 1; hour < 4; hour++) for (let i = 0; i < 400 && at[hour]!.length < 40; i++) {
    let s = at[hour - 1]![int(r, 0, at[hour - 1]!.length - 1)]!
    while (s.phase === 'build' && s.hour === hour) { const all = ways(s); s = wind(all[int(r, 0, all.length - 1)]!) }
    if (s.hour === hour + 1) at[hour]!.push(s)
  }
  for (const [i, list] of at.entries()) {
    assert.ok(list.length, `раунд ${i + 1} никто не прошёл`)
    for (let s of list) {
      while (s.phase === 'build' && s.hour === i + 1) s = wind(ways(s).sort((a, b) => core.core.forecast(b).coins - core.core.forecast(a).coins)[0]!)
      assert.notEqual(s.phase, 'lost', `раунд ${i + 1}`)
    }
  }
})

test('урок: из города любого раунда плату ещё можно собрать', () => {
  // Второй и третий раунд целиком, четвёртый выборкой. Все города перебирает tools/school.ts.
  for (const [round, of] of [[2, 1], [3, 1], [4, 60]] as const) { const { cities, dead, idle } = check(round, 0, of); assert.ok(cities > 0); assert.deepEqual([dead, idle], [[], []], `раунд ${round}`) }
})

test('цель урока загорается по звеньям', () => {
  const done = (s: RunState, round: number) => reached(school[round]!.goal, s, core.core.forecast(s)).items.map((x) => x.done)
  assert.deepEqual(done(first(), 0), [false, false, false, true])
  assert.deepEqual(done(play(chain.slice(0, 2)), 0), [true, true, false, true])
  assert.deepEqual(done(play(chain.slice(0, 3)), 0), [true, true, true, true])
  assert.deepEqual([done(play([...chain, ...levels]), 2), done(play([...chain, ...levels, ...homes.slice(0, 1)]), 2)], [[true, false], [true, true]])
})

test('урок об уровнях не врёт: второе поле заваливает рынок хлебом, и улучшать его есть зачем', () => {
  const market = (s: RunState) => core.core.forecast(s).byBuilding[s.rings[0]![5]!.uid]!
  const before = play(chain), more = put(before, levels[0]!)
  assert.ok(more.ok)
  // Три хлеба рынок продаёт целиком, шесть уже нет: над крышей стоит «4 из 6».
  assert.deepEqual([market(before).took, market(before).came], [3, 3])
  assert.deepEqual([market(more.state).took, market(more.state).came], [4, 6])
  const next = wind(more.state), up = put(next, levels[1]!)
  assert.ok(up.ok)
  assert.deepEqual([market(up.state).took, market(up.state).came], [6, 6])
  assert.ok(core.core.forecast(up.state).coins > core.core.forecast(next).coins)
  // Об улучшении рассказывают раньше, чем на подносе впервые окажется то, что уже стоит, и его можно положить куда угодно.
  const turns = school.flatMap((r) => r.turns), met = new Set(['market']), free = turns.findIndex(({ offers, cells }) => { const twin = offers.some((id) => met.has(id)); offers.forEach((id) => met.add(id)); return twin && !cells })
  assert.ok(free > turns.findIndex((t) => t.notes.some((l) => l.id === 'over')))
  assert.deepEqual(reached(school[1]!.goal, up.state, null).items.map((x) => x.done), [true, true])
})

test('проваленный раунд проходят ещё раз с того же города, профиль не страдает', async () => {
  const memory = <T>(value: T | null = null): Slot<T> & { value: T | null } => ({ value, load() { return this.value && (JSON.parse(JSON.stringify(this.value)) as T) }, save(v) { this.value = JSON.parse(JSON.stringify(v)) as T }, clear() { this.value = null } })
  const slots = { run: memory<RunState>(), profile: memory<Profile>(), round: memory<RunState>() }
  const make = () => createGame({ core: core.core, profiles, signLayouts: core.signLayouts, slots, play: () => Promise.resolve(), skip() {}, still() {}, emit() {}, sync() {}, refuse() {}, sound() {}, seed: () => 'x', slow: () => false, later: (f) => setTimeout(f, 0) }).game
  const game = make(), rest = () => new Promise((ok) => setImmediate(ok))
  game.newRun({ tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'], step: 0 })
  assert.deepEqual([...game.view.fresh], ['field'])
  assert.equal(game.view.lesson?.title, 'Порядок')
  game.launch()
  assert.equal(game.view.run!.revolution, 1, 'ключ без постройки не заводится')
  for (const sector of [0, 2, 1]) { game.pick(0); game.clickCell({ ring: 0, sector }); game.launch(); await rest() }
  assert.equal(game.view.failed?.again, school[0]!.again)
  assert.equal(slots.profile.value?.runs ?? 0, 0)
  // Страницу закрыли на проваленном раунде: игра предлагает продолжить с его начала.
  assert.equal(make().saved?.revolution, 1)
  // Мысль поняли поздно: карточка не ругает за то, что уже верно.
  const tardy = play(chain, { ...first(), coins: -100 })
  assert.deepEqual([tardy.phase, lessonOf(tardy, core.core.forecast(tardy))?.again], ['lost', late])
  game.retry()
  assert.deepEqual([game.view.failed, game.view.run!.revolution, game.view.run!.rings.flat().filter(Boolean).length], [null, 1, 1])
})

test('урок, начатый в прошлой версии, начинается сначала, а обычный забег остаётся', () => {
  const memory = <T>(value: T | null = null): Slot<T> & { value: T | null } => ({ value, load() { return this.value }, save(v) { this.value = v }, clear() { this.value = null } })
  const make = (run: RunState) => createGame({ core: core.core, profiles, signLayouts: core.signLayouts, slots: { run: memory(run), profile: memory<Profile>(), round: memory<RunState>() }, play: () => Promise.resolve(), skip() {}, still() {}, emit() {}, sync() {}, refuse() {}, sound() {}, seed: () => 'x', slow: () => false, later: (f) => setTimeout(f, 0) }).game
  const now = first(), old = { ...now, setup: { ...now.setup, script: { ...now.setup.script!, payments: [40, 105, 220, 340] } } }
  assert.deepEqual([make(now).saved?.hour, make(old).saved], [1, null])
})

test('записки, новинки и подсказки не длиннее восьми слов, у каждой гильдии есть своё представление', () => {
  const short = (where: string, text: string) => assert.ok(text.split(/\s+/).length <= 8, `${where}: ${text}`)
  for (const r of school) { short(r.title, r.again); for (const t of r.turns) for (const n of t.notes) short(n.id, n.text) }
  for (const o of openings) short(o.system, o.text)
  for (const [id, text] of Object.entries({ ...greetings, ...arrivals, late })) short(id, text)
  for (const [id, text] of Object.entries(hints)) short(id, typeof text === 'string' ? text : text('Зерно', 'мельница'))
  assert.deepEqual(Object.keys(greetings).sort(), guilds.map((g) => g.id).filter((id) => id !== 'bakers').sort())
})
