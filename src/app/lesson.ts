// Учебный раунд: чему он учит и какие звенья цели уже работают.
import { advice, late, school } from '../content/index.ts'
import type { BuildingId, Forecast, Goal, RunState } from '../core/types.ts'

type Reached = Omit<Goal, 'items'> & { items: { id: BuildingId; done: boolean }[] }

/** Звенья цели по порядку: стоит ли здание там, где оно работает на замысел раунда. */
export function reached({ kind, items }: Goal, run: RunState, f: Forecast | null): Reached {
  const n = run.rings[0]!.length, city = run.rings.flatMap((r, ring) => r.flatMap((b, sector) => (b ? [{ b, ring, sector }] : [])))
  if (kind === 'level') return { kind, items: items.map((id) => ({ id, done: city.some(({ b }) => b.id === id && b.level > 1) })) }
  if (kind === 'near') {
    const beside = (a: (typeof city)[number], c: (typeof city)[number]) => (a.ring === c.ring ? [1, n - 1].includes(Math.abs(a.sector - c.sector)) : a.sector === c.sector && Math.abs(a.ring - c.ring) === 1)
    const homes = city.filter(({ b }) => items.includes(b.id)), pair = homes.some((a) => homes.some((c) => a !== c && beside(a, c)))
    return { kind, items: items.map((id, i) => ({ id, done: i ? pair : homes.length > 0 })) }
  }
  // Место в очереди: какой по счёту стрелка тронет такое здание. Звено работает, когда все прежние звенья стоят раньше него.
  const names = new Map(city.map(({ b }) => [b.uid, b.id])), path = (f?.steps ?? []).map((s) => names.get(s.uid)), place = items.map((id) => path.indexOf(id))
  return { kind, items: items.map((id, i) => ({ id, done: place[i]! >= 0 && place.slice(0, i).every((p) => p < place[i]!) })) }
}

export function lessonOf(run: RunState, f: Forecast | null) {
  const round = school[run.hour - 1]
  if (!round) return null
  const goal = reached(round.goal, run, f)
  return { title: round.title, again: goal.items.every((x) => x.done) ? late : round.again, goal }
}

/** Чего не хватило раунду обычного забега. */
export const whyLost = (run: RunState, f: Forecast) => advice(run, f)

/** Записки этого хода урока. */
export const notesOf = (run: RunState) => (run.setup.script ? school[run.hour - 1]?.turns[run.turn - 1]?.notes ?? [] : [])

