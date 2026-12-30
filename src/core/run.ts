// Команды игрока и ход забега от первого хода до последней платы.
import { edition, gearPrice, pace, springCoils, startCoils } from '../content/index.ts'
import { dim, hang, openArch, spin, take } from './arch.ts'
import { City } from './city.ts'
import { cents, buildingDef, type Draft, draft, gearDef, guildDef, has, inside, isGarden, towerDef, wound } from './defs.ts'
import { drawFork, drawOffers, drawReward, drawRoad, drawStand, firstGear, guest, layout, redrawRoad } from './draw.ts'
import { makeRng } from './rng.ts'
import { goalsOf, rules } from './rules.ts'
import { calm, eighths, type News, passing, Tape } from './tape.ts'
import type { Building, BuildingId, Cell, Command, GearId, Log, Offer, Refusal, Result, RunSetup, RunState, Source, System } from './types.ts'

const player: Source = { player: true }
/** Сколько витков идёт в зачёт за шестерню, которую сменила новая. */
export const tradeIn = (id: GearId) => Math.floor(gearPrice[gearDef(id).rarity] / 2)
const pause = eighths(1)

/** Рубины за забег: за часы, особые часы и победу. Пока сердце башни закрыто, о рубинах молчим и не считаем их. */
export function rubies(s: RunState | Draft): number {
  if (!has(s.setup, 'heart')) return 0
  const { rubies: r } = towerDef(s.setup.tower)
  return s.stats.hoursPaid * r.hour + s.stats.specialPaid * r.special + (s.phase === 'won' ? r.win : 0)
}

// ── деньги и постройки ──

function coils(d: Draft, amount: number, tape: Tape | null, over = false) {
  const total = over || amount < 0 ? d.coils + amount : wound(d.coils, amount, rules(d).coilsMax), change = total - d.coils
  d.coils = total
  if (change) tape?.push({ type: 'coils', amount: change, total, source: player })
}
const refreshPrice = (d: Draft) => { const r = rules(d); return d.refreshes < r.freeRefreshes ? 0 : r.refreshCost + d.refreshes - r.freeRefreshes }

/** Дать зданиям и шестерням откликнуться на событие стройки. */
function happen(d: Draft, tape: Tape | null, act: (city: City) => void) {
  const city = new City(d, tape)
  act(city)
  city.save(d)
}

/** Поставить здание или уровень. free: чертёж не тратит постройку хода. Возвращает отказ или uid. */
function put(d: Draft, id: BuildingId, at: Cell | undefined, sector: number | null, tape: Tape | null): Refusal | number {
  if (!inside(d, at)) return 'badTarget'
  const old = d.rings[at.ring]![at.sector], def = buildingDef(id)
  if (old?.id === id) {
    if (old.level >= 3) return 'topLevel'
    happen(d, tape, (city) => city.raise(city.find(old.uid), player))
    return old.uid
  }
  if (old && !buildingDef(old.id).token) return 'cellTaken'
  if (def.rarity === 'gold' && d.rings.some((r) => r.some((b) => b?.id === id))) return 'onlyOne'
  if (sector !== null && sector !== at.sector && !rules(d).anyTime) return 'wrongTime'
  if (old) tape?.push({ type: 'demolished', uid: old.uid, at })
  const b: Building = { uid: d.nextUid++, id, level: 1, growth: isGarden(def) ? 1 : 0 }
  d.rings[at.ring]![at.sector] = b
  tape?.push({ type: 'built', building: b, at, source: player })
  happen(d, tape, (city) => city.emit('build', city.find(b.uid)))
  return b.uid
}

/** Шестерня встаёт в конец вала, а на полном валу на место slot. */
function addGear(d: Draft, id: GearId, tape: Tape | null, slot = d.shaft.length) {
  const gear = { uid: d.nextUid++, id }, [old] = d.shaft.splice(slot, 1, gear)
  if (old) tape?.push({ type: 'gearRemoved', gear: old, slot, broken: false })
  tape?.push({ type: 'gearAdded', gear, slot })
}
const full = (d: Draft) => d.shaft.length >= rules(d).gearSlots

// ── ход и час ──

