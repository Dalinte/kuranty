// Прокачка между забегами: колёса, рубины, победы и постепенное открытие систем.
import { acquaintance, buildings, firstRubies, hourRules, openings, school, schoolStart, startOpen, steps, towers as levels, wheels } from '../content/index.ts'
import { buildingDef, comes } from './defs.ts'
import { rubies } from './run.ts'
import type { BuildingId, GearId, GuildId, HandId, HourRuleId, Opens, Profile, RunSetup, RunState, SignId, System, TowerId, WheelDef, WheelId } from './types.ts'

/** Главная пружина есть у всех с самого начала. */
const root = wheels.filter((w) => !w.parent).map((w) => w.id)

export const fresh = (): Profile => ({
  rubies: 0, wheels: root, runs: 0, wins: {}, seen: { buildings: [], gears: [], signs: [], hourRules: [] }, hints: [], systems: [],
  records: { bestRevolution: 0, bestChime: 1, fastestWin: {} },
})

/** Кого игрок знает после урока. */
const taught = [...schoolStart.map((x) => x.id), ...school.flatMap((r) => r.turns.flatMap((t) => t.offers))]
/** Место в очереди знакомства. Кого в ней нет, идут следом. */
const place = (id: BuildingId) => (acquaintance.includes(id) ? acquaintance.indexOf(id) : acquaintance.length)

export interface Unlocked { towers: TowerId[]; hands: HandId[]; guilds: GuildId[]; topStep: Partial<Record<TowerId, number>>; open: RunSetup['open'] }
/** Что открыто купленными колёсами, победами и числом забегов. */
export function unlocked(p: Profile): Unlocked {
  const opens: Opens[] = [startOpen, ...wheels.filter((w) => p.wheels.includes(w.id)).map((w) => w.opens)]
  const all = opens.flatMap((o) => o.guilds ?? []), guilds = p.systems.includes('guilds') ? all : all.slice(0, 1)
  // Следующая башня открывается сама, когда покорена прошлая.
  const towers = levels.filter((t) => !t.needsWin || p.wins[t.needsWin] !== undefined).map((t) => t.id)
  const open = [...opens.flatMap((o) => o.buildings ?? []), ...buildings.filter((b) => !b.token && b.guild && guilds.includes(b.guild)).map((b) => b.id)]
  const met = (id: BuildingId) => taught.includes(id) || p.seen.buildings.includes(id)
  const top = (t: TowerId) => { const won = p.wins[t]; return won === undefined || !p.systems.includes('steps') ? 0 : Math.min(won + 1, steps.length) }
  return {
    towers, guilds, hands: opens.flatMap((o) => o.hands ?? []), topStep: Object.fromEntries(towers.map((t) => [t, top(t)])),
    open: {
      buildings: open.filter(met), queue: open.filter((id) => !met(id) && comes(buildingDef(id), p.systems)).sort((a, b) => place(a) - place(b)),
      gears: opens.flatMap((o) => o.gears ?? []), signs: opens.flatMap((o) => o.signs ?? []), hourRules: hourRules.map((h) => h.id),
      systems: p.systems, features: opens.flatMap((o) => o.feature ?? []),
    },
  }
}

/** Уровень, который пора проходить: первая открытая башня без победы. Всё покорено: последняя. */
export function nextTower(p: Profile): TowerId {
  const { towers } = unlocked(p)
  return towers.find((t) => p.wins[t] === undefined) ?? towers.at(-1)!
}

/** О том, чего в игре ещё нет, сердце башни молчит: закрыта система колеса или кого-то из тех, за кого оно цепляется. */
const early = (p: Profile, wheel: WheelDef | undefined): boolean => !!wheel && ((!!wheel.needs && !p.systems.includes(wheel.needs)) || early(p, wheels.find((w) => w.id === wheel.parent)))

