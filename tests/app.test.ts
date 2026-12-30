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
const choice = { tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'], step: 0 } as const
/** Кухня с цепочкой пекарей под аркой: слева монеты, справа «ещё раз». */
const spinning = (): RunState => {
  const s = town([['field', 1, 2], ['mill', 1, 3], ['bakery', 1, 5], ['market', 1, 7]], { tower: 'kitchen', guilds: ['bakers', 'bakers'] }, { built: 0 })
  return { ...s, arch: { ...s.arch!, left: 'coins', right: 'again' } }
}

test('первый забег учит, а отказ от обучения открывает всё', () => {
  const a = table()
  a.game.newRun(choice)
  assert.deepEqual(a.game.view.run!.offers.map((o) => o?.id), ['field'])
  const b = table()
  b.skipLessons(['gifts', 'heart', 'coils', 'spin', 'gears', 'guilds', 'silver', 'forks', 'signs', 'special', 'steps'])
  b.game.newRun(choice)
  assert.equal(b.game.view.run!.offers.length, 3)
  assert.equal(b.game.view.run!.stand.length, 0)
})

test('поворот клавишами: примерка, два нажатия подряд одним движением, Esc возвращает', async () => {
  const { game, refused } = table({ run: spinning(), profile: seasoned }), tick = () => new Promise((ok) => setTimeout(ok, 5)), under = () => game.view.run!.arch!.under
  game.resume()
  const before = game.view.run!, left = game.view.stops.filter((x) => x.side === 'left'), right = game.view.stops.filter((x) => x.side === 'right')
  // Ближние секторы идут первыми, сперва слева, потом справа.
  assert.deepEqual([left.map((x) => x.sector), right.map((x) => x.sector)], [[6, 4], [1, 2]])
  game.nudge('left')
  assert.ok(game.view.tool?.type === 'city' && game.view.tool.aim?.sector === 6 && game.view.preview?.ok && game.view.preview.diff === left[0]!.diff)
  assert.equal(game.view.run, before)
  game.nudge('left')
  await tick()
  assert.deepEqual([under(), game.view.run!.rotations, game.view.tool, game.view.stops], [4, 1, null, []])
  // Второй раз за ход город не крутится, и игрок узнаёт почему.
  game.nudge('right')
  assert.deepEqual([refused, game.view.tool], [['spun'], null])
  game.undo()
  assert.deepEqual([under(), game.view.run!.rings, game.view.stops.length], [null, before.rings, 4])
  // Клавиша другой стороны возвращает город на место: поворота не было.
  game.nudge('left'); game.nudge('right')
  assert.ok(game.view.tool?.type === 'city' && !game.view.tool.aim)
  await tick()
  assert.deepEqual([game.view.run!.rotations, game.view.tool], [0, null])
  game.nudge('left')
  assert.equal(game.drop(), true)
  await tick()
  assert.equal(game.view.run!.rotations, 0)
  // Рука занялась другим: поворот засчитан сразу.
  game.nudge('right')
  game.pick(0)
  assert.deepEqual([under(), game.view.tool?.type], [1, 'build'])
})

test('свободная рука видит, что даст поворот, и крутит город щелчком', () => {
  const { game, refused } = table({ run: spinning(), profile: seasoned })
  game.resume()
  const way = { sector: 6, side: 'left' } as const, was = game.view.forecast!.coins
  game.aimCity(way)
  assert.ok(game.view.preview?.ok && game.view.preview.forecast.coins === was + game.view.stops[0]!.diff!)
  // Сектор без зданий ничего не обещает.
  game.aimCity({ sector: 7, side: 'left' })
  assert.deepEqual([game.view.aim, game.view.preview], [null, null])
  game.spin({ sector: 7, side: 'left' })
  assert.deepEqual(refused, ['emptySector'])
  game.aimCity(way)
  game.spin(way)
  assert.deepEqual([game.view.run!.arch!.under, game.view.forecast!.coins > was, game.view.aim, game.view.stops], [6, true, null, []])
  // С постройкой в руке участок выбирают для неё, а не для поворота.
  game.undo()
  game.pick(0)
  game.aimCity(way)
  game.spin(way)
  assert.deepEqual([game.view.aim, game.view.run!.rotations, game.view.tool?.type], [null, 0, 'build'])
})

test('пока об арке не рассказали, город не крутится, а после карточки крутится сразу', () => {
  const { game, lock, refused } = table({ run: spinning(), profile: seasoned })
  lock(new Set(['arch']))
  game.resume()
  game.nudge('left')
  game.aimCity({ sector: 6, side: 'left' })
  assert.deepEqual([game.view.stops, game.view.tool, game.view.aim, refused], [[], null, null, []])
  const heard: string[] = []
  game.on((_, change) => heard.push(change))
  lock(new Set())
  assert.deepEqual([game.view.stops.length, heard], [4, ['run', 'hover']])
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
  const s = core.start(setup({ tower: 'kitchen' })).state, { game, refused } = table({ run: { ...s, offers: [{ id: 'mill', sector: null }, null, null], rings: s.rings.map((r, ring) => r.map((b, i) => (ring === 0 && (i === 1 || i === 5) ? { uid: i, id: i === 1 ? 'field' : 'market', level: 1 as const, growth: i === 1 ? 1 : 0 } : null))) }, profile: seasoned })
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

test('город тянут рукой: одна отмена на весь поворот, здание остаётся в руке', () => {
  const { game } = table({ run: spinning(), profile: seasoned })
  game.resume()
  const { rings, coils } = game.view.run!
  game.pick(0)
  game.dragCity({ sector: 6, side: 'left' }); game.dragCity({ sector: 4, side: 'left' })
  assert.ok(game.view.preview?.ok)
  game.releaseCity()
  assert.equal(game.view.tool?.type, 'build')
  assert.deepEqual([game.view.run!.arch!.under, game.view.run!.rings, game.view.run!.coils], [4, rings, coils])
  game.undo()
  assert.deepEqual([game.view.run!.arch!.under, game.view.run!.arch!.left], [null, 'coins'])
  // Отпустили на полпути: город вернулся, рука при своём.
  game.pick(0)
  game.dragCity({ sector: 6, side: 'left' }); game.dragCity(null)
  game.releaseCity()
  assert.deepEqual([game.view.run!.rotations, game.view.tool?.type], [0, 'build'])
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
  const t = table({ profile: seasoned, seed: () => `зерно ${n++}` }), wish = { tower: 'townhall', hand: 'hour', guilds: ['ringers', 'bakers'], step: 0 } as const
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
  assert.deepEqual([now.tower, now.hand, now.guilds, now.step, hour, turn], ['townhall', 'hour', ['ringers', 'bakers'], 0, 1, 1])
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

test('Гравёр: две раскладки знаков, выбранная ложится на циферблат', () => {
  const { game } = table({ profile: { ...seasoned, wheels: ['mainspring', 'townhall', 'signs', 'signpick'] } })
  const pick = game.signLayouts({ ...choice, tower: 'townhall' })!
  assert.equal(pick.layouts.length, 2)
  assert.notDeepEqual(pick.layouts[0], pick.layouts[1])
  game.newRun({ ...choice, tower: 'townhall', seed: pick.seed, signs: pick.layouts[1] })
  assert.deepEqual(game.view.run!.signs, pick.layouts[1])
})
