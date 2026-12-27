// Ищет тупики урока: города, с которыми игрок вошёл в раунд, а плату собрать уже не может никак.
//   /srv/projects/city-builder/tools/heavy node tools/school.ts [--round 4] [--part 1/8] [--pay 40,110,220,300]
// Перебирает все ходы предыдущих раундов. Город, где плату собирает лучшее число каждого хода, сразу хороший, остальные перебирает целиком.
// Без --round проверяет первые три раунда за 3 секунды. В четвёртый входят сотни тысяч городов, поэтому он делится на части по минуте:
//   for i in 1 2 3 4 5 6 7 8; do /srv/projects/city-builder/tools/heavy node tools/school.ts --round 4 --part $i/8; done
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { school } from '../src/content/index.ts'
import { draft } from '../src/core/defs.ts'
import { apply, forecast, start } from '../src/core/index.ts'
import { firstRun } from '../src/core/profile.ts'
import { perform } from '../src/core/run.ts'
import type { RunState } from '../src/core/types.ts'

/** idle: после первого хода урока об уровнях рынок и так продаёт всё, и улучшать его незачем. */
export interface Found { cities: number; greedy: number; worst: number; dead: string[]; idle: string[] }

/** --pay примеряет другую плату, не трогая guide.ts. */
function lesson(pay?: readonly number[]) {
  const run = firstRun('урок')
  return start(pay ? { ...run, script: { ...run.script!, payments: pay } } : run).state
}
const cells = lesson().rings.flatMap((r, ring) => r.map((_, sector) => ({ ring, sector })))
const key = (s: RunState) => s.coins + '|' + s.rings.map((r) => r.map((b) => (b ? `${b.id}${b.level}.${b.growth}` : '')).join()).join('/')
/** Без журнала: здесь перебираются миллионы построек. */
const builds = (s: RunState): RunState[] => s.offers.flatMap((_, offer) => cells.flatMap((at) => { const d = draft(s); return typeof perform(d, { type: 'build', offer, at }, null) === 'string' ? [] : [d] }))
/** Постройки хода от самой доходной. */
const ranked = (s: RunState) => builds(s).map((next) => ({ next, coins: forecast(next).coins })).sort((a, b) => b.coins - a.coins)
const wind = (s: RunState) => { const r = apply(s, { type: 'launch' }); if (!r.ok) throw new Error(r.why); return r.state }
const total = (s: RunState) => s.coins + forecast(s).coins
const enough = (s: RunState) => total(s) >= s.plan.payment
const unique = (list: RunState[]) => [...new Map(list.map((s) => [key(s), s])).values()]

/** Все города, с которыми из этого раунда можно выйти, собрав плату. */
function through(from: readonly RunState[]): RunState[] {
  let list = [...from]
  while (list[0] && list[0].turn < 3) list = unique(list.flatMap(builds)).map(wind)
  return unique(list.flatMap(builds).filter(enough).map(wind))
}
/** Лучшее число каждого хода: так играет тот, кто понял подсказку на экране. */
function greedy(s: RunState): number {
  for (;;) {
    const { next, coins } = ranked(s)[0]!
    if (next.turn === 3) return s.coins + coins
    s = wind(next)
  }
}
/** Больше всего монет за раунд. Останавливается, как только плата собрана. */
function most(s: RunState): number {
  let best = 0
  for (const { next, coins } of ranked(s)) {
    best = Math.max(best, next.turn === 3 ? s.coins + coins : most(wind(next)))
    if (best >= s.plan.payment) break
  }
  return best
}

/** Кто входит в раунд. Последний шаг перед ним делит между потоками и частями: share из of. */
export function check(round: number, share: number, of: number, pay?: readonly number[]): Found {
  let list = [lesson(pay)]
  for (let i = 1; i < round - 1; i++) list = through(list)
  const mine = <T>(all: T[]) => all.filter((_, i) => i % of === share)
  const cities = round < 4 ? mine(round < 2 ? list : through(list)) : unique(mine(list).flatMap((s) => through([s])))
  // Дом и улучшенный рынок никогда не мешают, поэтому дальше ход приносит не меньше первого. Запас в 20 монет оставлен, чтобы худший город посчитать точно.
  const calm = school[round - 1]!.turns.slice(1).every((t) => t.offers.some((id) => id === 'house' || id === 'market'))
  const out: Found = { cities: cities.length, greedy: 0, worst: Infinity, dead: [], idle: [] }
  const show = (s: RunState) => s.rings.map((r) => r.map((b) => (b ? b.id + (b.level > 1 ? b.level : '') : '·')).join(' ')).join('  /  ')
  for (const s of cities) {
    const first = ranked(s)[0]
    // Ход, который никуда не ставится, это тоже тупик.
    if (!first) { out.dead.push(`ставить некуда: ${show(s)}`); continue }
    if (school[round - 1]!.goal.kind === 'level') {
      const market = first.next.rings.flat().find((b) => b?.id === 'market')!, { came = 0, took = 0 } = forecast(first.next).byBuilding[market.uid]!
      if (came <= took) out.idle.push(`${took} из ${came}: ${show(s)}`)
    }
    if (calm && 3 * first.coins >= s.plan.payment + 20) continue
    const simple = greedy(s)
    if (simple < s.plan.payment) out.greedy++
    const best = simple < s.plan.payment ? most(s) : simple
    out.worst = Math.min(out.worst, best)
    if (best < s.plan.payment) out.dead.push(`${best} из ${s.plan.payment}: ${show(s)}`)
  }
  return out
}

if (!isMainThread && workerData?.round) parentPort!.postMessage(check(workerData.round, workerData.share, workerData.of, workerData.pay))
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values: v } = parseArgs({ options: { round: { type: 'string' }, part: { type: 'string', default: '1/1' }, pay: { type: 'string' } } })
  const pay = v.pay?.split(',').map(Number)
  const [part, parts] = v.part.split('/').map(Number) as [number, number], threads = 4
  let bad = false
  for (const round of v.round ? [+v.round] : [1, 2, 3]) {
    const t0 = performance.now()
    const all = await Promise.all(Array.from({ length: threads }, (_, k) => new Promise<Found>((ok, no) => {
      new Worker(fileURLToPath(import.meta.url), { workerData: { round, share: part - 1 + k * parts, of: parts * threads, pay } }).on('message', ok).on('error', no)
    })))
    const sum = (f: (x: Found) => number) => all.reduce((a, x) => a + f(x), 0), dead = all.flatMap((x) => x.dead), idle = all.flatMap((x) => x.idle)
    console.log(`раунд ${round} «${school[round - 1]!.title}»${parts > 1 ? `, часть ${v.part}` : ''}: городов ${sum((x) => x.cities)}, тупиков ${dead.length}, лучшее число не спасает в ${sum((x) => x.greedy)}, худший город приносит ${Math.min(...all.map((x) => x.worst))} из ${pay?.[round - 1] ?? school[round - 1]!.payment}, ${((performance.now() - t0) / 1000).toFixed(0)} с`)
    if (school[round - 1]!.goal.kind === 'level') console.log(`  рынок после первого хода продаёт всё, что приехало, в ${idle.length} городах`)
    for (const d of [...dead.slice(0, 5), ...idle.slice(0, 5)]) console.log('  ' + d)
    bad ||= dead.length + idle.length > 0
  }
  process.exitCode = bad ? 1 : 0
}
