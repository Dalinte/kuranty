// Прокачка между забегами: колёса, рубины, победы и постепенное открытие систем.
import { acquaintance, boons, buildings, firstRubies, hourRules, openings, retired, school, schoolStart, startOpen, towers as levels, wheels } from '../content/index.ts'
import { buildingDef, comes } from './defs.ts'
import { rubies } from './run.ts'
import type { BonusId, BuildingId, GearId, GuildId, HandId, HourRuleId, Opens, Profile, RunSetup, RunState, SignId, System, TowerId, WheelDef, WheelId } from './types.ts'

/** Главная пружина есть у всех с самого начала. */
const root = wheels.filter((w) => !w.parent).map((w) => w.id)

export const fresh = (): Profile => ({
  rubies: 0, wheels: root, runs: 0, wins: {}, seen: { buildings: [], gears: [], signs: [], hourRules: [] }, hints: [], systems: [],
  records: { bestRevolution: 0, bestChime: 1, fastestWin: {} },
})

/** Профиль прошлой версии: колёс и систем, которых больше нет, не остаётся, а рубины за колёса возвращаются. */
export function adopt(p: Profile): Profile {
  const gone = p.wheels.filter((id) => !wheels.some((w) => w.id === id)), systems = p.systems.filter((x) => openings.some((o) => o.system === x))
  return gone.length || systems.length < p.systems.length ? { ...p, systems, wheels: p.wheels.filter((id) => !gone.includes(id)), rubies: p.rubies + gone.reduce((sum, id) => sum + (retired[id] ?? 0), 0) } : p
}

/** Кого игрок знает после урока. */
const taught = [...schoolStart.map((x) => x.id), ...school.flatMap((r) => r.turns.flatMap((t) => t.offers))]
/** Место в очереди знакомства. Кого в ней нет, идут следом. */
const place = (id: BuildingId) => (acquaintance.includes(id) ? acquaintance.indexOf(id) : acquaintance.length)

/** Что ещё не открыто, по порядку. */
const ahead = (p: Profile) => openings.filter((o) => !p.systems.includes(o.system))
/** Что принесёт следующий забег: start сразу, потом по раундам, пока их номера растут. Меню и второе start ждут следующего раза. */
function agenda(p: Profile): { now: System[]; later: { system: System; hour: number }[] } {
  const now: System[] = [], later: { system: System; hour: number }[] = []
  for (const { system, when } of ahead(p)) {
    if (when === 'start' && !now.length && !later.length) now.push(system)
    else if (typeof when === 'number' && when > (later.at(-1)?.hour ?? 0)) later.push({ system, hour: when })
    else break
  }
  return { now, later }
}

/** Раунд, в котором встаёт вторая арка у того, кто знал прежнюю: первые два раунда он знакомится с одной. */
const secondGate = 3
/** Какие бонусы арки игрок знает и какие придут в этом забеге. Порядок читается так же, как у систем. */
function boonsOf(p: Profile): Pick<RunSetup['open'], 'bonuses' | 'laterBonuses' | 'secondGate'> {
  // Новичку вторую арку приносит второй бонус, а здесь знакомых бонусов уже два.
  const one = p.systems.includes('spin') && (p.gates ?? 0) < 2 && (p.bonuses?.length ?? 2) > 1 ? { secondGate } : {}
  if (!p.bonuses && p.systems.includes('spin')) return one
  const known = p.bonuses ?? [], later: { bonus: BonusId; hour: number }[] = []
  for (const { bonus, when } of boons) if (!known.includes(bonus)) { if (when <= (later.at(-1)?.hour ?? 0)) break; later.push({ bonus, hour: when }) }
  return { bonuses: known, laterBonuses: later, ...one }
}

