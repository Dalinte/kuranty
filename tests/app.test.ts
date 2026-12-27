// Управление игрой без браузера: рука, отмена, кольцо, показ, конец забега.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGame } from '../src/app/game.ts'
import type { Slot } from '../src/app/save.ts'
import * as core from '../src/core/index.ts'
import * as profiles from '../src/core/profile.ts'
import type { Profile, Refusal, RunState } from '../src/core/types.ts'
import { setup } from './kit.ts'

const memory = <T>(value: T | null = null): Slot<T> & { value: T | null } => ({
  value,
  load() { return this.value && (JSON.parse(JSON.stringify(this.value)) as T) },
  save(v) { this.value = JSON.parse(JSON.stringify(v)) as T },
  clear() { this.value = null },
})
function table(o: { run?: RunState; profile?: Profile } = {}) {
  const run = memory<RunState>(o.run), profile = memory<Profile>(o.profile), refused: Refusal[] = []
  let done: () => void = () => {}
  const host = createGame({
    core, profiles, signLayouts: core.signLayouts, slots: { run, profile, round: memory<RunState>() }, play: () => new Promise((ok) => { done = ok }), skip: () => done(), still() {},
    emit() {}, sync() {}, refuse: (w) => refused.push(w), sound() {}, seed: () => 'проверка', slow: () => true, later: (f) => setTimeout(f, 0),
  })
  return { ...host, run, profile, refused, finish: async () => { done(); await new Promise((r) => setImmediate(r)) } }
}
const seasoned: Profile = { ...profiles.fresh(), runs: 9, systems: ['gifts', 'heart', 'coils', 'spin', 'gears', 'guilds', 'silver', 'forks', 'signs', 'special'] }
const choice = { tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'], step: 0 } as const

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
  const { game } = table({ profile: seasoned })
  game.newRun(choice)
  const before = game.view.run!, tick = () => new Promise((ok) => setTimeout(ok, 5))
  game.rotate(0, 1)
  assert.ok(game.view.tool?.type === 'ring' && game.view.tool.steps === 1 && game.view.preview?.ok)
  assert.equal(game.view.run, before)
  game.rotate(0, 1)
  await tick()
  assert.deepEqual([game.view.run!.rotations, game.view.tool], [2, null])
  game.undo()
  assert.deepEqual(game.view.run!.rings, before.rings)
  game.rotate(0, 1)
  assert.equal(game.drop(), true)
  await tick()
  assert.equal(game.view.run!.rotations, 0)
  // Рука занялась другим: поворот засчитан сразу.
  game.rotate(1, -1)
  game.pick(0)
  assert.equal(game.view.run!.rotations, 1)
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

test('кольцо: три сектора одним движением, одна отмена, здание остаётся в руке', () => {
  const { game } = table({ profile: seasoned })
  game.newRun(choice)
  const before = game.view.run!.rings[0]!.map((b) => b?.id ?? null)
  game.pick(0)
  game.dragRing(0, 1); game.dragRing(0, 2); game.dragRing(0, 3)
  assert.ok(game.view.preview?.ok)
  game.releaseRing()
  assert.equal(game.view.tool?.type, 'build')
  assert.deepEqual(game.view.run!.rings[0]!.map((b) => b?.id ?? null), before.map((_, i) => before[(i - 3 + 8) % 8]))
  // Первый поворот часовой стрелки бесплатный, остальные два стоят по витку.
  assert.equal(game.view.run!.coils, 1)
  game.undo()
  assert.deepEqual(game.view.run!.rings[0]!.map((b) => b?.id ?? null), before)
  assert.equal(game.view.run!.coils, 3)
})

test('кольцо не уезжает дальше, чем хватает витков', () => {
  const { game } = table({ profile: seasoned })
  game.newRun(choice)
  game.dragRing(1, 7)
  assert.equal(game.view.preview?.ok, false)
  game.releaseRing()
  assert.equal(game.view.run!.rotations, 4)
  assert.equal(game.view.run!.coils, 0)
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

test('проигранный раунд переигрывают с того же города и с теми же часами, сколько угодно раз', async () => {
  const t = table({ profile: seasoned })
  t.game.newRun({ ...choice, seed: 'раз' })
  const first = JSON.stringify(t.game.view.run)
  // Обновление часов не становится началом раунда: переигровка возвращает и витки.
  t.game.refresh()
  const lose = async () => { while (t.game.view.run!.phase === 'build') { t.game.launch(); await new Promise((ok) => setTimeout(ok, 5)); t.game.launch(); await t.finish() } }
  for (const _ of [1, 2]) {
    await lose()
    assert.ok(t.game.view.failed?.again)
    assert.equal(t.game.view.profile.runs, 9)
    t.game.retry()
    assert.equal(JSON.stringify(t.game.view.run), first)
    assert.equal(t.game.view.failed, null)
  }
  // Страницу закрыли на экране поражения: раунд ждёт с начала.
  await lose()
  const round = memory<RunState>(JSON.parse(first)), back = createGame({
    core, profiles, signLayouts: core.signLayouts, slots: { run: memory<RunState>(t.run.value!), profile: memory<Profile>(seasoned), round }, play: () => Promise.resolve(), skip() {}, still() {},
    emit() {}, sync() {}, refuse() {}, sound() {}, seed: () => 'x', slow: () => true, later: (f) => setTimeout(f, 0),
  })
  assert.equal(JSON.stringify(back.game.saved), first)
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