export function canBuy(p: Profile, id: WheelId): 'yes' | 'owned' | 'system' | 'rubies' | 'parent' | 'win' {
  const wheel = wheels.find((w) => w.id === id)
  if (!wheel) throw new Error(`Нет колеса «${id}»`)
  if (p.wheels.includes(id)) return 'owned'
  if (early(p, wheel)) return 'system'
  if (wheel.parent && !p.wheels.includes(wheel.parent)) return 'parent'
  if (wheel.needsWin && p.wins[wheel.needsWin] === undefined) return 'win'
  return p.rubies < wheel.cost ? 'rubies' : 'yes'
}
/** Купить нельзя: профиль возвращается как был. */
export const buyWheel = (p: Profile, id: WheelId): Profile =>
  canBuy(p, id) === 'yes' ? { ...p, rubies: p.rubies - wheels.find((w) => w.id === id)!.cost, wheels: [...p.wheels, id] } : p

/** Учебный забег: кухня, пекари, всё задано заранее. Гильдия одна, поэтому названа дважды. */
export const firstRun = (seed: string): RunSetup => {
  const turns = school.flatMap((r) => r.turns.map(({ notes: _, ...turn }) => turn))
  return {
    seed, tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'bakers'], step: 0,
    script: { start: schoolStart, payments: school.map((r) => r.payment), turns },
    open: { buildings: [...new Set(turns.flatMap((t) => t.offers))], gears: [], signs: [], hourRules: [], systems: [], features: [] },
  }
}

export function finishRun(p: Profile, run: RunState): { profile: Profile; rubies: number; opened: System[] } {
  const { tower, step } = run.setup, won = run.phase === 'won', turns = run.revolution - 1
  // Обучение проходят до конца: брошенный учебный забег в счёт не идёт, следующий снова учебный.
  const cut = !!run.setup.script && !won, runs = p.runs + (cut ? 0 : 1)
  const wins = won ? { ...p.wins, [tower]: Math.max(p.wins[tower] ?? 0, step) } : p.wins
  // Одна новинка за забег: больше за раз не запомнить.
  const next = cut ? undefined : openings.find((o) => !p.systems.includes(o.system) && (!o.needsWin || wins[o.needsWin] !== undefined)), opened = next ? [next.system] : []
  // Вместе с сердцем башни приходят рубины ровно на первое колесо.
  const gain = rubies(run) + (opened.includes('heart') ? firstRubies : 0)
  const { records: r } = p, { stats: s } = run
  return {
    rubies: gain, opened,
    profile: {
      ...p, runs, wins, rubies: p.rubies + gain, systems: [...p.systems, ...opened],
      records: {
        bestRevolution: Math.max(r.bestRevolution, s.bestRevolution), bestChime: Math.max(r.bestChime, s.bestChime),
        fastestWin: won ? { ...r.fastestWin, [tower]: Math.min(r.fastestWin[tower] ?? Infinity, turns) } : r.fastestWin,
      },
    },
  }
}

/** Отметить увиденное для справочника: город, часы, витрину, вал, знаки и особые часы. */
export function remember(p: Profile, run: RunState): Profile {
  const add = (old: readonly string[], now: readonly (string | null | undefined)[]) => {
    const fresh = [...new Set(now)].filter((id): id is string => !!id && !old.includes(id))
    return fresh.length ? [...old, ...fresh] : old
  }
  const seen = {
    buildings: add(p.seen.buildings, [...run.rings.flat().map((b) => b?.id), ...run.offers.map((o) => o?.id), run.pocket]) as BuildingId[],
    gears: add(p.seen.gears, [...run.shaft, ...run.stand].map((g) => g.id)) as GearId[],
    signs: add(p.seen.signs, run.signs) as SignId[],
    hourRules: add(p.seen.hourRules, run.plan.rules) as HourRuleId[],
  }
  return (Object.keys(seen) as (keyof typeof seen)[]).every((k) => seen[k] === p.seen[k]) ? p : { ...p, seen }
}
