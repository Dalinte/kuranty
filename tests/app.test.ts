// Управление игрой без браузера: рука, отмена, поворот города, показ, конец забега.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGame } from '../src/app/game.ts'
import type { Slot } from '../src/app/save.ts'
import * as core from '../src/core/index.ts'
import * as profiles from '../src/core/profile.ts'
import type { Profile, Refusal, RunState } from '../src/core/types.ts'
import { setup, town } from './kit.ts'

const memory = <T>(value: T | null = null): Slot<T> & { value: T | null } => ({
  value,
  load() { return this.value && (JSON.parse(JSON.stringify(this.value)) as T) },
  save(v) { this.value = JSON.parse(JSON.stringify(v)) as T },
  clear() { this.value = null },
})
function table(o: { run?: RunState; profile?: Profile; seed?: () => string } = {}) {
  const run = memory<RunState>(o.run), profile = memory<Profile>(o.profile), refused: Refusal[] = []
  let done: () => void = () => {}
  const host = createGame({
    core, profiles, signLayouts: core.signLayouts, slots: { run, profile, round: memory<RunState>() }, play: () => new Promise((ok) => { done = ok }), skip: () => done(), still() {},
    emit() {}, sync() {}, refuse: (w) => refused.push(w), sound() {}, seed: o.seed ?? (() => 'проверка'), slow: () => true, later: (f) => setTimeout(f, 0),
  })
  return { ...host, run, profile, refused, finish: async () => { done(); await new Promise((r) => setImmediate(r)) } }
}
const seasoned: Profile = { ...profiles.fresh(), runs: 9, systems: ['gifts', 'heart', 'coils', 'spin', 'gears', 'guilds', 'silver', 'forks', 'signs', 'special'] }
const choice = { tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'] } as const
/** Кухня с цепочкой пекарей. Арка с монетами стоит над первым сектором, а рынок в седьмом: город надо повернуть на два шага по ходу стрелки. */
const spinning = (): RunState => {
  const s = town([['field', 1, 2], ['mill', 1, 3], ['bakery', 1, 5], ['market', 1, 7]], { tower: 'kitchen', guilds: ['bakers', 'bakers'] }, { built: 0 })
  return { ...s, arch: { ...s.arch!, gates: [{ place: 7, bonus: 'coins' }] } }
}

test('первый забег учит, а отказ от обучения открывает всё', () => {
  const a = table()
  a.game.newRun(choice)
  assert.deepEqual(a.game.view.run!.offers.map((o) => o?.id), ['field'])
  const b = table()
  b.skipLessons(['gifts', 'heart', 'coils', 'spin', 'gears', 'guilds', 'silver', 'forks', 'signs', 'special'])
  b.game.newRun(choice)
  assert.equal(b.game.view.run!.offers.length, 3)
  assert.equal(b.game.view.run!.stand.length, 0)
})

test('клавиши крутят город по шагу, отмена возвращает его одним разом', () => {
  const { game } = table({ run: spinning(), profile: seasoned }), at = () => game.view.run!.turned
  game.resume()
  const before = game.view.run!, was = game.view.forecast!.coins
  assert.deepEqual([game.view.turns, game.view.canUndo], [true, false])
  game.nudge(1)
  // Рынок встал под арку: его 27 монет стали втрое дороже, порядок цел.
  assert.deepEqual([at(), game.view.forecast!.coins, game.view.run!.rings], [1, was + 54, before.rings])
  game.nudge(1); game.nudge(1)
  assert.equal(at(), 3)
  game.undo()
  assert.deepEqual([at(), game.view.canUndo, game.view.forecast!.coins], [0, false, was])
  // Прокрутил туда и обратно: отменять нечего.
  game.nudge(-1)
  assert.deepEqual([at(), game.view.canUndo], [7, true])
  game.nudge(1)
  assert.deepEqual([at(), game.view.canUndo], [0, false])
  // С постройкой в руке город тоже крутится, и рука остаётся при своём.
  game.pick(0); game.nudge(1)
  assert.deepEqual([at(), game.view.tool?.type], [1, 'build'])
})

test('лучшее из найденных положений помнится весь ход', async () => {
  const t = table({ run: spinning(), profile: seasoned }), { game } = t
  game.resume()
  assert.equal(game.view.best, null)
  game.nudge(1)
  const top = game.view.forecast!.coins
  // Город стоит в лучшем из положений: отмечать нечего.
  assert.equal(game.view.best, null)
  game.nudge(1)
  assert.ok(game.view.forecast!.coins < top)
  assert.deepEqual(game.view.best, { to: 1, coins: top })
  game.spin(1)
  assert.deepEqual([game.view.run!.turned, game.view.forecast!.coins, game.view.best], [1, top, null])
  // Новый ход: арки в других местах, и найденное забыто.
  game.nudge(1)
  game.launch(); await new Promise((ok) => setTimeout(ok, 5)); game.launch(); await t.finish()
  assert.deepEqual([game.view.run!.turn, game.view.best], [2, null])
})

test('пока об арке не рассказали, город не крутится, а после карточки крутится сразу', () => {
  const { game, lock, refused } = table({ run: spinning(), profile: seasoned })
  lock(new Set(['arch']))
  game.resume()
  game.nudge(1); game.dragCity(3); game.spin(2)
  assert.deepEqual([game.view.turns, game.view.tool, game.view.run!.turned, refused], [false, null, 0, []])
  const heard: string[] = []
  game.on((_, change) => heard.push(change))
  lock(new Set())
  assert.deepEqual([game.view.turns, heard], [true, ['run', 'hover']])
})

test('в гололёд город не крутится, и игрок узнаёт почему', () => {
  const s = spinning(), { game, refused } = table({ run: { ...s, plan: { ...s.plan, rules: ['ice'] } }, profile: seasoned })
  game.resume()
  game.nudge(1); game.dragCity(3)
  assert.deepEqual([game.view.turns, game.view.run!.turned, refused], [false, 0, ['frozen', 'frozen']])
})

test('на полном валу шестерня с витрины ждёт, какую шестерню она сменит', () => {
  const s = town([['house', 1, 1]], {}, { coils: 9, shaft: ['oil', 'fork', 'can', 'loupe', 'scales'].map((id, i) => ({ uid: 900 + i, id })), nextUid: 990, stand: [{ id: 'broom', price: 4 }, { id: 'gong', price: 6 }] }), { game, refused } = table({ run: s, profile: seasoned })
  game.resume()
  game.buyGear(0)
  assert.deepEqual([game.view.tool, game.view.run!.coils, refused], [{ type: 'gear', item: 0 }, 9, []])
  // Второй щелчок кладёт её обратно.
  game.buyGear(0)
  assert.equal(game.view.tool, null)
  game.buyGear(0); game.swapGear(2)
  assert.deepEqual([game.view.run!.shaft.map((g) => g.id), game.view.run!.coils, game.view.tool], [['oil', 'fork', 'broom', 'loupe', 'scales'], 8, null])
  game.buyGear(1)
  assert.deepEqual(refused, ['oneGear'])
  game.undo()
  assert.deepEqual([game.view.run!.shaft[2]!.id, game.view.run!.coils], ['can', 9])
})

test('мастер за витки поднимает уровень и дорожает', () => {
  const s = core.start(setup()).state, at = { ring: 0, sector: s.rings[0]!.findIndex(Boolean) }
  const { game, refused } = table({ run: { ...s, hour: 4, coils: 10 }, profile: seasoned })
  game.resume()
  const level = () => game.view.run!.rings[0]![at.sector]?.level
  assert.equal(game.view.rules!.masterCost, 6)
  game.hireMode()
  game.hoverCell(at)
  assert.ok(game.view.preview?.ok && game.view.preview.coils === 6)
  game.clickCell(at)
  assert.deepEqual([level(), game.view.run!.coils, game.view.rules!.masterCost], [2, 4, 7])
  game.hireMode()
  assert.deepEqual(refused, ['noCoils'])
  game.undo()
  assert.deepEqual([level(), game.view.run!.coils], [1, 10])
})

test('взять, примерить, поставить, отменить', () => {
  const s = core.start(setup({ tower: 'kitchen' })).state, { game, refused } = table({ run: { ...s, arch: { ...s.arch!, gates: [] }, offers: [{ id: 'mill', sector: null }, null, null], rings: s.rings.map((r, ring) => r.map((b, i) => (ring === 0 && (i === 1 || i === 5) ? { uid: i, id: i === 1 ? 'field' : 'market', level: 1 as const, growth: i === 1 ? 1 : 0 } : null))) }, profile: seasoned })
  game.resume()
  game.pick(0)
  assert.equal(game.view.tool?.type, 'build')
  assert.equal(game.view.allowed.length, 14)
  game.hoverCell({ ring: 0, sector: 3 })
  assert.ok(game.view.preview?.ok && game.view.preview.diff === 9)
  game.hoverCell({ ring: 0, sector: 1 })
  assert.equal(game.view.preview?.ok, false)
  game.clickCell({ ring: 0, sector: 1 })
  assert.deepEqual(refused, ['cellTaken'])
  game.clickCell({ ring: 0, sector: 3 })
  assert.equal(game.view.run!.rings[0]![3]?.id, 'mill')
  assert.equal(game.view.tool, null)
  assert.equal(game.view.forecast!.coins, 12)
  game.undo()
  assert.equal(game.view.run!.rings[0]![3], null)
  assert.equal(game.view.canUndo, false)
})

test('город тянут рукой: прогноз виден сразу, одна отмена на весь поворот, здание остаётся в руке', () => {
  const { game } = table({ run: spinning(), profile: seasoned })
  game.resume()
  const { rings, coils } = game.view.run!
  game.pick(0)
  game.dragCity(7); game.dragCity(0); game.dragCity(1)
  assert.ok(game.view.preview?.ok && game.view.preview.diff === 54 && game.view.run!.turned === 0)
  game.releaseCity()
  assert.deepEqual([game.view.tool?.type, game.view.run!.turned, game.view.run!.rings, game.view.run!.coils], ['build', 1, rings, coils])
  game.undo()
  assert.equal(game.view.run!.turned, 0)
  // Отпустили там, где взяли: поворота не было.
  game.pick(0)
  game.dragCity(2); game.dragCity(0)
  assert.equal(game.view.preview, null)
  game.releaseCity()
  assert.deepEqual([game.view.run!.turned, game.view.tool?.type, game.view.canUndo], [0, 'build', false])
  // Правая кнопка посреди перетаскивания возвращает город на место.
  game.dragCity(3)
  assert.equal(game.drop(), true)
  assert.deepEqual([game.view.run!.turned, game.view.tool?.type], [0, 'build'])
  // Ключ заводят с городом в руке: он остаётся там, куда его дотянули.
  game.dragCity(1); game.pick(0)
  assert.equal(game.view.run!.turned, 1)
})

test('ключ: пока идёт показ, ввод закрыт, второй ключ пропускает', async () => {
  const t = table({ profile: seasoned })
  t.game.newRun(choice)
  // Лишний пробел не сжигает ход: первое нажатие без постройки только предупреждает.
  t.game.launch()
  t.game.launch()
  assert.deepEqual([t.game.view.playing, t.refused], [false, ['idle', 'idle']])
  await new Promise((ok) => setTimeout(ok, 5))
  t.game.launch()
  assert.equal(t.game.view.playing, true)
  assert.equal(t.game.view.forecast, null)
  t.game.pick(0)
  assert.equal(t.game.view.tool, null)
  // Состояние уже сохранено: перезагрузка откроет второй ход.
  assert.equal(t.run.value!.turn, 2)
  t.game.launch()
  await t.finish()
  assert.equal(t.game.view.playing, false)
  assert.ok(t.game.view.forecast)
})

/** Забег до конца: каждый ход ставит первое, что ставится. */
async function toEnd(t: ReturnType<typeof table>) {
  const { game } = t
  for (let i = 0; i < 200; i++) {
    const v = game.view, s = v.run!
    if (s.phase === 'won' || s.phase === 'lost') return
    if (v.choice) {
      game.choose(0)
      if (game.view.tool) { const at = game.view.allowed[0]; if (at) game.clickCell(at); else { game.drop(); game.choose(-1) } }
      continue
    }
    const offer = s.offers.findIndex(Boolean)
    if (offer >= 0 && s.built === 0) { game.pick(offer); const at = game.view.allowed[0]; if (at) game.clickCell(at); else game.drop() }
    game.launch()
    await t.finish()
  }
  assert.fail('забег не кончается')
}

test('конец забега: рубины приходят ровно один раз, сохранение стёрто', async () => {
  for (const seed of ['раз', 'два', 'три', 'четыре']) {
    const t = table({ profile: seasoned })
    t.game.newRun({ ...choice, seed })
    await toEnd(t)
    if (t.game.view.failed) { assert.equal(t.game.view.profile.runs, 9); t.game.surrender() }
    const { profile } = t.game.view
    assert.equal(profile.runs, 10)
    assert.equal(profile.rubies, t.game.view.run!.stats.hoursPaid + t.game.view.run!.stats.specialPaid + (t.game.view.run!.phase === 'won' ? 4 : 0))
    assert.equal(t.run.value, null)
    t.game.leave()
    assert.equal(t.game.view.run, null)
    assert.equal(t.game.view.profile.runs, 10)
  }
})

test('проигранный раунд переигрывают с того же города сколько угодно раз, а здания приходят другие', async () => {
  let n = 0
  const t = table({ profile: seasoned, seed: () => `зерно ${n++}` })
  t.game.newRun({ ...choice, seed: 'раз' })
  const first = JSON.stringify(t.game.view.run), city = (s: RunState) => JSON.stringify([s.rings, s.coils, s.shaft, s.hour, s.turn, s.plan]), trays = new Set([JSON.stringify(t.game.view.run!.offers)])
  // Обновление не становится началом раунда: переигровка возвращает и витки.
  t.game.refresh()
  const lose = async () => { while (t.game.view.run!.phase === 'build') { t.game.launch(); await new Promise((ok) => setTimeout(ok, 5)); t.game.launch(); await t.finish() } }
  for (const _ of [1, 2]) {
    await lose()
    assert.ok(t.game.view.failed?.again)
    assert.equal(t.game.view.profile.runs, 9)
    t.game.retry()
    assert.equal(city(t.game.view.run!), city(JSON.parse(first)))
    trays.add(JSON.stringify(t.game.view.run!.offers))
    assert.equal(t.game.view.failed, null)
  }
  assert.ok(trays.size > 1)
  // Страницу закрыли на экране поражения: раунд ждёт с начала.
  await lose()
  const round = memory<RunState>(JSON.parse(first)), back = createGame({
    core, profiles, signLayouts: core.signLayouts, slots: { run: memory<RunState>(t.run.value!), profile: memory<Profile>(seasoned), round }, play: () => Promise.resolve(), skip() {}, still() {},
    emit() {}, sync() {}, refuse() {}, sound() {}, seed: () => 'x', slow: () => true, later: (f) => setTimeout(f, 0),
  })
  assert.equal(JSON.stringify(back.game.saved), first)
})

test('раунд начинают с первого хода, забег с первого раунда, и рубины не пропадают', async () => {
  let n = 0
  const t = table({ profile: seasoned, seed: () => `зерно ${n++}` }), wish = { tower: 'townhall', hand: 'hour', guilds: ['ringers', 'bakers'] } as const
  t.game.newRun(wish)
  // На первом ходу начинать заново нечего.
  assert.equal(t.game.view.canRetry, false)
  const start = JSON.stringify(t.game.view.run!.rings)
  // За ход ставят два здания: недостроенный ход с первого нажатия не заводится.
  t.game.pick(0); t.game.clickCell(t.game.view.allowed[0]!)
  t.game.launch()
  assert.deepEqual([t.refused, t.game.view.playing, t.game.view.run!.built], [['more'], false, 1])
  t.game.pick(1); t.game.clickCell(t.game.view.allowed[0]!)
  t.game.launch(); await t.finish()
  assert.deepEqual([t.game.view.canRetry, t.game.view.run!.turn], [true, 2])
  t.game.retry()
  assert.deepEqual([t.game.view.canRetry, t.game.view.run!.turn, t.game.view.run!.built, JSON.stringify(t.game.view.run!.rings)], [false, 1, 0, start])
  // Два раунда пройдены: два рубина обещаны и два получены.
  const later = table({ profile: seasoned, run: { ...t.game.view.run!, hour: 3, stats: { ...t.game.view.run!.stats, hoursPaid: 2 } }, seed: () => `зерно ${n++}` })
  later.game.resume()
  assert.equal(later.game.prize(), 2)
  later.game.anew()
  const { setup: now, hour, turn } = later.game.view.run!
  assert.deepEqual([now.tower, now.hand, now.guilds, hour, turn], ['townhall', 'hour', ['ringers', 'bakers'], 1, 1])
  assert.deepEqual([later.game.view.profile.rubies, later.game.view.profile.runs, later.game.prize()], [2, 10, 0])
  // Новый забег из меню тоже оставляет рубины начатого.
  const menu = table({ profile: seasoned, run: { ...t.game.view.run!, hour: 4, stats: { ...t.game.view.run!.stats, hoursPaid: 3 } } })
  assert.equal(menu.game.prize(), 3)
  menu.game.newRun(wish)
  assert.deepEqual([menu.game.view.profile.rubies, menu.game.view.profile.runs], [3, 10])
  // Урок в счёт не идёт: он просто начинается сначала.
  const lesson = table()
  lesson.game.newRun(choice); lesson.game.anew()
  assert.deepEqual([lesson.game.view.profile.runs, lesson.game.view.run!.offers.map((o) => o?.id)], [0, ['field']])
})

test('страницу закрыли на последнем обороте: рубины не пропали', async () => {
  const t = table({ profile: seasoned })
  t.game.newRun(choice)
  await toEnd(t)
  const ended = t.game.view.run!, again = table({ run: ended, profile: seasoned })
  assert.equal(again.game.saved, null)
  assert.equal(again.game.view.profile.runs, 10)
})

test('выход в меню и продолжение возвращают тот же ход', async () => {
  const t = table({ profile: seasoned })
  t.game.newRun(choice)
  t.game.launch()
  await t.finish()
  const at = JSON.stringify(t.game.view.run)
  t.game.leave()
  const back = table({ run: t.run.value!, profile: t.profile.value! })
  assert.ok(back.game.saved)
  back.game.resume()
  assert.equal(JSON.stringify(back.game.view.run), at)
})

test('забег, который не прочитать, не мешает открыть игру', (t) => {
  const warned = t.mock.method(console, 'warn', () => {}), broken = { ...spinning(), rings: undefined } as unknown as RunState
  const { game } = table({ run: { ...broken, setup: { ...broken.setup, edition: 1 } }, profile: seasoned })
  assert.deepEqual([game.saved, game.view.profile.runs, warned.mock.callCount()], [null, 9, 1])
  game.newRun(choice)
  assert.equal(game.view.run!.hour, 1)
})

test('раунд, законченный рычагом, начинает новый ход: ленты «Новое» и повороты прошлого хода забыты', () => {
  const s = spinning(), few = ['field', 'mill', 'market', 'bakery'], setup = { ...s.setup, open: { ...s.setup.open, buildings: few, systems: ['coils', 'spin'] as RunState['setup']['open']['systems'] } }
  const { game } = table({ run: { ...s, setup, coins: s.plan.payment, turn: 2, built: 1, offers: few.slice(0, 3).map((id) => ({ id, sector: null })) }, profile: { ...seasoned, systems: ['coils', 'spin'] } })
  game.resume()
  assert.equal(game.view.fresh.size, 3)
  game.nudge(1); game.nudge(-1)
  assert.equal(game.view.best?.to, 1)
  game.payEarly()
  // Подарок не берём, из двух целей берём обычную.
  while (game.view.choice) game.choose(game.view.choice.type === 'fork' ? 0 : -1)
  assert.deepEqual([game.view.run!.hour, game.view.run!.turn, game.view.best], [s.hour + 1, 1, null])
  // Их игрок уже видел ход назад, поэтому впервые он видит самое большее одно.
  assert.ok(few.slice(0, 3).every((id) => !game.view.fresh.has(id)), [...game.view.fresh].join())
})

test('Гравёр: две раскладки знаков, выбранная ложится на циферблат', () => {
  const { game } = table({ profile: { ...seasoned, wheels: ['mainspring', 'townhall', 'signs', 'signpick'] } })
  const pick = game.signLayouts({ ...choice, tower: 'townhall' })!
  assert.equal(pick.layouts.length, 2)
  assert.notDeepEqual(pick.layouts[0], pick.layouts[1])
  game.newRun({ ...choice, tower: 'townhall', seed: pick.seed, signs: pick.layouts[1] })
  assert.deepEqual(game.view.run!.signs, pick.layouts[1])
})
