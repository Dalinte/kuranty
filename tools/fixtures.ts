// Записанные обороты для сцены, интерфейса и звука: node tools/fixtures.ts
import { mkdirSync, writeFileSync } from 'node:fs'
import { towers } from '../src/content/index.ts'
import { core } from '../src/core/index.ts'
import type { RunState } from '../src/core/types.ts'
import { shaft, signsAt, town } from '../tests/kit.ts'

/** Кухня, третий ход: поле, мельница, часовня и рынок. После оборота башня забирает первую плату. */
const early = town([['field', 1, 2], ['belfry', 2, 3], ['mill', 1, 4], ['chapel', 1, 5], ['market', 1, 6]], { tower: 'kitchen' }, { turn: 3, revolution: 3, coins: 24, coils: 5 })

/** Ратуша, шестой час: четыре гильдии вместе, чтобы в журнале встретились все виды событий оборота. Два сектора держат бонус арки. */
const late = town([
  ['cloister', 1, 1, 2], ['field', 2, 1, 3, 9], ['turntable', 3, 1],
  ['field', 1, 2, 2, 6], ['barn', 2, 2, 2], ['appletree', 3, 2, 2, 7],
  ['mill', 1, 3, 3], ['apprentice', 2, 3], ['watertower', 3, 3, 2],
  ['bakery', 1, 4, 2], ['lever', 2, 4], ['oak', 3, 4, 2, 10],
  ['carillon', 1, 6, 2], ['belfry', 2, 6, 3], ['choir', 3, 6, 2],
  ['escapement', 1, 7], ['alarm', 1, 8, 2], ['tavern', 2, 8, 2],
  ['bakeshop', 1, 10, 2], ['weighhouse', 2, 10], ['market', 3, 11, 3], ['ivy', 3, 9, 1, 5],
], { guilds: ['bakers', 'ringers'] }, {
  hour: 6, turn: 2, revolution: 16, coins: 840, coils: 6, rotations: 1, shaft: shaft('scales', 'rattle', 'plane', 'gong'),
  signs: signsAt(12, { 1: 'booming', 4: 'lavish', 8: 'double', 11: 'golden' }), kept: { grain: 2 },
})
const { payments } = towers.find((t) => t.id === 'townhall')!
const road = late.road.map((p, i) => (i < 6 ? p ?? { payment: payments[i]!, rules: [], reward: 'gear' as const } : p))
const states: Record<string, RunState> = { early, late: { ...late, arch: { ...late.arch!, left: 'coins', right: null, under: 10, used: [2, 10], lit: [{ sector: 2, bonus: 'again' }, { sector: 10, bonus: 'coins' }] }, road, plan: road[5]!, stats: { ...late.stats, hoursPaid: 5, earned: 3120, bestRevolution: 610, bestChime: 4.7, launches: 96 } } }

mkdirSync('tests/fixtures', { recursive: true })
for (const [name, before] of Object.entries(states)) {
  const r = core.apply(before, { type: 'launch' })
  if (!r.ok) throw new Error(r.why)
  const forecast = core.forecast(before)
  writeFileSync(`tests/fixtures/${name}.json`, JSON.stringify({ before, log: r.log, after: r.state, forecast }))
  const types = new Map<string, number>()
  for (const e of r.log.events) types.set(e.type, (types.get(e.type) ?? 0) + 1)
  console.log(`${name}: ${forecast.coins} монет, звон ×${forecast.chime}, срабатываний ${forecast.steps.length}, ${r.log.duration.toFixed(1)} с, доля ${r.log.beat.toFixed(3)}\n  ${[...types].map(([t, n]) => `${t} ${n}`).join(', ')}`)
}