export interface Unlocked { towers: TowerId[]; hands: HandId[]; guilds: GuildId[]; open: RunSetup['open'] }
/** Что открыто купленными колёсами, победами и числом забегов. */
export function unlocked(p: Profile): Unlocked {
  const opens: Opens[] = [startOpen, ...wheels.filter((w) => p.wheels.includes(w.id)).map((w) => w.opens)]
  const { now, later } = agenda(p), systems = [...p.systems, ...now], soon = [...systems, ...later.map((l) => l.system)]
  const all = opens.flatMap((o) => o.guilds ?? []), guilds = systems.includes('guilds') ? all : all.slice(0, 1)
  // Следующая башня открывается сама, когда покорена прошлая.
  const towers = levels.filter((t) => !t.needsWin || p.wins[t.needsWin] !== undefined).map((t) => t.id)
  const open = [...opens.flatMap((o) => o.buildings ?? []), ...buildings.filter((b) => !b.token && b.guild && guilds.includes(b.guild)).map((b) => b.id)]
  const met = (id: BuildingId) => taught.includes(id) || p.seen.buildings.includes(id)
  return {
    towers, guilds, hands: opens.flatMap((o) => o.hands ?? []),
    open: {
      buildings: open.filter(met), queue: open.filter((id) => !met(id) && comes(buildingDef(id), soon)).sort((a, b) => place(a) - place(b)),
      gears: opens.flatMap((o) => o.gears ?? []), signs: opens.flatMap((o) => o.signs ?? []), hourRules: hourRules.map((h) => h.id),
      systems, features: opens.flatMap((o) => o.feature ?? []), ...(later.length && { later }), ...boonsOf(p),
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
    seed, tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'bakers'],
    script: { start: schoolStart, payments: school.map((r) => r.payment), turns },
    open: { buildings: [...new Set(turns.flatMap((t) => t.offers))], gears: [], signs: [], hourRules: [], systems: [], features: [] },
  }
}

/** Забег мог открыть новое сам. Урок ничего не открывает: систем в нём нет. */
const learned = (p: Profile, { setup }: RunState): readonly System[] => {
  const news = setup.open.systems.filter((x) => !p.systems.includes(x))
  return news.length ? [...p.systems, ...news] : p.systems
}

export function finishRun(p: Profile, run: RunState): { profile: Profile; rubies: number; opened: System[] } {
  const { tower } = run.setup, won = run.phase === 'won', turns = run.revolution - 1
  // Обучение проходят до конца: брошенный учебный забег в счёт не идёт, следующий снова учебный.
  const cut = !!run.setup.script && !won, runs = p.runs + (cut ? 0 : 1)
  const wins = won ? { ...p.wins, [tower]: p.wins[tower] ?? 0 } : p.wins
  // Остальное забег открывает сам, раунд за раундом. Здесь только то, что лежит в меню, и только когда до него дошла очередь.
  const systems = learned(p, run), next = cut ? undefined : ahead({ ...p, wins, systems })[0], opened = next?.when === 'menu' ? [next.system] : []
  // Вместе с сердцем башни приходят рубины ровно на первое колесо.
  const gain = rubies(run) + (opened.includes('heart') ? firstRubies : 0)
  const { records: r } = p, { stats: s } = run
  return {
    rubies: gain, opened,
    profile: {
      ...p, runs, wins, rubies: p.rubies + gain, systems: [...systems, ...opened],
      records: {
        bestRevolution: Math.max(r.bestRevolution, s.bestRevolution), bestChime: Math.max(r.bestChime, s.bestChime),
        fastestWin: won ? { ...r.fastestWin, [tower]: Math.min(r.fastestWin[tower] ?? Infinity, turns) } : r.fastestWin,
      },
    },
  }
}

/** Отметить увиденное для справочника: город, часы, витрину, вал, знаки и особые раунды. И системы, которые открылись в этом забеге. */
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
  const systems = learned(p, run), arches = run.arch?.gates ?? [], hung = arches.length && (p.bonuses || !p.systems.includes('spin')) ? add(p.bonuses ?? [], arches.map((g) => g.bonus)) as BonusId[] : p.bonuses, gates = Math.max(p.gates ?? 0, arches.length)
  return systems === p.systems && hung === p.bonuses && gates === (p.gates ?? 0) && (Object.keys(seen) as (keyof typeof seen)[]).every((k) => seen[k] === p.seen[k]) ? p : { ...p, seen, systems, ...(hung && { bonuses: hung }), ...(gates && { gates }) }
}