/** Незнакомое серебро приходит в тот сектор, где принесёт больше всего: со случайным сектором совет «куда ставить» чаще всего не выполнить. */
function aim(d: Draft, { id, sector }: Offer): number | null {
  // Арки этого хода не в счёт: завтра они будут в других местах, а здание останется.
  const { arch: _, ...bare } = d
  let best = sector, top = -1
  d.rings.forEach((r, ring) => r.forEach((old, at) => {
    if (old && !buildingDef(old.id).token) return
    const b: Building = { uid: d.nextUid, id, level: 1, growth: isGarden(buildingDef(id)) ? 1 : 0 }
    const { coins } = new City({ ...bare, rings: d.rings.map((x, i) => (i === ring ? x.map((y, k) => (k === at ? b : y)) : x)) }, null).revolve()
    // Где прибавка одинаковая, решает случай, как и раньше.
    if (coins > top || (coins === top && at === sector)) { top = coins; best = at }
  }))
  return best
}
/** Показанное сейчас встаёт в конец списка: если других не хватит, оно вернётся последним. */
const behind = <T>(before: readonly T[] | undefined, now: readonly T[]): T[] => [...(before ?? []).filter((x) => !now.includes(x)), ...now]
/** Поднос нового хода: незнакомое здание раунда лежит первым. */
function deal(d: Draft) {
  d.passed = []
  const offers = drawOffers(d, rules(d)), news = offers[0]
  d.offers = news && news.sector !== null && news.id === guest(d) ? [{ ...news, sector: aim(d, news) }, ...offers.slice(1)] : offers
}
function beginTurn(d: Draft, tape: Tape | null, first = false) {
  d.built = d.rotations = d.refreshes = 0
  d.stood = d.turned ?? 0
  tape?.push({ type: 'turn', hour: d.hour, turn: d.turn, revolution: d.revolution })
  const r = rules(d)
  if (!first) coils(d, r.coilsPerTurn, tape)
  hang(d, tape)
  deal(d)
  tape?.push({ type: 'offers', offers: [...d.offers], refreshed: false })
}
/** Раунд с первого хода: город, витки и шестерни прежние, а здания приходят другие. s: первое состояние раунда. В уроке здания заданы заранее. */
export function rewind(s: RunState, seed: string): RunState {
  if (s.setup.script) return s
  const d = draft(s)
  d.rng.offers = makeRng(seed, 'offers')
  deal(d)
  return d
}
function newStand(d: Draft, tape: Tape | null) {
  const had = d.stand.length
  d.restocks = 0
  d.unsold = []
  d.stand = drawStand(d, rules(d))
  // Пустая витрина тоже событие: она уезжает до следующего чётного раунда.
  if (had || d.stand.length) tape?.push({ type: 'stand', items: [...d.stand] })
}
/** Что приходит в этом раунде, если его номер есть в later. */
const due = ({ open }: RunSetup, hour: number): System[] => (open.later ?? []).filter((l) => l.hour === hour && !open.systems.includes(l.system)).map((l) => l.system)
const opened = (setup: RunSetup, more: readonly System[]): RunSetup => (more.length ? { ...setup, open: { ...setup.open, systems: [...setup.open.systems, ...more] } } : setup)

/** Новое приходит посреди забега и сразу работает. */
function unlock(d: Draft, tape: Tape | null): System[] {
  const news = due(d.setup, d.hour)
  if (!news.length) return news
  d.setup = opened(d.setup, news)
  if (news.some((x) => x === 'gifts' || x === 'gears' || x === 'forks' || x === 'special')) redrawRoad(d)
  if (news.includes('signs')) {
    d.signs = layout(d.setup, d.rng.signs)
    d.signs.forEach((sign, sector) => { if (sign) tape?.push({ type: 'signPlaced', sector, sign }) })
  }
  if (news.includes('coils')) coils(d, startCoils, tape)
  if (news.includes('spin')) openArch(d)
  return news
}
function nextHour(d: Draft, tape: Tape | null) {
  d.plan = d.road[d.hour]!
  d.hour++
  d.turn = 1
  d.taken = []
  d.phase = 'build'
  tape?.wait(pause)
  const news = unlock(d, tape)
  tape?.push({ type: 'hour', hour: d.hour, plan: d.plan })
  happen(d, tape, (city) => city.emit('hour'))
  newStand(d, tape)
  tape?.wait(pause)
  // Пружина приходит уже заведённой, поэтому доход хода к ней не прибавляется.
  beginTurn(d, tape, news.includes('coils'))
}
/** Показать следующий выбор, а когда они кончились, продолжить забег. */
function proceed(d: Draft, tape: Tape | null) {
  if (d.choices.length) {
    d.phase = 'choice'
    tape?.wait(pause)
    tape?.push({ type: 'choice', choice: d.choices[0]! })
  } else if (d.stats.hoursPaid === d.hour) nextHour(d, tape)
  else d.phase = 'build'
}

