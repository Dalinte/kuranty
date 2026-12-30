// Содержимое по именам и общие мелочи ядра.
import type { BuildingDef, ByLevel, Cell, Goods, GoodId, RunSetup, RunState, System } from './types.ts'
import * as all from '../content/index.ts'

const table = <T extends { id: string }>(list: readonly T[], what: string) => {
  const map = new Map<string, T>(list.map((x) => [x.id, x]))
  return (id: string): T => {
    const def = map.get(id)
    if (!def) throw new Error(`Нет ${what} «${id}»`)
    return def
  }
}
export const buildingDef = table(all.buildings, 'здания')
export const gearDef = table(all.gears, 'шестерни')
export const signDef = table(all.signs, 'знака')
export const bonusDef = table(all.bonuses, 'бонуса')
export const handDef = table(all.hands, 'стрелки')
export const ruleDef = table(all.hourRules, 'особого часа')
export const towerDef = table(all.towers, 'башни')
export const guildDef = table(all.guilds, 'гильдии')

/** Внутри расчёта товар это номер строки в goods.ts. */
export const goodIds = all.goods.map((g) => g.id)
export const goodIndex = Object.fromEntries(goodIds.map((id, i) => [id, i])) as Record<GoodId, number>
export const goodNext = all.goods.map((g) => (g.next ? goodIndex[g.next] : -1))

const groups = new Map<Goods, readonly boolean[]>()
/** Какие товары входят в группу: по флагу на каждый номер. */
export function goodSet(goods: Goods = 'any'): readonly boolean[] {
  let set = groups.get(goods)
  if (!set) {
    set = all.goods.map((g) => goods === 'any' || (goods === 'raw' ? !!g.raw : typeof goods === 'string' ? g.id === goods : goods.includes(g.id)))
    groups.set(goods, set)
  }
  return set
}

export const at = (v: ByLevel, level: number): number => (typeof v === 'number' ? v : v[level - 1]!)
/** Две цифры после запятой: точность звона. */
export const cents = (n: number) => Math.round(n * 100) / 100
/** Доход и здания поднимают запас не выше предела, но то, что уже сверх него, не сгорает. */
export const wound = (coils: number, gain: number, max: number) => Math.max(coils, Math.min(max, coils + gain))

/** Состояние, которое команда меняет по месту. Здания внутри не трогаем, только заменяем новыми. */
type Open<T> = [T] extends [readonly (readonly (infer V)[])[]] ? V[][] : [T] extends [readonly (infer U)[]] ? U[] : T
export type Draft = { -readonly [K in keyof RunState]: Open<RunState[K]> }

export function draft(s: RunState): Draft {
  const { offers, stand, fork, signs, reward, hour } = s.rng
  return {
    ...s,
    rng: { offers: [...offers], stand: [...stand], fork: [...fork], signs: [...signs], reward: [...reward], hour: [...hour] },
    choices: [...s.choices], taken: [...s.taken], rings: s.rings.map((r) => [...r]), offers: [...s.offers], stand: [...s.stand], shaft: [...s.shaft],
    signs: [...s.signs], road: [...s.road], prices: { ...s.prices }, kept: { ...s.kept }, stats: { ...s.stats },
  }
}

/** Какой это ход забега. Номер оборота для этого не годится: раунд, законченный рычагом, его не меняет. */
export const turnOf = ({ hour, turn }: { hour: number; turn: number }) => hour * 10 + turn
/** Закрытая система молчит: ни витков, ни подарков, ни поворотов. */
export const has = (setup: RunSetup, system: System) => setup.open.systems.includes(system)
/** Что открыто в раунде hour. Нужно тем, кто смотрит на забег целиком: очереди новых зданий и витрине. */
export const systemsAt = ({ open }: RunSetup, hour: number): System[] => {
  const later = open.later ?? []
  return [...open.systems.filter((x) => !later.some((l) => l.system === x)), ...later.filter((l) => l.hour <= hour).map((l) => l.system)]
}

/** Чьё время пришло: серебро и золото ждут своей системы, а здание, которое даёт витки, ждёт пружину. */
export const comes = (def: BuildingDef, systems: readonly System[]) =>
  (def.rarity === 'copper' || systems.includes('silver')) && (systems.includes('coils') || !def.effects.some((e) => !e.master && e.do.type === 'coils'))

export const inside = (s: RunState | Draft, c: Cell | undefined): c is Cell => !!c && c.ring in s.rings && c.sector in s.rings[0]!
export const isGarden = (def: BuildingDef) => def.kind === 'garden'
