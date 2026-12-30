// Забеги, начатые на прежних изданиях правил, продолжаются с того же места и доигрываются в своём темпе. Издание записано в забеге (RunSetup.edition).
// Первое, до 30.12.2026: в раунде три хода по одному зданию, и темпа с целями забег не помнит.
// Второе, 30.12.2026: город крутился вместе с началом круга, бонусы висели по бокам двенадцати, были ступени сложности.
// Когда старых сохранений не останется, файл можно удалить.
import { edition, hands, single } from '../content/index.ts'
import { hang } from './arch.ts'
import { draft } from './defs.ts'
import { goalsOf, payment, rules } from './rules.ts'
import type { Choice, HourPlan, RunSetup, RunState, TowerId } from './types.ts'

const GOALS: Readonly<Record<TowerId, readonly number[]>> = {
  kitchen: [30, 140, 400, 1100],
  townhall: [40, 220, 550, 1250, 2500, 4700, 7800, 12000],
  station: [40, 180, 500, 1300, 2600, 5500, 9200, 14600, 21600, 31500, 41000, 48500],
  astro: [45, 130, 290, 570, 1100, 2100, 3500, 5500, 7800, 10500],
}
/** Первая ратуша: системы ещё приходили посреди забега. */
const FIRST = [20, 85, 350, 680, 1250, 2200, 3800, 6200]
/** Щедрая стрелка давала второе здание вместо одного и поднимала цель вдвое. */
const GENEROUS = 2 / (hands.find((h) => h.id === 'generous')!.mods!.payFactor!.times ?? 1)

function goalsBefore({ tower, open, hand }: RunSetup): readonly number[] {
  const goals = tower === 'townhall' && open.later?.length ? FIRST : GOALS[tower]
  return hand === 'generous' ? goals.map((n) => n * GENEROUS) : goals
}

export function adopt(s: RunState): RunState {
  const { setup } = s
  if (setup.edition === edition) return s
  // Ступени убраны: забег, начатый на ступени, идёт по обычным правилам.
  const { step: _, ...plain } = setup as RunSetup & { step?: number }, { open } = plain, known = (x: string) => x !== 'steps'
  // Город новичка с новой аркой зарабатывает иначе, но цель начатого забега не поднимаем никогда.
  const now = goalsOf(setup), goals = setup.goals ? setup.goals.map((n, i) => Math.min(n, now[i] ?? n)) : goalsBefore(setup)
  const next: RunSetup = {
    ...plain, edition, flow: setup.flow ?? single, goals,
    open: { ...open, systems: open.systems.filter(known), ...(open.later && { later: open.later.filter((l) => known(l.system)) }), secondGate: s.hour + 2 },
  }
  const lower = <T extends HourPlan | null>(plan: T, hour: number): T => plan && { ...plan, payment: Math.min(plan.payment, payment(next, hour, plan.rules)) }
  const d = draft({ ...s, setup: next, turned: 0, stood: 0, rotations: 0, plan: lower(s.plan, s.hour), road: s.road.map((plan, i) => lower(plan, i + 1)) })
  // Шестерню на полный вал прежде брали, сняв другую. Теперь вместо неё приходит мастер.
  const packed = s.shaft.length >= rules(d).gearSlots
  d.choices = s.choices.map((c): Choice => (c.type === 'fork' ? { ...c, options: [lower(c.options[0], s.hour + 1), lower(c.options[1], s.hour + 1)] } : c.type === 'gear' && packed ? { type: 'master', instead: true } : c))
  // Бонусы, взятые под прежней аркой, горят до конца раунда, а новая встаёт сразу: два вида арки разом запутали бы.
  if (s.arch) {
    d.arch = { gates: [], lit: s.arch.lit, caught: s.arch.lit.length > 0, past: [], bag: [], rng: [...s.arch.rng] }
    if (s.phase === 'build') hang(d, null)
  }
  return d
}