function pay(d: Draft, early: boolean, tape: Tape | null) {
  const { plan } = d
  tape?.wait(pause)
  tape?.push({ type: 'paid', payment: plan.payment, coins: d.coins, early })
  dim(d)
  if (early) { const r = rules(d); coils(d, r.earlyCoils * (r.turnsPerHour - d.turn + 1), tape, true) }
  d.coins = 0
  d.stats.hoursPaid++
  if (plan.rules.length) d.stats.specialPaid++
  if (d.hour === d.road.length) {
    d.phase = 'won'
    tape?.push({ type: 'won', rubies: rubies(d) })
    return
  }
  d.rings.forEach((r, ring) => r.forEach((b, sector) => {
    if (!b?.hidden) return
    const { hidden: _, ...open } = b
    r[sector] = open
    tape?.push({ type: 'hidden', uid: b.uid, at: { ring, sector }, hidden: false, source: { hourRule: plan.rules[0]! } })
  }))
  // Правило часа кончилось вместе с платой: чертёж уже примеряют без него.
  d.plan = { ...plan, rules: [] }
  if (plan.reward === 'spring') coils(d, springCoils, tape, true)
  if (plan.reward === 'tooth') d.extraSlots++
  const choice = plan.reward && drawReward(d, plan.reward)
  if (choice) d.choices.push(choice)
  if (!d.road[d.hour]) d.choices.push(drawFork(d))
  proceed(d, tape)
}

function lose(d: Draft, tape: Tape | null) {
  d.phase = 'lost'
  tape?.push({ type: 'lost', missing: Math.max(0, d.plan.payment - d.coins), rubies: rubies(d) })
}

/** Что нового в городе с прошлого хода и кому это помогло больше всего. Прогноз тот же, что и сам ход, поэтому известно заранее. */
function newsOf(s: RunState): News {
  const { list, steps, coins } = new City(s, null).revolve(), { last } = s, fired = list.filter((b) => b.runs), had = (b: { uid: number }) => last?.[b.uid]
  // Забег прошлой версии прошлого хода не помнит: новы те, кого поставили сейчас.
  const made = last || s.revolution === 1 ? fired.filter((b) => had(b)?.[0] !== b.level) : fired.filter((b) => b.uid >= s.nextUid - s.built)
  const gain = (b: (typeof list)[number]) => b.coins - (had(b)?.[1] ?? 0)
  const helped = !last ? [] : fired.filter((b) => !made.includes(b) && gain(b) > Math.max(1, (had(b)?.[1] ?? 0) * 0.1)).sort((a, b) => gain(b) - gain(a)).slice(0, pace.city.helped)
  // Главная продажа хода видна всегда, даже когда она не новость: к ней ведёт весь город.
  const best = fired.reduce<(typeof list)[number] | null>((a, b) => (b.coins > (a?.coins ?? 0) ? b : a), null)
  if (best && best.coins > coins * 0.25) helped.push(best)
  return { made: new Set(made.map((b) => b.uid)), helped: new Set(helped.map((b) => b.uid)), fired: steps.length }
}

