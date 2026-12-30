import type { BuildingId, Forecast, GameEvent, GoodId, RunState } from '../core/types.ts'
import { buildings } from './buildings.ts'
import { goods } from './goods.ts'

// Совет на экране поражения: одна причина, по которой не хватило монет, и что с ней делать.

/** Кто кладёт товар: «раньше поля». */
export const beforeWhom: Readonly<Record<BuildingId, string>> = {
  field: 'поля', barn: 'амбара', mill: 'мельницы', bakery: 'пекарни', confectionery: 'кондитерской', oven: 'большой печи', pier: 'причала', booth: 'балагана',
  appletree: 'яблони', apiary: 'пасеки', atelier: 'мастерской', bedroom: 'спальни', poacher: 'браконьера', fence: 'перекупщика',
  herbalist: 'травника', still: 'перегонного куба', crucible: 'тигля', philosopher: 'философского камня', laboratory: 'лаборатории',
}
/** Цеха, которым нужен чужой товар: «осталась без зерна». */
export const leftWithout: Readonly<Record<BuildingId, string>> = {
  mill: 'осталась', bakery: 'осталась', confectionery: 'осталась', oven: 'осталась', still: 'остался', crucible: 'остался', philosopher: 'остался', fence: 'остался',
}
export const ofGood: Readonly<Record<GoodId, string>> = {
  grain: 'зерна', flour: 'муки', bread: 'хлеба', pie: 'пирогов', fish: 'рыбы', apple: 'яблок', honey: 'мёда', watch: 'брегетов', dream: 'снов', herb: 'травы', elixir: 'эликсиров', gold: 'золота',
}
const def = (id: BuildingId) => buildings.find((b) => b.id === id)!

/** Товары, которые нужны цеху в работу. */
function food(id: BuildingId): readonly GoodId[] {
  const need = def(id).effects.flatMap((e) => (e.when !== 'activate' || e.from || e.master ? [] : e.pay ? [e.pay.goods] : e.do.type === 'convert' ? [e.do.goods] : []))
  return goods.filter((g) => need.some((n) => n === 'any' || (n === 'raw' ? g.raw : typeof n === 'string' ? n === g.id : n.includes(g.id)))).map((g) => g.id)
}

const named = (run: RunState) => run.rings.flat().flatMap((b) => (b ? [[b.uid, b.id] as const] : []))
/** Номер здания, которое вызвало событие. */
const by = (e: GameEvent) => ('source' in e && e.source && 'building' in e.source ? e.source.building : undefined)

/** Цех ничего не пустил в дело, а его товар впервые кладут позже по ходу стрелки. */
function torn(run: RunState, { log: { events } }: Forecast): string | null {
  const names = new Map(named(run))
  for (const [uid, id] of names) {
    if (!leftWithout[id] || events.some((e) => (e.type === 'convert' || e.type === 'take') && by(e) === uid)) continue
    const need = food(id), brought = (e: GameEvent | undefined) => need.find((g) => (e?.type === 'put' ? e.good === g : e?.type === 'convert' && e.into[g]))
    const worked = events.findLastIndex((e) => e.type === 'activate' && e.uid === uid), at = events.findIndex(brought)
    const good = brought(events[at]), who = good && beforeWhom[names.get(by(events[at]!)!) ?? '']
    if (worked >= 0 && at > worked && who) return `${def(id).name} стоит раньше ${who} и ${leftWithout[id]} без ${ofGood[good]}. Ставь цех дальше по кругу.`
  }
  return null
}

/** Колокол звонит, когда все лавки уже продали, и после него город почти ничего не приносит. */
function late(run: RunState, { log: { events }, coins }: Forecast): string | null {
  const sold = events.findLastIndex((e) => e.type === 'sell')
  for (const [uid, id] of sold < 0 ? [] : named(run)) {
    const rang = def(id).kind === 'bell' ? events.findIndex((e) => e.type === 'activate' && e.uid === uid) : -1
    const after = events.slice(rang).reduce((sum, e) => sum + (e.type === 'coins' ? e.amount : 0), 0)
    if (rang > sold && after <= coins * 0.25) return `${def(id).name} ${id === 'jingles' ? 'звонят' : 'звонит'} позже всех лавок, и звон им не достался. Ставь колокол раньше лавок.`
  }
  return null
}

/** Сколько стоит товар, который остался непроданным. */
const lost = (f: Forecast) => goods.reduce((sum, g) => sum + (f.wasted[g.id] ?? 0) * g.price, 0) * f.chime

/** f: прогноз последнего города. Сначала причина, у которой есть имя, потом от самой дорогой к общей. */
export function advice(run: RunState, f: Forecast): string {
  const city = run.rings.flat().filter((b) => b !== null), placed = city.reduce((sum, b) => sum + b.level, 0) + run.demolished
  const chain = torn(run, f), bell = late(run, f)
  if (chain) return chain
  // Цели считаны на того, кто крутит город: без бонусов арки их почти не собрать.
  if (run.arch && !run.arch.caught && !run.plan.rules.includes('ice')) return 'За весь раунд под аркой не побывало ни одно здание. Потяни город и подвези здания под арку: бонус горит до конца раунда.'
  if (lost(f) > Math.max(4, f.coins * 0.25)) return 'Товар остался непроданным. Поставь рынок или лавку дальше по кругу, чем тех, кто кладёт товар в корзину.'
  if (bell) return bell
  const { builds } = run.setup.flow ?? { builds: 1 }
  if (placed < run.revolution * builds * 0.8) return `Город вырос слишком медленно. Ставь ${builds > 1 ? 'все здания' : 'здание'} каждый ход: пропущенную стройку потом не догнать.`
  if (run.hour > 1 && f.chime < 1.6) return 'Звона почти не было. Поставь часовню или колокол раньше лавок: звон умножает все монеты, которые придут после него.'
  if (run.hour > 1 && !city.some((b) => b.level > 1)) return 'Ни одно здание не улучшено. Поставь такое же поверх старого, и оно станет сильнее.'
  // Называем только то, что игрок уже открыл.
  const { systems } = run.setup.open, ways = systems.includes('gears') ? 'шестерни и другие здания' : 'другие здания'
  if (run.coils >= 6) return `Витки остались в запасе. Трать их на ${ways}.`
  return 'Сравнивай участки перед стройкой: порядок зданий решает больше, чем их число.'
}
