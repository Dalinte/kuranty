// Заглушка игры для работы над сценой и интерфейсом без ядра: ?demo=early или ?demo=late.
// Состояние настоящее по форме, числа выдуманы. В выпуск не попадает: main.ts грузит её только по запросу.
import { base } from '../content/rules.ts'
import type { Building, Cell, Choice, Forecast, Preview, Profile, RunState } from '../core/types.ts'
import type { Change, Game, View } from './contract.ts'

type Put = [id: string, ring: number, sector: number, level?: 1 | 2 | 3, growth?: number]

function city(rings: number, sectors: number, list: Put[]): (Building | null)[][] {
  const out: (Building | null)[][] = Array.from({ length: rings }, () => Array<Building | null>(sectors).fill(null))
  list.forEach(([id, ring, sector, level = 1, growth = 0], i) => { out[ring - 1]![sector - 1] = { uid: i + 1, id, level, growth } })
  return out
}
const stats = { earned: 0, bestRevolution: 0, bestChime: 1, bestBuilding: null, launches: 0, specialPaid: 0, hoursPaid: 0 }
const rng = { offers: [1, 2, 3, 4], stand: [1, 2, 3, 4], fork: [1, 2, 3, 4], signs: [1, 2, 3, 4], reward: [1, 2, 3, 4], hour: [1, 2, 3, 4] } as RunState['rng']
const open = { buildings: [], gears: [], signs: [], hourRules: [], systems: ['heart', 'silver', 'gears', 'forks', 'signs', 'special', 'steps'], features: ['pocket'] } as const

