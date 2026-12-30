import { base, masterFrom, masterMost, steps } from '../content/index.ts'
import { cents, gearDef, handDef, has, ruleDef, towerDef } from './defs.ts'
import type { Flow, HourRuleId, Mods, Rules, RunSetup, RunState } from './types.ts'

type Change = [key: keyof Rules, value: number]
interface Sorted { set: Change[]; add: Change[]; times: Change[] }
const cache = new WeakMap<Mods, Sorted>()
function sorted(mods: Mods): Sorted {
  let out = cache.get(mods)
  if (!out) {
    out = { set: [], add: [], times: [] }
    for (const [key, m] of Object.entries(mods) as [keyof Rules, { set?: number; add?: number; times?: number }][]) {
      if (m.set !== undefined) out.set.push([key, m.set])
      if (m.add !== undefined) out.add.push([key, m.add])
      if (m.times !== undefined) out.times.push([key, m.times])
    }
    cache.set(mods, out)
  }
  return out
}

/** Темп забега встаёт на место исходных чисел, потом все set, все add и все times. */
function sum(list: readonly (Mods | undefined)[], flow?: Flow): Rules {
  const out = { ...base }, real: Sorted[] = []
  if (flow) { out.turnsPerHour = flow.turns; out.builds = flow.builds; out.offers = flow.offers; out.coilsPerTurn = flow.coils }
  for (const mods of list) if (mods) real.push(sorted(mods))
  for (const m of real) for (const [k, v] of m.set) out[k] = v
  for (const m of real) for (const [k, v] of m.add) out[k] += v
  for (const m of real) for (const [k, v] of m.times) out[k] *= v
  return out
}

const setupMods = (setup: RunSetup) => [towerDef(setup.tower).mods, handDef(setup.hand).mods, ...steps.filter((s) => s.step <= setup.step).map((s) => s.mods)]

export function rules(s: RunState): Rules {
  const list: (Mods | undefined)[] = setupMods(s.setup)
  s.shaft.forEach((g, i) => {
    const def = gearDef(g.id)
    list.push(def.copies ? i > 0 ? gearDef(s.shaft[i - 1]!.id).mods : undefined : def.mods)
  })
  for (const id of s.plan.rules) list.push(ruleDef(id).mods)
  const out = sum(list, s.setup.flow), { features } = s.setup.open
  out.gearSlots += s.extraSlots
  if (features.includes('wideStand')) out.standSize++
  // Счётчика обновлений за час в состоянии нет, поэтому подарок действует на первом ходу часа.
  if (features.includes('freeLook') && s.turn === 1) out.freeRefreshes++
  out.masterCost = s.hour < masterFrom ? 0 : Math.min(masterMost, out.masterCost + (s.hired ?? 0))
  out.crank = s.turn < out.turnsPerHour ? 0 : cents(out.crank * s.hour)
  // Пока игрок не знает о росте, сады стоят как посажены, и поле всегда кладёт одно и то же.
  if (!has(s.setup, 'growth')) out.growth = 0
  // Без пружины витков нет ни в запасе, ни в приходе, и просить их некому.
  if (!has(s.setup, 'coils')) out.coilsPerTurn = out.coilsMax = out.idleCoils = out.earlyCoils = out.masterCost = out.crank = 0
  return out
}

/** Цели нового забега: пока системы ещё приходят внутри него, у башни они свои. */
export const goalsOf = ({ tower, open }: RunSetup) => (open.later?.length ? towerDef(tower).first : undefined) ?? towerDef(tower).payments
/** Плата часа с поправками стрелки, ступени и правил этого часа. */
export function payment(setup: RunSetup, hour: number, special: readonly HourRuleId[]): number {
  const defs = special.map(ruleDef), { payFactor } = sum([...setupMods(setup), ...defs.map((r) => r.mods)]), turns = (setup.flow ?? towerDef(setup.tower).flow).turns
  return setup.script?.payments[hour - 1] ?? Math.round(defs.reduce((n, r) => n * (r.payBy?.[turns] ?? 1), (setup.goals ?? goalsOf(setup))[hour - 1]! * payFactor))
}
