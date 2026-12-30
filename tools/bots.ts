// Боты играют забеги без картинки.
//   npm run bots -- --tower townhall --bot smart --runs 10 --hand hour [--pairs br,rc] [--from 0] [--immortal]
//   npm run bots -- --first --bot novice --pairs br --runs 200          учебный забег
//   npm run bots -- --journey 4 --bot pupil --runs 100  путь новичка: 4 забега подряд с одним профилем, от урока. Победа ведёт на следующую башню, поражение оставляет на той же
// --retries 10: проигранный раунд переигрывают до десяти раз, как живой игрок. Это главная мерка трудности: первая ратуша около 98%, первый вокзал около 70%.
// Игроки: random ставит что попало куда попало, novice примеряет пять участков, pupil берёт лучшее число и больше ничего не умеет,
// --refresh: ученик ещё и обновляет поднос, когда ни одно здание не прибавит хотя бы 4%, как советует подсказка игры, и витрину, когда шестерни не помогают.
// smart перебирает обновления, шестерни, мастера и постройку вместе с поворотом города, master ещё и заглядывает вперёд.
// Город крутят все: наугад, по лучшему из двух чисел или по лучшему из всех. --without spin: забег без арок. --still: арки есть, а город никто не крутит.
//   npm run bots -- --tower station --pairs lg --immortal --keep .shots/states/station.json    один забег, все его ходы для проверки в браузере
// runs считается на каждую пару гильдий. Больше четырёх потоков не берём: процессор перегревается.
import { mkdirSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { apply, forecast, rewind, rules, start } from '../src/core/index.ts'
import { buyWheel, canBuy, finishRun, firstRun, fresh, nextTower, remember, unlocked } from '../src/core/profile.ts'
import { chance, int, makeRng, pick, type RngState, shuffle } from '../src/core/rng.ts'
import { buildings, gears, goods, guilds, hourRules, openings, signs, towers, wheels } from '../src/content/index.ts'
import type { Building, BuildingId, Cell, Command, GuildId, HandId, Profile, RunSetup, RunState, System, TowerId } from '../src/core/types.ts'

type Bot = 'random' | 'novice' | 'pupil' | 'smart' | 'master'
export interface Job { tower: TowerId; bot: Bot; hand: HandId; pair: [GuildId, GuildId]; seed: string; immortal: boolean; love: string[]; once: string; gift: boolean; first?: boolean; keep?: RunState[]; without: System[]; journey: number; refresh?: boolean; retries?: number; still?: boolean }
/** Один забег пути новичка. rounds: что нового пришло в каждом раунде, news: новых зданий, most: больше всего новых за раунд, gears: сколько шестерён пришлось прочесть, fresh: сколько из них впервые. */
export interface Step { tower: TowerId; guilds: readonly GuildId[]; win: boolean; hour: number; rounds: { systems: System[]; buildings: string[] }[]; news: number; most: number; gears: number; fresh: number; opened: System[]; bought: string[]; sums: number[]; pays: number[]; /** Проигранные раунды по порядку. */ fails: number[] }
export interface Result { pair: string; win: boolean; hour: number; sums: number[]; pays: number[]; offered: Record<string, number>; taken: Record<string, number>; gears: Record<string, number>; rotations: number; chime: number; coins: Record<string, number>; shown: number; left: number; idle: number; turns: number; path: Step[] }

const kindOf = new Map(buildings.map((b) => [b.id, b.kind])), goldBuilding = new Set(buildings.filter((b) => b.rarity === 'gold').map((b) => b.id))
const tokens = new Set(buildings.filter((b) => b.token).map((b) => b.id))
/** Шестерни, пользы которых не видно в ближайшем обороте: ценим на глаз, долей дохода. */
const HIDDEN_WORTH: Record<string, number> = { butterfly: 0.12, loupe: 0.05, oil: 0.05, trowel: 0.05, compass: 0.05, chisel: 0.14, fuse: 0.07, can: 0.05, flywheel: 0.1, cookbook: 0.06, bottom: 0.03 }

const spots = (s: RunState) => s.rings.flatMap((r, ring) => r.map((b, sector) => ({ b, at: { ring, sector } as Cell })))
const swap = (s: RunState, map: (b: Building) => Building): RunState => ({ ...s, rings: s.rings.map((r) => r.map((b) => (b ? map(b) : null))) })

/** Во что игрок верит: доход сейчас и доход через несколько полудней, когда подрастут сады. */
function worth(s: RunState, bot: Bot): number {
  const now = forecast(s).coins
  // Ученик верит только числу на экране.
  if (bot === 'pupil') return now
  const { turnsPerHour } = rules(s), left = (s.road.length - s.hour + 1) * turnsPerHour - s.turn, k = Math.min(6, left)
  const grows = s.rings.some((r) => r.some((b) => b && kindOf.get(b.id) === 'garden')), turns = s.setup.hand === 'reverse' || s.setup.hand === 'lame' || s.signs.includes('rusty')
  let value = now
  if (k > 0 && (grows || turns)) value = (now + forecast({ ...swap(s, (b) => (kindOf.get(b.id) === 'garden' ? { ...b, growth: b.growth + k } : b)), revolution: s.revolution + 1 }).coins) / 2
  if (bot !== 'master') return value
  const early = Math.max(0.1, 0.45 - 0.05 * s.hour)
  return value * (1 + 0.012 * Math.min(10, s.coils)) * (1 - early) + promise(s) * early
}
const price = new Map(goods.map((g) => [g.id as string, g.price]))
/** Чего ждёт мастер: город с лишним сырьём на входе и с покупателем на то, что осталось непроданным. Так видна недостроенная цепочка. */
function promise(s: RunState): number {
  const bakers = s.setup.guilds.includes('bakers'), f = forecast(bakers ? { ...s, kept: { ...s.kept, grain: (s.kept.grain ?? 0) + 3 + s.hour } } : s)
  let rest = 0
  for (const [id, n] of Object.entries(f.wasted)) rest += n! * ((price.get(id) ?? 0) + (s.prices[id as 'grain'] ?? 0))
  return f.coins + rest * f.chime * 0.6
}

/** Какой прибавки ждёт бот от часов, пока копит на мастера. THRIFT=0.1 значит «не копит». */
const THRIFT = Number(process.env.THRIFT ?? 0.04)

/** Любимые здания: --love mill,bakery заставляет бота собирать задуманный город. Так меряем силу стратегии, а не вкус бота. */
let love = new Set<string>()
/** --once opus: взять это здание при первой встрече в первые три часа. Так видна польза, которую не заметно на ход вперёд. */
let once = ''
interface Try { list: Command[]; value: number; state: RunState }
const run = (s: RunState, list: Command[]): RunState | null => { let x = s; for (const c of list) { const r = apply(x, c); if (!r.ok) return null; x = r.state } return x }

/** --still: город не крутят. Так видно, сколько стоит сам поворот. */
let still = false
/** Все положения города, кроме нынешнего. */
const angles = (s: RunState) => (!s.arch || still || rules(s).frozen ? [] : s.rings[0]!.flatMap((_, to) => { if (to === (s.turned ?? 0)) return []; const r = apply(s, { type: 'spin', to }); return r.ok ? [r.state] : [] }))
/** Повернуть город туда, где ход принесёт больше всего. */
function turned(s: RunState, bot: Bot): RunState {
  let best = s, top = worth(s, bot)
  for (const x of angles(s)) { const v = worth(x, bot); if (v > top) { top = v; best = x } }
  return best
}
/** Сколько лучших построек примерить ещё раз, уже вместе с поворотом. */
const PAIRED = 4

/** Лучшая постройка хода: ценность считается вместе с поворотом, который за ней последует, а сам поворот ещё впереди. */
function builds(s: RunState, bot: Bot): Try | null {
  const all: (Try & { plus: number })[] = [], base = Math.max(20, worth(s, bot))
  const look = (list: Command[]) => { const x = run(s, list), c = list[0]!; if (!x) return; const id = c.type === 'build' && s.offers[c.offer as number]?.id, plus = !id ? 0 : love.has(id) ? 0.25 * base : id === once && s.hour <= 3 ? 1e6 : 0; all.push({ list, value: worth(x, bot) + plus, plus, state: x }) }
  s.offers.forEach((o, offer) => {
    if (!o) return
    for (const { b, at } of spots(s)) {
      const up = b?.id === o.id && b.level < 3
      if (b && !up && b.id !== 'sprout' && b.id !== 'ghost') continue
      if (!up && goldBuilding.has(o.id) && spots(s).some((x) => x.b?.id === o.id)) continue
      if (up || o.sector === null || at.sector === o.sector) look([{ type: 'build', offer, at }])
    }
  })
  all.sort((a, b) => b.value - a.value)
  const top = s.arch ? all.slice(0, PAIRED).map((t) => ({ ...t, value: worth(turned(t.state, bot), bot) + t.plus })) : all
  return top.reduce<Try | null>((a, t) => (a && a.value >= t.value ? a : t), null)
}

function smartTurn(s0: RunState, bot: Bot, note: (kind: 'offered' | 'taken' | 'gears', id: string) => void): RunState {
  let s = s0
  for (let left = rules(s).builds; left > 0; left--) {
    // Когда витки ждёт мастер, часы обновляем, только если предложения совсем плохи.
    const v0 = worth(turned(s, bot), bot), bar = rules(s).masterCost ? THRIFT : 0.1
    let top = builds(s, bot)
    for (let guard = 0; guard < 4 && (!top || top.value - v0 < Math.max(2.5, v0 * bar)) && s.coils > 1 + s.refreshes; guard++) {
      const r = apply(s, { type: 'refresh' })
      if (!r.ok) break
      s = r.state
      for (const o of s.offers) if (o) note('offered', o.id)
      top = builds(s, bot)
    }
    if (!top || (top.value <= v0 && s.revolution > 8)) break
    const c = top.list[0]!
    if (c.type === 'build') note('taken', s.offers[c.offer as number]!.id)
    s = top.state
  }
  // Снос: призракам он приносит доход, остальным почти никогда.
  if (s.setup.guilds.includes('ghosts')) for (let guard = 0; guard < 2 && s.coils > 0; guard++) {
    const v0 = worth(s, bot)
    let best: RunState | null = null, top = v0 * 1.01
    for (const { b, at } of spots(s)) if (b && b.id !== 'ghost' && b.id !== 'sprout') { const r = apply(s, { type: 'demolish', at }); if (!r.ok) continue; const v = worth(r.state, bot) * (1 + 0.01 * (r.state.demolished - s.demolished)); if (v > top) { top = v; best = r.state } }
    if (!best) break
    s = best
  }
  s = turned(s, bot)
  // Монет на плату не хватает: сперва звон последнего оборота, потом всё остальное.
  if (s.turn >= rules(s).turnsPerHour && s.coins + forecast(s).coins < s.plan.payment) {
    const saved = rescue(s) ?? rescue(hire(shop(s, bot, note), bot))
    if (saved) return saved
  }
  return hire(shop(s, bot, note), bot)
}
/** Сколько витков надо отдать звону, чтобы собрать плату. null: не спасает и вся пружина. */
function rescue(s: RunState): RunState | null {
  for (let x = s; ;) {
    if (x.coins + forecast(x).coins >= x.plan.payment) return x
    const r = apply(x, { type: 'crank' })
    if (!r.ok) return null
    x = r.state
  }
}
/** Мастер за витки: уровень зданию, которое прибавит городу больше всех. */
function hire(s: RunState, bot: Bot): RunState {
  for (let guard = 0; guard < 2; guard++) {
    const price = rules(s).masterCost
    if (!price || price > s.coils) break
    let best: RunState | null = null, top = worth(s, bot) * 1.02
    for (const { b, at } of spots(s)) if (b && b.level < 3) { const r = apply(s, { type: 'hire', at }); if (!r.ok) continue; const v = worth(r.state, bot); if (v > top) { top = v; best = r.state } }
    if (!best) break
    s = best
  }
  return s
}
const gearWorth = (s: RunState, x: RunState, id: string, bot: Bot) => worth(x, bot) / Math.max(1, worth(s, bot)) - 1 + (HIDDEN_WORTH[id] ?? 0)

function shop(s: RunState, bot: Bot, note: (kind: 'gears', id: string) => void): RunState {
  let best: { state: RunState; gain: number; id: string } | null = null
  s.stand.forEach((g, item) => {
    const buy = (bar: number, slot?: number) => { const r = apply(s, { type: 'buyGear', item, ...(slot !== undefined && { slot }) }); if (!r.ok) return; const gain = gearWorth(s, r.state, g.id, bot) - bar; if (gain > (best?.gain ?? 0)) best = { state: r.state, gain, id: g.id } }
    if (s.shaft.length < rules(s).gearSlots) buy(0.05)
    else s.shaft.forEach((old, slot) => buy(0.08 + (HIDDEN_WORTH[old.id] ?? 0), slot))
  })
  if (!best) return s
  note('gears', (best as { id: string }).id)
  return (best as { state: RunState }).state
}

function decide(s: RunState, bot: Bot, rng: RngState): RunState {
  const c = s.choices[0]!, sectors = s.rings[0]!.length, blind = bot === 'novice' || bot === 'random', go = (cmd: Command) => { const r = apply(s, cmd); return r.ok ? r.state : null }
  const refuse = () => go({ type: 'choose', option: -1 }) ?? go({ type: 'choose', option: 0 })!
  if (blind) {
    if (c.type === 'fork') return go({ type: 'choose', option: chance(rng, 0.3) ? 1 : 0 })!
    if (c.type === 'gear') return go({ type: 'choose', option: int(rng, 0, c.options.length - 1) }) ?? refuse()
    for (let i = 0; i < 40; i++) { const x = go({ type: 'choose', option: c.type === 'master' ? 0 : int(rng, 0, c.options.length - 1), at: { ring: int(rng, 0, s.rings.length - 1), sector: int(rng, 0, sectors - 1) }, sector: int(rng, 0, sectors - 1) }); if (x) return x }
    return refuse()
  }
  if (c.type === 'fork' && bot === 'pupil') return go({ type: 'choose', option: 0 })!
  if (c.type === 'fork') {
    // На особый час идёт, если запаса дохода хватает.
    const safe = c.options.map((h, option) => ({ option, x: go({ type: 'choose', option })!, h })), hard = safe[1]!
    return h3(hard.x, bot) > hard.h.payment * 1.3 ? hard.x : safe[0]!.x
  }
  let best: RunState | null = null, top = worth(s, bot)
  const wise = bot === 'pupil' ? 0 : 1, look = (cmd: Command, plus = 0) => { const x = go(cmd); if (!x) return; const v = worth(x, bot) * (1 + plus); if (v > top || !best) { top = v; best = x } }
  if (c.type === 'gear') c.options.forEach((id, option) => look({ type: 'choose', option }, wise * (HIDDEN_WORTH[id] ?? 0)))
  if (c.type === 'blueprint') c.options.forEach((_, option) => { for (const { at } of spots(s)) look({ type: 'choose', option, at }) })
  if (c.type === 'master') for (const { b, at } of spots(s)) if (b && b.level < 3) look({ type: 'choose', option: 0, at })
  if (c.type === 'sign') c.options.forEach((_, option) => { for (let sector = 0; sector < sectors; sector++) look({ type: 'choose', option, sector }) })
  return best ?? refuse()
}
/** Сколько город принесёт за три оборота по правилам нового часа. */
const h3 = (s: RunState, bot: Bot) => worth(s, bot) * rules(s).turnsPerHour

function noviceTurn(s0: RunState, rng: RngState, note: (kind: 'offered' | 'taken' | 'gears', id: string) => void): RunState {
  let s = s0
  for (let left = rules(s).builds; left > 0; left--) {
    const list = s.offers.flatMap((o, i) => (o ? [{ o, i }] : []))
    if (!list.length) break
    const { o, i } = pick(rng, list), can = spots(s).filter(({ b, at }) => (o.sector === null || at.sector === o.sector ? !b : false) || (b?.id === o.id && b.level < 3))
    let best: RunState | null = null, top = -1
    for (let k = 0; k < 5 && can.length; k++) { const r = apply(s, { type: 'build', offer: i, at: pick(rng, can).at }); if (r.ok) { const v = forecast(r.state).coins; if (v > top) { top = v; best = r.state } } }
    if (!best) break
    note('taken', o.id)
    s = best
  }
  // Из двух положений города наугад выбирает то, где число больше.
  const two = shuffle(rng, angles(s)).slice(0, 2).sort((a, b) => forecast(b).coins - forecast(a).coins)[0]
  if (two && forecast(two).coins > forecast(s).coins) s = two
  const item = s.stand.findIndex((g) => !g.sold && g.price <= s.coils)
  if (item >= 0) { const r = apply(s, { type: 'buyGear', item }); if (r.ok) { note('gears', s.stand[item]!.id); s = r.state } }
  return s
}

/** Случайное здание на случайный участок, где оно встанет, и город поворачивается куда попало. */
function randomTurn(s: RunState, rng: RngState): RunState {
  const to = angles(s)
  if (to.length) s = pick(rng, to)
  const can = s.offers.flatMap((_, offer) => spots(s).flatMap(({ at }) => { const r = apply(s, { type: 'build', offer, at }); return r.ok ? [{ offer, s: r.state }] : [] }))
  if (!can.length) return s
  const offer = pick(rng, [...new Set(can.map((x) => x.offer))])
  return pick(rng, can.filter((x) => x.offer === offer)).s
}
/** Прибавка, ниже которой игра напоминает: «Ничего не подходит? Обнови часы». Порог тот же, что в src/app/tutorial.ts. */
const DULL = 0.04
/**
 * Ровно то, чему учит урок: лучшее число среди всех часов и участков. Сперва поворачивает город туда, где прогноз выше, строит и проверяет поворот ещё раз. Шестерню берёт, если число растёт.
 * renew: ещё и слушается подсказки, обновляет часы, пока ни одно здание не даёт заметной прибавки.
 */
function pupilTurn(s: RunState, rng: RngState, note: Note, renew: boolean): RunState {
  s = turned(s, 'pupil')
  for (let left = rules(s).builds; left > 0; left--) {
    let best: { s: RunState; id: string }[] = [], top = -1
    for (;;) {
      s.offers.forEach((o, offer) => { for (const { at } of o ? spots(s) : []) { const r = apply(s, { type: 'build', offer, at }); if (!r.ok) continue; const v = forecast(r.state).coins; if (v > top) { top = v; best = [] } if (v === top) best.push({ s: r.state, id: o!.id }) } })
      const now = forecast(s).coins, r = renew && top - now <= now * DULL ? apply(s, { type: 'refresh' }) : null
      if (!r?.ok) break
      s = r.state
      best = []
      top = -1
      for (const o of s.offers) if (o) note('offered', o.id)
    }
    if (!best.length) break
    const x = pick(rng, best)
    note('taken', x.id)
    s = x.s
  }
  s = turned(s, 'pupil')
  // С обновлением: ни одна шестерня не прибавляет, а витков вдоволь, значит, просит у витрины другие.
  for (let guard = 0; guard < 3; guard++) {
    // Одну за приезд: ту, с которой число растёт больше всего. На полном валу меняет ту, без которой число падает меньше.
    let best: RunState | null = null, id = '', top = forecast(s).coins
    for (const [item, g] of s.stand.entries()) for (const slot of s.shaft.length < rules(s).gearSlots ? [undefined] : s.shaft.keys()) { const r = apply(s, { type: 'buyGear', item, ...(slot !== undefined && { slot }) }), v = r.ok ? forecast(r.state).coins : -1; if (r.ok && v > top) { top = v; best = r.state; id = g.id } }
    if (best) { note('gears', id); s = best; break }
    const r = renew && s.coils >= 7 ? apply(s, { type: 'restock' }) : null
    if (!r?.ok) break
    s = r.state
  }
  return s
}

const all = { buildings: buildings.filter((b) => !b.token).map((b) => b.id), gears: gears.map((g) => g.id), signs: signs.map((x) => x.id), hourRules: hourRules.map((h) => h.id), systems: openings.map((o) => o.system), features: [] }

/**
 * --gift: забег начинается с готовой связкой, двумя лучшими медными зданиями своих гильдий на лучших местах внутреннего кольца.
 * Если с ней пара догоняет остальных, слаба не гильдия, а бот: он не умеет собирать её цепочку.
 */
const gifts = new Map<string, readonly { id: string; at: Cell }[]>()
function gift(s: RunState, bot: Bot): RunState {
  const own = buildings.filter((b) => b.guild && s.setup.guilds.includes(b.guild) && b.rarity === 'copper').map((b) => b.id), key = s.setup.guilds.join()
  const put = (x: RunState, id: BuildingId, { ring, sector }: Cell): RunState => ({ ...x, nextUid: x.nextUid + 1, rings: x.rings.map((r, i) => (i === ring ? r.map((b, k) => (k === sector ? { uid: x.nextUid, id, level: 1 as const, growth: kindOf.get(id) === 'garden' ? 1 : 0 } : b)) : r)) })
  let best = gifts.get(key)
  if (!best) {
    let top = 0
    const free = s.rings[0]!.flatMap((b, sector) => (b ? [] : [{ ring: 0, sector }]))
    for (const a of own) for (const at of free) {
      const x = put(s, a, at)
      for (const b of own) for (const to of free) if (to.sector !== at.sector) { const v = worth(put(x, b, to), bot); if (v > top) { top = v; best = [{ id: a, at }, { id: b, at: to }] } }
    }
    gifts.set(key, best!)
  }
  return best!.reduce((x, g) => put(x, g.id as BuildingId, g.at), s)
}

type Note = (kind: 'offered' | 'taken' | 'gears', id: string) => void
const turnOf = (s: RunState, { bot, refresh: renew = false }: Job, rng: RngState, note: Note) =>
  bot === 'random' ? randomTurn(s, rng) : bot === 'novice' ? noviceTurn(s, rng, note) : bot === 'pupil' ? pupilTurn(s, rng, note, renew) : smartTurn(s, bot, note)

/** Забег от начала до конца. see: заглянуть в каждое состояние, которое увидел бы игрок. */
function play(s: RunState, j: Job, rng: RngState, res: Result, see?: (s: RunState) => void): RunState {
  const { sums, pays } = res
  const note: Note = (kind, id) => { if (kind === 'taken' && id === once) once = ''; res[kind][id] = (res[kind][id] ?? 0) + 1 }
  let sum = 0
  for (let guard = 0; guard < 400; guard++) {
    j.keep?.push(s)
    see?.(s)
    if (s.phase === 'choice') { s = decide(s, j.bot, rng); continue }
    if (s.phase !== 'build') break
    for (const o of s.offers) if (o) note('offered', o.id)
    s = turnOf(s, j, rng, note)
    see?.(s)
    res.rotations += s.rotations
    res.turns++
    res.left += s.coils
    if (s.coils + rules(s).coilsPerTurn > rules(s).coilsMax) res.idle++
    const f = forecast(s), hour = s.hour, pay = s.plan.payment
    if (j.immortal) s = { ...s, coins: s.coins + 1e9 }
    res.chime = f.chime
    sum += f.coins
    if (s.hour === s.road.length) { res.coins = {}; for (const { b } of spots(s)) if (b && f.byBuilding[b.uid]) res.coins[b.id] = (res.coins[b.id] ?? 0) + f.byBuilding[b.uid]!.coins / Math.max(1, f.coins) }
    const r = apply(s, { type: 'launch' })
    if (!r.ok) throw new Error(`Ключ не завёлся: ${r.why}, зерно ${j.seed}`)
    s = r.state
    if (s.hour !== hour || s.phase !== 'build') { sums.push(sum); pays.push(pay); sum = 0 }
  }
  res.win = s.phase === 'won'
  res.hour = s.hour
  res.shown = s.shown?.length ?? 0
  return s
}

/** Закрыть системы насовсем: и те, что открыты сразу, и те, что пришли бы посреди забега. */
const trim = (setup: RunSetup, without: readonly System[]): RunSetup => ({ ...setup, open: { ...setup.open, systems: setup.open.systems.filter((x) => !without.includes(x)), later: (setup.open.later ?? []).filter((l) => !without.includes(l.system)) } })
const empty = (j: Job): Result => ({ pair: code(j.pair), win: false, hour: 0, sums: [], pays: [], offered: {}, taken: {}, gears: {}, rotations: 0, chime: 1, coins: {}, shown: 0, left: 0, idle: 0, turns: 0, path: [] })

/** Несколько забегов подряд с одним профилем, от урока. Проваленный раунд урока повторяют, рубины тратят на ближайшее колесо, башню берут самую позднюю из открытых. */
function journey(j: Job): Result {
  const rng = makeRng(j.seed, 'bot'), res = empty(j), known = new Set<string>(), visited = new Set<TowerId>()
  let p: Profile = fresh()
  for (let i = 0; i < j.journey; i++) {
    const have = unlocked(p), tower = nextTower(p), pair = shuffle(rng, have.guilds), calm = !visited.has(tower)
    const seed = `${j.seed}-${i}`, setup = trim(i ? { seed, tower, hand: 'hour', guilds: [pair[0]!, pair[1] ?? pair[0]!], open: { ...have.open, ...(calm && { calm }) } } : firstRun(seed), j.without)
    visited.add(tower)
    const step: Step = { tower: setup.tower, guilds: setup.guilds, win: false, hour: 0, rounds: [], news: 0, most: 0, gears: 0, fresh: 0, opened: [], bought: [], sums: [], pays: [], fails: [] }, read = new Set<string>()
    let round = start(setup).state, end = round
    const see = (s: RunState) => {
      const old = p, now = (step.rounds[s.hour - 1] ??= { systems: [], buildings: [] })
      p = remember(p, s)
      now.systems.push(...p.systems.filter((x) => !old.systems.includes(x)))
      // Побег и привидение не выпадают: их приводит здание, о котором игрок только что прочёл.
      now.buildings.push(...p.seen.buildings.filter((id) => !old.seen.buildings.includes(id) && !tokens.has(id)))
      const c = s.choices[0]
      for (const id of [...s.stand.map((g) => g.id), ...(c?.type === 'gear' ? c.options : [])]) { read.add(id); if (!known.has(id)) { known.add(id); step.fresh++ } }
      if (s.phase === 'build' && s.turn === 1 && s.built === 0) round = s
    }
    res.sums = step.sums; res.pays = step.pays
    for (let guard = 0; guard < 200; guard++) {
      end = play(round, j, rng, res, see)
      if (end.phase === 'won') break
      if (setup.script) continue
      step.fails.push(end.hour)
      const n = step.fails.filter((x) => x === end.hour).length
      if (n > (j.retries ?? 0)) break
      round = rewind(round, `${seed}-${end.hour}-${n}`)
    }
    const done = finishRun(p, end)
    p = done.profile
    for (let guard = 0; guard < 9; guard++) { const w = wheels.filter((x) => canBuy(p, x.id) === 'yes').sort((a, b) => a.cost - b.cost)[0]; if (!w) break; p = buyWheel(p, w.id); step.bought.push(w.id) }
    const news = step.rounds.map((r) => r.buildings.length)
    res.path.push({ ...step, win: end.phase === 'won', hour: end.hour, news: news.reduce((a, n) => a + n, 0), most: Math.max(...news), gears: read.size, opened: done.opened })
  }
  return res
}

export function playRun(j: Job): Result {
  love = new Set(j.love)
  once = j.once
  still = !!j.still
  if (j.journey) return journey(j)
  const res = empty(j)
  let s = start(trim(j.first ? firstRun(j.seed) : { seed: j.seed, tower: j.tower, hand: j.hand, guilds: j.pair, open: all }, j.without)).state
  if (j.gift) s = gift(s, j.bot)
  play(s, j, makeRng(j.seed, 'bot'), res)
  return res
}

/** Пара гильдий двумя буквами: призраки это h, потому что g занята садовниками. */
const code = (p: readonly GuildId[]) => p.map((g) => (g === 'ghosts' ? 'h' : g[0])).join('')
const PAIRS: [GuildId, GuildId][] = guilds.flatMap((a, i) => guilds.slice(i + 1).map((b): [GuildId, GuildId] => [a.id, b.id]))

if (!isMainThread && workerData?.jobs) {
  for (const j of workerData.jobs as Job[]) parentPort!.postMessage(playRun(j))
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values: v } = parseArgs({ options: { tower: { type: 'string', default: 'townhall' }, bot: { type: 'string', default: 'smart' }, runs: { type: 'string', default: '6' }, hand: { type: 'string', default: 'hour' }, still: { type: 'boolean', default: false }, pairs: { type: 'string', default: '' }, from: { type: 'string', default: '0' }, immortal: { type: 'boolean', default: false }, full: { type: 'boolean', default: false }, love: { type: 'string', default: '' }, once: { type: 'string', default: '' }, gift: { type: 'boolean', default: false }, json: { type: 'string' }, first: { type: 'boolean', default: false }, keep: { type: 'string' }, journey: { type: 'string', default: '0' }, refresh: { type: 'boolean', default: false }, retries: { type: 'string', default: '0' },
    without: { type: 'string', default: '' } } })
  const pairs = +v.journey ? PAIRS.slice(0, 1) : PAIRS.filter((p) => !v.pairs || v.pairs.split(',').includes(code(p)))
  // У каждой пары своё зерно: с общим 28 пар играли бы один и тот же расклад часов, и замер был бы в 28 раз беднее.
  const jobs = pairs.flatMap((pair) => Array.from({ length: +v.runs }, (_, i): Job => ({ tower: v.tower as TowerId, bot: v.bot as Bot, hand: v.hand as HandId, still: v.still, pair, seed: `${v.tower}-${+v.from + i}-${code(pair)}`, immortal: v.immortal, love: v.love ? v.love.split(',') : [], once: v.once, gift: v.gift, first: v.first, without: v.without.split(',').filter(Boolean) as System[], journey: +v.journey, refresh: v.refresh, retries: +v.retries })))
  if (v.keep) {
    const keep: RunState[] = [], done = playRun({ ...jobs[0]!, keep })
    mkdirSync(dirname(v.keep), { recursive: true })
    writeFileSync(v.keep, JSON.stringify(keep))
    console.log(`${v.keep}: ходов и выборов ${keep.length}, ${done.win ? 'победа' : `конец на ${done.hour} часу`}`)
    process.exit(0)
  }
  const n = Math.min(4, availableParallelism(), jobs.length), out: Result[] = [], t0 = performance.now()
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % n === k) } })
    w.on('message', (r: Result) => out.push(r)); w.on('error', bad); w.on('exit', () => ok())
  })))
  if (+v.journey) {
    const share = (n: number, of: number) => `${Math.round((n / Math.max(1, of)) * 100)}%`
    console.log(`путь новичка, ${v.bot}${v.refresh ? ' с обновлением' : ''}${+v.retries ? `, до ${v.retries} повторов раунда` : ''}: игроков ${out.length}, ${((performance.now() - t0) / 1000).toFixed(0)} с`)
    for (let i = 0; i < +v.journey; i++) {
      const row = out.map((r) => r.path[i]!), avg = (f: (x: Step) => number) => (row.reduce((a, x) => a + f(x), 0) / row.length).toFixed(1)
      const where = towers.flatMap((t) => { const l = row.filter((x) => x.tower === t.id); return l.length ? [`${t.id} ${share(l.filter((x) => x.win).length, l.length)} из ${l.length}`] : [] })
      console.log(`  ${String(i + 1).padStart(2)}: побед ${where.join(', ')} | новых зданий ${avg((x) => x.news)}, за раунд до ${Math.max(...row.map((x) => x.most))} | шестерён прочёл ${avg((x) => x.gears)}, новых ${avg((x) => x.fresh)} | систем за раунд до ${Math.max(...row.flatMap((x) => x.rounds.map((r) => r.systems.length)))}, в меню ${[...new Set(row.flatMap((x) => x.opened))].join(', ') || 'ничего'} | куплено ${avg((x) => x.bought.length)}`)
      // Что пришло в каждом раунде у большинства, кто до него дошёл.
      const often = (list: string[]) => { const n = new Map<string, number>(); for (const x of list) n.set(x, (n.get(x) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0] }
      for (const t of i ? towers : []) {
        const l = row.filter((x) => x.tower === t.id)
        if (l.length && +v.retries) console.log(`      ${t.id}, проигрыши по раундам: ` + t.payments.map((_, h) => l.reduce((n, x) => n + x.fails.filter((f) => f === h + 1).length, 0)).join(' ') + `, без повторов прошли ${share(l.filter((x) => x.win && !x.fails.length).length, l.length)}`)
        if (l.length) console.log(`      ${t.id}: ` + t.payments.map((_, h) => { const at = l.flatMap((x) => (x.rounds[h] ? [x.rounds[h]] : [])), pick = [at.map((r) => r.systems.join('+')), at.map((r) => r.buildings.join('+'))].map((list) => { const top = often(list); return top && top[1] * 2 >= list.length ? top[0] : '…' }); return `${h + 1} ${pick.filter(Boolean).join(' и ') || '·'}` }).join(' | '))
      }
    }
    if (v.json) writeFileSync(v.json, JSON.stringify(out.map((r) => r.path)))
    process.exit(0)
  }
  // Доход и плата по часам каждого забега: по бессмертным забегам плату подбирают без новых прогонов.
  if (v.json) writeFileSync(v.json, JSON.stringify(out.map(({ pair, sums, pays, win }) => ({ pair, sums, pays, win }))))
  const rate = (l: Result[]) => `${Math.round((l.filter((r) => r.win).length / Math.max(1, l.length)) * 100)}%`, mid = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0
  const lost = out.filter((r) => !r.win).map((r) => r.hour), hours = Math.max(...out.map((r) => r.sums.length))
  console.log(`${v.tower}, ${v.hand}${v.still ? ', не крутит' : ''}, ${v.bot}${v.refresh ? ' с обновлением' : ''}: побед ${rate(out)} из ${out.length} | гибель по часам ${Array.from({ length: hours }, (_, h) => lost.filter((x) => x === h + 1).length).join(' ')} | звон ${mid(out.map((r) => r.chime)).toFixed(1)}, поворотов ${(out.reduce((a, r) => a + r.rotations, 0) / out.length).toFixed(1)}, шестерён прочёл ${(out.reduce((a, r) => a + r.shown, 0) / out.length).toFixed(1)}, витков к ключу ${(out.reduce((a, r) => a + r.left, 0) / out.reduce((a, r) => a + r.turns, 0)).toFixed(1)}, сгорает в ${Math.round((out.reduce((a, r) => a + r.idle, 0) / out.reduce((a, r) => a + r.turns, 0)) * 100)}% ходов | ${((performance.now() - t0) / 1000).toFixed(0)} с`)
  console.log('  пары: ' + pairs.map(code).map((p) => `${p} ${rate(out.filter((r) => r.pair === p))}`).join('  '))
  console.log('  доход часа, середина: ' + Array.from({ length: hours }, (_, h) => Math.round(mid(out.flatMap((r) => (r.sums[h] === undefined ? [] : [r.sums[h]!]))))).join(' '))
  if (v.full) {
    const sum = (k: 'offered' | 'taken' | 'gears' | 'coins') => { const m: Record<string, number> = {}; for (const r of out) for (const [id, x] of Object.entries(r[k])) m[id] = (m[id] ?? 0) + x; return m }
    const off = sum('offered'), took = sum('taken'), coins = sum('coins')
    for (const b of buildings.filter((x) => off[x.id]).sort((a, c) => (took[c.id] ?? 0) / off[c.id]! - (took[a.id] ?? 0) / off[a.id]!)) console.log(`  ${b.name.padEnd(16)} берут ${String(Math.round(((took[b.id] ?? 0) / off[b.id]!) * 100)).padStart(3)}% из ${String(off[b.id]).padStart(4)}   монеты ${(((coins[b.id] ?? 0) / out.length) * 100).toFixed(1).padStart(5)}%`)
    console.log('  шестерни: ' + Object.entries(sum('gears')).sort((a, c) => c[1] - a[1]).map(([id, x]) => `${id} ${x}`).join(', '))
  }
}
/** Один ход ученика и его выбор награды: для замеров показа и сохранений. */
export const pupil = (s: RunState, rng: RngState) => pupilTurn(s, rng, () => {}, true)
export const decideFor = (s: RunState, rng: RngState) => decide(s, 'pupil', rng)
