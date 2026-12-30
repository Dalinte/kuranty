import type { Cell, Forecast } from '../core/types.ts'
import type { City } from './city.ts'
import type { Fx } from './fx.ts'
import type { Labels } from './labels.ts'
import { fitOf, noon, type Layout } from './layout.ts'
import { listOf } from './tag.ts'

// Путь оборота по Tab: номера и дуги поверх обычных табличек. Ничего не считает, всё берёт из журнала прогноза.

const GOLD = '#ffcf70', PINK = '#ffd9ff'

/** Здание на пути: номер и сколько раз сработало. */
interface Stop { uid: number; at: Cell; order: number; runs: number }
/** Кто за кем. launch: здание запустило другое, иначе стрелка просто пошла дальше. */
interface Link { from: number; to: number; launch: boolean }
interface Plan { stops: Map<number, Stop>; links: Link[] }

function planOf(f: Forecast): Plan {
  const stops = new Map<number, Stop>(), path: number[] = [], launches = new Map<string, Link>()
  for (const e of f.log.events) {
    if (e.type !== 'activate') continue
    const now: Stop = stops.get(e.uid) ?? { uid: e.uid, at: e.at, order: e.order, runs: 0 }
    now.runs++; now.at = e.at
    stops.set(e.uid, now)
    // Путь это порядок, в котором зданий касается стрелка.
    if (e.by === 'hand') { if (path.at(-1) !== e.uid) path.push(e.uid) } else if (e.source && 'building' in e.source && e.source.building !== e.uid) launches.set(e.source.building + '>' + e.uid, { from: e.source.building, to: e.uid, launch: true })
  }
  return { stops, links: [...path.slice(1).map((to, i): Link => ({ from: path[i]!, to, launch: false })), ...launches.values()].filter((x) => stops.has(x.from) && stops.has(x.to)) }
}

export class Chain {
  private readonly l: Layout
  private readonly city: City
  private readonly fx: Fx
  private readonly labels: Labels
  private readonly point: Labels['point']
  private plan: Plan | null = null
  private of: Forecast | null = null

  constructor(l: Layout, city: City, fx: Fx, labels: Labels, point: Labels['point']) { this.l = l; this.city = city; this.fx = fx; this.labels = labels; this.point = point }

  /** Дуги и круги под домами: таблички ложатся поверх них. k: насколько путь уже проявился. */
  draw(f: Forecast, k: number, time: number, hover: Cell | null) {
    this.read(f)
    const { stops, links } = this.plan!, { fx } = this, { late } = this.labels, aim = this.city.at(hover)?.uid ?? -1, part = (uid: number, p: number) => this.point(uid, stops.get(uid)!.at, p)
    const mids = late ? links.map(({ from, to }) => part(from, 0.6).lerp(part(to, 0.6), 0.5)) : []
    links.forEach(({ from, to, launch }, i) => {
      // В гуще дуги гасят друг друга, порядок там читается по номерам. Длинные переходы и путь здания под мышью остаются яркими.
      const crowd = late && from !== aim && to !== aim ? mids.filter((m) => m.distanceToSquared(mids[i]!) < 1.6).length - 1 : 0, pale = 1 / (1 + crowd * 0.8)
      if (launch) { const a = part(from, 1), b = part(to, 1); fx.arc(a, b, { height: 0.5 + a.distanceTo(b) * 0.2, width: 6, head: k, color: PINK, alpha: 0.6 * k * pale, dash: 9, shift: time * 2 }) }
      else fx.link(part(from, 0.62), part(to, 0.62), { width: 8 * (0.6 + 0.4 * pale), head: k, color: GOLD, alpha: 0.8 * k * pale, tip: pale > 0.6 })
    })
    for (const s of stops.values()) if (!late || this.labels.has(s.uid)) fx.ring(this.city.point(this.city.houses.get(s.uid) ?? s.at), 0.6 * fitOf(this.l, s.at.ring), { color: GOLD, alpha: 0.6 * k, band: 0.08, fill: 0.25 })
  }

  private read(f: Forecast) { if (this.of !== f) { this.of = f; this.plan = planOf(f) } }
  /** Номера: пока зданий мало, печать стоит у левого края таблички. В большом городе номера мелкие и стоят посередине домов, ровно, как участки. bare: одни номера, пока город крутят. */
  numbers(f: Forecast, k: number, bare = false) {
    const { fx, labels } = this
    this.read(f)
    for (const s of this.plan!.stops.values()) {
      const edge = labels.late ? null : labels.edge(s.uid), at = labels.late ? this.city.point(this.city.houses.get(s.uid) ?? s.at, 0.06 + 0.42 * fitOf(this.l, s.at.ring)) : this.point(s.uid, s.at, 1)
      const x = edge ? edge.x - 9 : 0, y = edge?.y ?? (labels.late ? 0 : 12), size = labels.late ? 31 : 37, wide = s.order > 9
      fx.icon('seal', at, { x, y, size, top: true, alpha: k })
      fx.text(String(s.order), at, { x, y: y + 0.5, size: labels.late ? (wide ? 14.5 : 16) : wide ? 17 : 19, color: '#0c1238', top: true, alpha: k, plain: true })
      if (s.runs > 1 && !labels.late && !f.hidden) fx.text('×' + s.runs, at, { x, y: y - 26, size: 14, color: PINK, top: true, alpha: k })
    }
    // Что пропадёт в конце хода: серое, у корзины.
    const NOON = noon()
    if (!f.hidden && !bare) listOf(f.wasted).forEach(([id, n], i) => { const x = -70 - i * 52; fx.icon('disc', NOON, { x, y: 26, size: 46, top: true, alpha: 0.85 * k }); fx.icon(id, NOON, { x, y: 27, size: 32, color: '#8f8c98', top: true, alpha: k }); fx.icon('forbid', NOON, { x: x + 15, y: 42, size: 20, top: true, alpha: k }); fx.text(String(n), NOON, { x, y: 4, size: 16, color: '#d9b8c0', top: true, alpha: k }) })
  }
}