function launch(d: Draft, tape: Tape | null): number {
  const city = new City(d, tape).revolve(), last = d.turn >= city.rules.turnsPerHour
  city.saveRevolution(d)
  d.last = Object.fromEntries(city.list.map((b) => [b.uid, [b.level, b.coins] as const]))
  d.taken.push(city.coins)
  take(d, city.rules.brief > 0)
  const length = tape?.now ?? 0
  tape?.hold()
  tape?.wait(pause)
  if (!last) { d.turn++; beginTurn(d, tape) } else if (d.coins >= d.plan.payment) pay(d, false, tape)
  else {
    let delayed = false
    const missing = d.plan.payment - d.coins, notice = tape && new Tape()
    happen(d, notice, (c) => { c.emit('short'); delayed = c.delayed })
    tape?.push({ type: 'short', missing, delayed })
    for (const { t: _, ...e } of notice?.events ?? []) tape?.push(e)
    tape?.wait(pause)
    // Лишний оборот идёт тем же ходом часа: луна снова показывает, что он последний.
    if (delayed) beginTurn(d, tape); else lose(d, tape)
  }
  return length
}

/** Мастер поднимает уровень здания: и в награду, и за витки. */
function raise(d: Draft, at: Cell | undefined, tape: Tape | null): Refusal | number | null {
  const b = inside(d, at) ? d.rings[at.ring]![at.sector] : null
  if (!b) return 'cellEmpty'
  return buildingDef(b.id).token ? 'badTarget' : put(d, b.id, at, null, tape)
}

/** Ответ на награду или развилку. Забег дальше не двигает: примерке нужен город сразу после выбора. */
function choose(d: Draft, c: Extract<Command, { type: 'choose' }>, tape: Tape | null): Refusal | number | null {
  const now = d.choices[0]
  if (d.phase !== 'choice' || !now) return 'notNow'
  if (now.type === 'fork') {
    const plan = now.options[c.option]
    if (!plan) return 'badTarget'
    d.road[d.hour] = plan
  } else if (c.option !== -1) {
    let done: Refusal | number | null = null
    if (now.type === 'master') done = raise(d, c.at, tape)
    else {
      const id = now.options[c.option]
      if (!id) return 'badTarget'
      if (now.type === 'gear') { if (full(d)) return 'shaftFull'; addGear(d, id, tape) }
      else if (now.type === 'blueprint') done = put(d, id, c.at, null, tape)
      else {
        if (c.sector === undefined || !(c.sector in d.signs)) return 'badTarget'
        d.signs[c.sector] = id
        tape?.push({ type: 'signPlaced', sector: c.sector, sign: id })
      }
    }
    if (typeof done === 'string') return done
    d.choices.shift()
    return done
  }
  d.choices.shift()
  return null
}

// ── вход ──

