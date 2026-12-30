// Забеги, начатые до 30.12.2026: в раунде три хода по одному зданию, и цели считаны на такой город.
// Новые забеги запоминают темп и цели сами (RunSetup.flow и goals). Когда старых сохранений не останется, файл можно удалить.
import { hands, single } from '../content/index.ts'
import type { RunState, TowerId } from './types.ts'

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

export function adopt(s: RunState): RunState {
  const { setup } = s
  if (setup.flow) return s
  const goals = setup.tower === 'townhall' && setup.open.later?.length ? FIRST : GOALS[setup.tower]
  return { ...s, setup: { ...setup, flow: single, goals: setup.hand === 'generous' ? goals.map((n) => n * GENEROUS) : goals } }
}