const early: RunState = {
  setup: { seed: 'demo', tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'], step: 0, open }, rng, phase: 'build', choices: [],
  hour: 1, turn: 2, revolution: 2, coins: 9, taken: [9], coils: 5, built: 0, rotations: 0, refreshes: 0, demolished: 0,
  rings: city(2, 8, [['field', 1, 2, 1, 2], ['mill', 1, 3], ['market', 1, 6]]),
  offers: [{ id: 'bakery', sector: null }, { id: 'house', sector: null }, { id: 'carillon', sector: 3 }], pocket: null,
  stand: [{ id: 'scales', price: 4 }, { id: 'clapper', price: 6 }, { id: 'butterfly', price: 4 }], shaft: [], signs: Array(8).fill(null),
  plan: { payment: 15, rules: [], reward: 'gear' }, road: [{ payment: 15, rules: [], reward: 'gear' }, null, null, { payment: 170, rules: ['fog'], reward: null }],
  prices: {}, kept: {}, carried: 0, extraSlots: 0, nextUid: 9, stats,
}
const late: RunState = {
  ...early, setup: { ...early.setup, tower: 'townhall', guilds: ['bakers', 'gardeners'] }, hour: 6, turn: 2, revolution: 17, coins: 1240, taken: [1240], coils: 8,
  rings: city(3, 12, [
    ['oak', 1, 1, 2, 14], ['greenhouse', 1, 2], ['mill', 1, 4, 3], ['watchtower', 1, 5], ['canteen', 1, 7, 2], ['tavern', 1, 9], ['market', 1, 11, 2],
    ['chapel', 2, 1, 3], ['field', 2, 2, 3, 16], ['barn', 2, 3, 2], ['bakery', 2, 5, 2], ['confectionery', 2, 7], ['booth', 2, 8], ['bakeshop', 2, 10, 2], ['fountain', 2, 12],
    ['alarm', 3, 1], ['apiary', 3, 2, 2], ['bed', 3, 3, 2, 12], ['theatre', 3, 6], ['weighhouse', 3, 8, 3], ['pendulum', 3, 9], ['house', 3, 11],
  ]),
  offers: [{ id: 'jingles', sector: null }, { id: 'warehouse', sector: 6 }, { id: 'oven', sector: 4 }], pocket: 'watchtower',
  stand: [{ id: 'crown', price: 9 }, { id: 'oil', price: 4, sold: true }, { id: 'ratchet', price: 6 }],
  shaft: [{ uid: 100, id: 'scales' }, { uid: 101, id: 'twin' }, { uid: 102, id: 'rooster' }, { uid: 103, id: 'moneybox' }],
  signs: ['double', null, null, 'golden', null, null, 'desert', null, null, 'booming', null, null],
  plan: { payment: 2700, rules: ['hush'], reward: 'master' },
  road: [{ payment: 20, rules: [], reward: 'gear' }, { payment: 70, rules: ['leaky'], reward: 'tooth' }, { payment: 200, rules: [], reward: 'sign' }, { payment: 500, rules: ['gust'], reward: 'goldGear' }, { payment: 1200, rules: [], reward: 'blueprint' }, { payment: 2700, rules: ['hush'], reward: 'master' }, null, { payment: 9000, rules: ['lagging'], reward: null }],
}
const profile: Profile = {
  rubies: 23, wheels: ['mainspring', 'townhall', 'gardeners', 'copperbox', 'fairground'], runs: 6, wins: { kitchen: 1 },
  seen: { buildings: ['field', 'mill', 'bakery', 'market', 'house', 'chapel', 'oak', 'bed'], gears: ['scales', 'twin'], signs: ['double'], hourRules: ['fog'] },
  hints: [], systems: ['heart', 'silver', 'gears', 'forks', 'signs', 'special', 'steps'], records: { bestRevolution: 1840, bestChime: 7.5, fastestWin: {} },
}
export const demoChoices: Record<string, Choice> = {
  gear: { type: 'gear', options: ['ladle', 'cam', 'can'] },
  blueprint: { type: 'blueprint', options: ['theatre', 'canteen', 'oven'] },
  sign: { type: 'sign', options: ['golden', 'lucky', 'mirrored'] },
  master: { type: 'master' },
  fork: { type: 'fork', options: [{ payment: 5300, rules: [], reward: 'spring' }, { payment: 3975, rules: ['lagging'], reward: 'goldGear' }] },
}

export function demoGame(kind: string, choice: string | null): Game {
  const run = kind === 'early' ? early : late
  const forecast: Forecast = { hidden: false, coins: kind === 'early' ? 9 : 1384, chime: kind === 'early' ? 1 : 5.5, steps: [], byBuilding: {}, wasted: { grain: 2 }, log: { events: [], duration: 0, beat: 0 } }
  let n = 0
  run.rings[0]!.forEach((_, s) => run.rings.forEach((ring) => { const b = ring[s]; if (b) { n++; (forecast.steps as { uid: number; by: 'hand'; coins: number; chime: number }[]).push({ uid: b.uid, by: 'hand', coins: (n * 7) % 40, chime: 0 }) } }))
  const view: View = {
    run, rules: { ...base, gearSlots: kind === 'early' ? 3 : 5 }, forecast, tool: null, hover: null, eyed: null, hoverRing: null, allowed: [], preview: null,
    playing: false, chain: false, canUndo: true, canPayEarly: kind !== 'early', choice: choice ? demoChoices[choice] ?? null : null, lesson: null, failed: null, fresh: new Set(), next: 'townhall', profile,
  }
  const listeners = new Set<(v: View, c: Change) => void>()
  const tell = (c: Change) => { for (const l of listeners) l(view, c) }
  const free = (sector: number | null) => run.rings.flatMap((r, ring) => r.flatMap((b, s) => (!b && (sector === null || s === sector) ? [{ ring, sector: s }] : [])))
  const near = (c: Cell) => run.rings.flatMap((r, ring) => r.filter((b, s) => b && ((ring === c.ring && (Math.abs(s - c.sector) === 1 || Math.abs(s - c.sector) === r.length - 1)) || (s === c.sector && Math.abs(ring - c.ring) === 1))).map((b) => b!.uid))
  const todo = (name: string) => (...a: unknown[]) => { console.log('demo:', name, ...a) }
  return {
    view, saved: run,
    on(l) { listeners.add(l); l(view, 'run'); return () => listeners.delete(l) },
    pick(offer) {
      const o = offer === 'pocket' ? { id: run.pocket!, sector: null } : run.offers[offer]
      if (!o || (view.tool?.type === 'build' && view.tool.offer === offer)) { this.drop(); return }
      view.tool = { type: 'build', offer, id: o.id, sector: o.sector }; view.allowed = free(o.sector); tell('tool')
    },
    demolishMode() { view.tool = view.tool?.type === 'demolish' ? null : { type: 'demolish' }; tell('tool') },
    crank() {},
    hireMode() { view.tool = view.tool?.type === 'master' ? null : { type: 'master' }; tell('tool') },
    drop() { const had = !!view.tool; view.tool = null; view.allowed = []; view.preview = null; tell('tool'); return had },
    hoverCell(cell) {
      view.hover = cell; view.hoverRing = cell?.ring ?? null
      const ok = cell && view.tool?.type === 'build' && view.allowed.some((c) => c.ring === cell.ring && c.sector === cell.sector)
      view.preview = ok ? ({ ok: true, forecast: { ...forecast, coins: forecast.coins + 24 }, diff: 24, coils: 0, uid: null, launches: near(cell).slice(0, 1), gains: Object.fromEntries(near(cell).map((u) => [u, 6])) } satisfies Preview) : null
      tell('hover')
    },
    eye(id) { view.eyed = id; tell('hover') },
    hoverRing(ring) { view.hoverRing = ring; tell('hover') },
    clickCell: todo('щелчок'),
    dragRing(ring, steps) { view.tool = { type: 'ring', ring, steps }; view.preview = { ok: true, forecast: { ...forecast, coins: forecast.coins + steps * 11 }, diff: steps * 11, coils: Math.abs(steps), uid: null, launches: [], gains: {} }; tell('tool') },
    releaseRing() { this.drop() },
    rotate: todo('поворот'), refresh: todo('обновить'), stash: todo('карман'), buyGear: todo('купить'), dropGear: todo('снять'), moveGear: todo('переставить'),
    undo: todo('отмена'), launch: todo('ключ'), payEarly: todo('досрочно'), still() {}, choose: todo('выбор'),
    showChain(on) { view.chain = on; tell('chain') },
    signLayouts: () => null, newRun: todo('новый забег'), resume: todo('продолжить'), retry: todo('ещё раз'), restart: todo('сначала'), surrender: todo('сдаться'), leave: todo('в меню'),
    buyWheel(id) { console.log('demo: колесо', id); return true },
  }
}