/** Выполнить команду над черновиком. Возвращает отказ, uid затронутого здания или null. trial: примерка, забег дальше не идёт. */
export function perform(d: Draft, c: Command, tape: Tape | null, trial = false): Refusal | number | null {
  if (d.phase === 'won' || d.phase === 'lost') return 'notNow'
  if (c.type === 'surrender') { lose(d, tape); return null }
  if (c.type === 'choose') {
    const done = choose(d, c, tape)
    if (typeof done !== 'string' && !trial) proceed(d, tape)
    return done
  }
  if (d.phase !== 'build') return 'notNow'
  switch (c.type) {
    case 'build': {
      const offer = c.offer === 'pocket' ? d.pocket && { id: d.pocket, sector: null } : d.offers[c.offer]
      if (!offer) return 'noOffer'
      if (d.built >= rules(d).builds) return 'noBuildsLeft'
      const lit = d.setup.script?.turns[d.revolution - 1]?.cells
      if (lit && !lit.some((x) => x.ring === c.at.ring && x.sector === c.at.sector)) return 'notHere'
      const done = put(d, offer.id, c.at, offer.sector, tape)
      if (typeof done === 'string') return done
      d.built++
      if (c.offer === 'pocket') d.pocket = null; else d.offers[c.offer] = null
      return done
    }
    case 'stash': {
      const offer = d.offers[c.offer]
      if (!d.setup.open.features.includes('pocket')) return 'notNow'
      if (!offer) return 'noOffer'
      if (d.pocket) return 'pocketFull'
      d.pocket = offer.id
      d.offers[c.offer] = null
      tape?.push({ type: 'stashed', building: offer.id })
      return null
    }
    case 'spin': return spin(d, c.to, tape)
    case 'refresh': {
      const r = rules(d), price = refreshPrice(d)
      if (!has(d.setup, 'coils')) return 'notNow'
      if (d.built >= r.builds) return 'noBuildsLeft'
      if (price > d.coils) return 'noCoils'
      coils(d, -price, tape)
      d.refreshes++
      d.passed = behind(d.passed, d.offers.flatMap((o) => (o ? [o.id] : [])))
      d.offers = drawOffers(d, r)
      tape?.push({ type: 'offers', offers: [...d.offers], refreshed: true })
      return null
    }
    case 'demolish': {
      if (!inside(d, c.at)) return 'badTarget'
      if (!has(d.setup, 'coils')) return 'notNow'
      const b = d.rings[c.at.ring]![c.at.sector], price = rules(d).demolishCost
      if (!b) return 'cellEmpty'
      if (price > d.coils) return 'noCoils'
      coils(d, -price, tape)
      let next: City['haunted'] = null
      if (!buildingDef(b.id).token) {
        d.demolished = (d.demolished ?? 0) + 1
        happen(d, tape, (city) => { city.emit('demolish', city.find(b.uid)); next = city.haunted })
      }
      tape?.push({ type: 'demolished', uid: b.uid, at: c.at })
      const ghost = next as City['haunted'], building: Building | null = ghost && { uid: d.nextUid++, id: ghost.id, level: b.level, growth: 0 }
      d.rings[c.at.ring]![c.at.sector] = building
      if (building) tape?.push({ type: 'built', building, at: c.at, source: ghost!.source })
      return null
    }
    case 'hire': {
      const price = rules(d).masterCost
      if (!price) return 'notNow'
      if (price > d.coils) return 'noCoils'
      const done = raise(d, c.at, tape)
      if (typeof done === 'string') return done
      d.hired = (d.hired ?? 0) + 1
      coils(d, -price, tape)
      return done
    }
    case 'buyGear': {
      // За приезд витрины берут одну шестерню, поэтому выбор из двух что-то значит.
      const item = d.stand[c.item]
      if (!item || item.sold) return 'noOffer'
      if (d.stand.some((x) => x.sold)) return 'oneGear'
      if (full(d) && c.slot === undefined) return 'shaftFull'
      const old = c.slot === undefined ? undefined : d.shaft[c.slot]
      if (c.slot !== undefined && (!old || !full(d))) return 'badTarget'
      const price = item.price - (old ? tradeIn(old.id) : 0)
      if (price > d.coils) return 'noCoils'
      addGear(d, item.id, tape, c.slot)
      d.stand[c.item] = { ...item, sold: true }
      coils(d, -price, tape)
      tape?.push({ type: 'stand', items: [...d.stand] })
      return null
    }
    case 'restock': {
      const price = rules(d).refreshCost + (d.restocks ?? 0), left = d.stand.filter((x) => !x.sold)
      if (!left.length) return 'noOffer'
      if (left.length < d.stand.length) return 'oneGear'
      if (price > d.coils) return 'noCoils'
      coils(d, -price, tape)
      d.restocks = (d.restocks ?? 0) + 1
      d.unsold = behind(d.unsold, left.map((x) => x.id))
      d.stand = drawStand(d, rules(d))
      tape?.push({ type: 'stand', items: [...d.stand], refreshed: true })
      return null
    }
    case 'moveGear': {
      if (!d.shaft[c.from] || !d.shaft[c.to]) return 'badTarget'
      d.shaft.splice(c.to, 0, ...d.shaft.splice(c.from, 1))
      tape?.push({ type: 'gearMoved', from: c.from, to: c.to })
      return null
    }
    case 'crank': {
      const { crank } = rules(d)
      if (!crank) return 'notNow'
      if (d.coils < 1) return 'noCoils'
      d.carried = cents(d.carried + crank)
      coils(d, -1, tape)
      return null
    }
    case 'payEarly':
      // Досрочная плата меняет ходы на витки, без пружины менять не на что.
      if (!has(d.setup, 'coils')) return 'notNow'
      if (d.coins < d.plan.payment) return 'noCoins'
      pay(d, true, tape)
      return null
    case 'launch': launch(d, tape); return null
  }
}

