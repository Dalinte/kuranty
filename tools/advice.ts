// Не врёт ли совет «куда ставить». Берём города, в которые новое здание приходит впервые, ставим его на каждый участок
// и сравниваем те, что велит совет, со всеми остальными. Совет плох, если по нему город часто беднеет или поставить некуда.
//   node tools/advice.ts 0 14 3        с какого игрока начать, сколько игроков, сколько забегов подряд у каждого
//   node tools/advice.ts 0 14 3 spin   то же в городах без арки: последним словом закрывают систему
import { buildings } from '../src/content/index.ts'
import { fitsOf } from '../src/app/where.ts'
import { strangers } from '../src/core/draw.ts'
import { core } from '../src/core/index.ts'
import type { BuildingId, RunState, System } from '../src/core/types.ts'
import { type Job, playRun } from './bots.ts'

const [from = 0, count = 14, runs = 3] = process.argv.slice(2).map(Number), defs = new Map(buildings.map((b) => [b.id, b]))
interface Row { city: number[]; best: number[]; told: number[]; any: number[]; cells: number; loss: number; good: number; nowhere: number }
const out = new Map<BuildingId, Row>(), avg = (a: readonly number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), mid = (a: readonly number[]) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0

function check(s: RunState, id: BuildingId, offer: number) {
  const fits = fitsOf(s, id)!
  const tries = s.rings.flatMap((r, ring) => r.flatMap((_, sector) => { const at = { ring, sector }, p = core.preview(s, [{ type: 'build', offer, at }]); return p.ok ? [{ fit: fits(at), diff: p.diff }] : [] }))
  if (!tries.length) return
  const top = Math.max(...tries.map((t) => t.fit)), told = tries.filter((t) => t.fit === top && top), best = Math.max(...tries.map((t) => t.diff))
  const x = out.get(id) ?? { city: [], best: [], told: [], any: [], cells: 0, loss: 0, good: 0, nowhere: 0 }
  out.set(id, x)
  x.city.push(core.forecast(s).coins); x.best.push(best); x.any.push(avg(tries.map((t) => t.diff)))
  if (!told.length) { x.nowhere++; return }
  x.told.push(avg(told.map((t) => t.diff))); x.cells += told.length; x.loss += told.filter((t) => t.diff < 0).length; x.good += told.filter((t) => t.diff >= best * 0.6).length
}
for (let i = from; i < from + count; i++) {
  const keep: RunState[] = [], seen = new Set<string>()
  playRun({ tower: 'kitchen', bot: 'pupil', hand: 'hour', pair: ['bakers', 'ringers'], seed: `advice-${i}`, immortal: false, love: [], once: '', gift: false, without: process.argv.slice(5) as System[], journey: runs, refresh: true, keep } satisfies Job)
  for (const s of keep) {
    const id = strangers(s.setup).coming[s.hour - 1], offer = s.offers.findIndex((o) => o?.id === id), mark = `${s.setup.seed} ${s.hour}`
    if (s.phase !== 'build' || s.setup.script || s.turn !== 1 || s.built || s.refreshes || !id || offer < 0 || seen.has(mark)) continue
    seen.add(mark)
    check(s, id, offer)
  }
}
const share = (n: number, of: number) => `${Math.round((n / Math.max(1, of)) * 100)}%`.padStart(4)
for (const [id, x] of [...out].sort((a, b) => b[1].city.length - a[1].city.length))
  console.log(`${defs.get(id)!.name.padEnd(16)} городов ${String(x.city.length).padStart(3)}, доход ${String(mid(x.city)).padStart(5)} | прибавка: лучшая ${String(mid(x.best)).padStart(4)}, по совету ${String(Math.round(avg(x.told))).padStart(4)}, где попало ${String(Math.round(avg(x.any))).padStart(4)} | по совету в минус ${share(x.loss, x.cells)}, близко к лучшей ${share(x.good, x.cells)}, некуда ${share(x.nowhere, x.city.length)} | ${defs.get(id)!.where!.text}`)
