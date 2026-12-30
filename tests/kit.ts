// Общее для тестов и записанных журналов: города, собранные вручную.
import { buildings, gears, hourRules, openings, signs, single } from '../src/content/index.ts'
import { core } from '../src/core/index.ts'
import type { Building, Level, RunSetup, RunState, System } from '../src/core/types.ts'

export const systems: System[] = openings.map((o) => o.system)
export const everything: RunSetup['open'] = {
  buildings: buildings.filter((b) => !b.token).map((b) => b.id), gears: gears.map((g) => g.id), signs: signs.map((s) => s.id), hourRules: hourRules.map((h) => h.id), systems, features: [],
}
/** Правила города проверяем в самом простом темпе: одно здание за ход, три хода в раунде. Нужен темп самой башни: flow: undefined. */
export const setup = (more: Partial<RunSetup> = {}): RunSetup =>
  ({ seed: '1', tower: 'townhall', hand: 'hour', guilds: ['bakers', 'ringers'], open: everything, flow: single, ...more })

export type Plot = [id: string, ring: number, sector: number, level?: Level, growth?: number]
/** Город без знаков, шестерён и арок. Кольца и секторы считаются с 1, как их видит игрок. */
export function town(plots: readonly Plot[], more: Partial<RunSetup> = {}, change: Partial<RunState> = {}): RunState {
  const { state } = core.start(setup(more)), rings: (Building | null)[][] = state.rings.map((r) => r.map(() => null))
  plots.forEach(([id, ring, sector, level = 1, growth], i) => {
    const garden = buildings.find((b) => b.id === id)!.kind === 'garden'
    rings[ring - 1]![sector - 1] = { uid: i + 1, id, level, growth: growth ?? (garden ? 1 : 0) }
  })
  return { ...state, rings, nextUid: plots.length + 1, signs: state.signs.map(() => null), ...(state.arch && { arch: { ...state.arch, gates: [], past: [] } }), built: 1, ...change }
}
/** Вал из имён шестерён. */
export const shaft = (...ids: string[]) => ids.map((id, i) => ({ uid: 900 + i, id }))
export const signsAt = (sectors: number, at: Record<number, string>) => Array.from({ length: sectors }, (_, i) => at[i + 1] ?? null)
export function run(state: RunState, ...commands: Parameters<typeof core.apply>[1][]): RunState {
  for (const c of commands) {
    const r = core.apply(state, c)
    if (!r.ok) throw new Error(`${c.type}: ${r.why}`)
    state = r.state
  }
  return state
}