export function apply(s: RunState, c: Command): Result {
  // Урок рассказывает о каждом здании. Дальше обычная скорость задерживается только у новостей, а быстрая нигде.
  const show = c.type !== 'launch' || s.phase !== 'build' ? undefined : !c.slow ? passing(newsOf(s).fired) : s.setup.script ? 'lesson' : newsOf(s), d = draft(s), tape = new Tape(show)
  let length = 0
  if (c.type === 'launch' && s.phase === 'build') length = launch(d, tape)
  else {
    const done = perform(d, c, tape)
    if (typeof done === 'string') return { ok: false, why: done }
  }
  return { ok: true, state: d, log: length ? tape.finish(tape.beat(length)) : tape.finish(calm, true) }
}

export function start(wish: RunSetup): { state: RunState; log: Log } {
  // Пока вторая гильдия закрыта, в забег идут одни пекари, что бы ни просил сбор забега.
  // Что приходит в первом раунде, открыто сразу, а что не помещается в башню, ждёт следующего забега.
  const later = wish.open.later?.filter((l) => l.hour <= towerDef(wish.tower).payments.length)
  const plain = opened({ ...wish, ...(has(wish, 'guilds') ? {} : { guilds: ['bakers', 'bakers'] }), open: { ...wish.open, ...(later && { later }) } }, due(wish, 1))
  const setup: RunSetup = { ...plain, edition, flow: wish.flow ?? towerDef(wish.tower).flow, goals: wish.goals ?? goalsOf(plain) }
  const { seed } = setup, tower = towerDef(setup.tower), tape = new Tape()
  const rng = { offers: makeRng(seed, 'offers'), stand: makeRng(seed, 'stand'), fork: makeRng(seed, 'fork'), signs: makeRng(seed, 'signs'), reward: makeRng(seed, 'reward'), hour: makeRng(seed, 'hour') }
  const road = drawRoad(setup, rng.hour)
  const d: Draft = {
    setup, rng, phase: 'build', choices: [], hour: 1, turn: 1, revolution: 1, coins: 0, taken: [], coils: has(setup, 'coils') ? startCoils : 0, built: 0, rotations: 0, refreshes: 0, demolished: 0,
    rings: Array.from({ length: tower.rings }, () => Array(tower.sectors).fill(null)), turned: 0, stood: 0,
    offers: [], pocket: null, stand: [], shaft: [], signs: setup.signs ? [...setup.signs] : layout(setup, rng.signs), plan: road[0]!, road,
    prices: {}, kept: {}, carried: 0, extraSlots: 0, nextUid: 1,
    stats: { earned: 0, bestRevolution: 0, bestChime: 1, bestBuilding: null, launches: 0, specialPaid: 0, hoursPaid: 0 },
  }
  d.signs.forEach((sign, sector) => { if (sign) tape.push({ type: 'signPlaced', sector, sign }) })
  // Первые здания стояли до знаков, поэтому знаки на них не откликаются. В первом забеге гильдия одна и здание тоже одно.
  const [a, b] = setup.guilds, first = [guildDef(a).starter, a === b ? null : guildDef(b).starter, 'market']
  const standing = setup.script?.start ?? tower.start.flatMap((at, i) => (first[i] ? [{ id: first[i], at }] : []))
  standing.forEach(({ id, at: { ring, sector } }) => {
    const building: Building = { uid: d.nextUid++, id, level: 1, growth: isGarden(buildingDef(id)) ? 1 : 0 }
    d.rings[ring]![sector] = building
    tape.push({ type: 'built', building, at: { ring, sector }, source: player })
  })
  if (has(setup, 'spin')) openArch(d)
  tape.wait(pause)
  tape.push({ type: 'hour', hour: 1, plan: d.plan })
  beginTurn(d, tape, true)
  const gift = setup.open.features.includes('firstGear') && has(setup, 'gears') ? firstGear(d) : null
  if (gift) d.choices.push(gift)
  proceed(d, tape)
  return { state: d, log: tape.finish(calm, true) }
}
