import * as THREE from 'three'
import type { Cell, Forecast, GoodId } from '../core/types.ts'
import { kindOf, type City } from './city.ts'
import type { Fx } from './fx.ts'
import { cover, fitOf, RAIL, type Box, type Layout } from './layout.ts'
import { num } from '../ui/dom.ts'

// Путь оборота по Tab: кто за кем срабатывает и что приносит. Ничего не считает, всё берёт из журнала прогноза.
// Пока зданий мало, подписано каждое. В большом городе номера мелкие, вклад виден у самых полезных и у здания под мышью.

/** Больше стольких зданий сразу не прочитать. */
const CROWD = 12, BEST = 10
const GOLD = '#ffcf70', PINK = '#ffd9ff'
const NOON = new THREE.Vector3(0, 0.2, -RAIL)

/** Что здание делает за оборот: номер, сколько раз сработало и что из этого вышло. */
interface Stop { uid: number; at: Cell; order: number; runs: number; good: GoodId | null; amount: number; coins: number; chime: number }
/** Кто за кем. launch: здание запустило другое, иначе стрелка просто пошла дальше. */
interface Link { from: number; to: number; launch: boolean }
interface Plan { stops: Map<number, Stop>; links: Link[]; /** Самые полезные по порядку. */ best: number[] }

function planOf(f: Forecast): Plan {
  const stops = new Map<number, Stop>(), path: number[] = [], launches = new Map<string, Link>()
  for (const e of f.log.events) {
    if (e.type === 'activate') {
      const now: Stop = stops.get(e.uid) ?? { uid: e.uid, at: e.at, order: e.order, runs: 0, good: null, amount: 0, coins: f.byBuilding[e.uid]?.coins ?? 0, chime: f.byBuilding[e.uid]?.chime ?? 0 }
      now.runs++; now.at = e.at
      stops.set(e.uid, now)
      // Путь это порядок, в котором зданий касается стрелка.
      if (e.by === 'hand') { if (path.at(-1) !== e.uid) path.push(e.uid) } else if (e.source && 'building' in e.source && e.source.building !== e.uid) launches.set(e.source.building + '>' + e.uid, { from: e.source.building, to: e.uid, launch: true })
    } else if ((e.type === 'put' || e.type === 'convert') && 'building' in e.source) {
      const s = stops.get(e.source.building)
      if (!s) continue
      const [good, amount] = e.type === 'put' ? [e.good, e.amount] : (Object.entries(e.into) as [GoodId, number][]).reduce((a, b) => (b[1] > a[1] ? b : a))
      if (s.good !== good) { s.good = good; s.amount = 0 }
      s.amount += amount
    }
  }
  const links = [...path.slice(1).map((to, i): Link => ({ from: path[i]!, to, launch: false })), ...launches.values()].filter((x) => stops.has(x.from) && stops.has(x.to))
  return { stops, links, best: bestOf(f, stops) }
}
/** Кого подписать в большом городе. Одинаковых подписываем всех или никого: иначе непонятно, чем сосед хуже. */
function bestOf(f: Forecast, stops: Plan['stops']): Plan['best'] {
  const best: number[] = [], groups = new Map<number, number[]>()
  for (const s of stops.values()) { const share = Math.round((s.coins / Math.max(1, f.coins) + s.chime / Math.max(1, f.chime)) * 1000) / 1000; groups.set(share, [...(groups.get(share) ?? []), s.uid]) }
  for (const [share, uids] of [...groups].sort((a, b) => b[0] - a[0])) if (share >= 0.02 && best.length + uids.length <= BEST) best.push(...uids)
  return best
}

export class Chain {
  private readonly l: Layout
  private readonly city: City
  private readonly fx: Fx
  /** Точка здания, даже если оно ещё только в руке. */
  private readonly point: (uid: number, at: Cell, part?: number) => THREE.Vector3
  private plan: Plan | null = null
  private of: Forecast | null = null
  /** Где стоят подписи: сдвиг от номера. Считается один раз, иначе подписи прыгали бы вслед за камерой. */
  private seats = new Map<number, { x: number; y: number }>()

  constructor(l: Layout, city: City, fx: Fx, point: Chain['point']) { this.l = l; this.city = city; this.fx = fx; this.point = point }

  /** Много зданий: подписан не каждый. */
  get late() { return (this.plan?.stops.size ?? 0) > CROWD }

  /** k: насколько путь уже проявился. */
  draw(f: Forecast, k: number, time: number, hover: Cell | null) {
    if (this.of !== f) { this.of = f; this.plan = planOf(f); this.seats.clear() }
    const { stops, links, best } = this.plan!, { fx, late } = this, aim = this.city.at(hover)?.uid ?? -1, part = (uid: number, p: number) => this.point(uid, stops.get(uid)!.at, p)
    const mids = late ? links.map(({ from, to }) => part(from, 0.6).lerp(part(to, 0.6), 0.5)) : []
    links.forEach(({ from, to, launch }, i) => {
      // В гуще дуги гасят друг друга, порядок там читается по номерам. Длинные переходы и путь здания под мышью остаются яркими.
      const crowd = late && from !== aim && to !== aim ? mids.filter((m) => m.distanceToSquared(mids[i]!) < 1.6).length - 1 : 0, pale = 1 / (1 + crowd * 0.8)
      if (launch) { const a = part(from, 1), b = part(to, 1); fx.arc(a, b, { height: 0.5 + a.distanceTo(b) * 0.2, width: 6, head: k, color: PINK, alpha: 0.6 * k * pale, dash: 9, shift: time * 2 }) }
      else fx.link(part(from, 0.62), part(to, 0.62), { width: 8 * (0.6 + 0.4 * pale), head: k, color: GOLD, alpha: 0.8 * k * pale, tip: pale > 0.6 })
    })
    if (late) {
      for (const s of stops.values()) if (s.uid !== aim) { if (best.includes(s.uid)) this.base(s, k); this.number(s, k) }
      if (!f.hidden) this.labels(k, aim, Object.keys(f.wasted).length)
      if (stops.has(aim)) this.full(stops.get(aim)!, k, f.hidden)
    } else for (const s of stops.values()) this.full(s, k, f.hidden)
    this.lost(f, k)
  }

  private base(s: Stop, k: number) { const h = this.city.houses.get(s.uid); this.fx.ring(this.city.point(h ?? s.at), 0.6 * fitOf(this.l, s.at.ring), { color: GOLD, alpha: 0.6 * k, band: 0.08, fill: 0.25 }) }

  /** Здание со всеми подписями: номер слева у крыши, товар и доход справа от него. */
  private full(s: Stop, k: number, fog: boolean) {
    const { fx } = this, at = this.point(s.uid, s.at, 1), shop = kindOf(this.city.houses.get(s.uid)?.id ?? '') === 'shop', marks: [string, number][] = []
    this.base(s, k)
    // В тумане видно только, кто за кем: товар и монеты выдали бы прогноз.
    if (!fog && s.good && !shop) marks.push([s.good, s.amount])
    if (!fog && s.coins) marks.push(['coin', s.coins])
    if (!fog && s.chime) marks.push(['chime', s.chime])
    const x0 = -(marks.length * 23) - 4
    fx.icon('seal', at, { x: x0, y: 12, size: 36, top: true, alpha: k })
    fx.text(String(s.order), at, { x: x0, y: 13, size: s.order > 9 ? 16 : 19, color: '#1b2450', top: true, alpha: k, plain: true })
    if (s.runs > 1 && !fog) fx.text('×' + s.runs, at, { x: x0, y: -12, size: 14, color: PINK, top: true, alpha: k })
    marks.forEach(([name, n], i) => {
      const x = x0 + 42 + i * 48
      fx.icon('disc', at, { x, y: 16, size: 46, top: true, alpha: k }); fx.icon(name, at, { x, y: 17, size: 33, top: true, alpha: k })
      fx.text(worth(name, n), at, { x, y: -8, size: 17, color: COLOR[name] ?? '#fff4d6', top: true, alpha: k })
    })
  }

  /** Мелкий номер посередине дома. Номера стоят так же ровно, как участки, поэтому не налезают друг на друга. */
  private spot(s: Stop) { return this.city.point(this.city.houses.get(s.uid) ?? s.at, 0.06 + 0.42 * fitOf(this.l, s.at.ring)) }
  private number(s: Stop, k: number) {
    const { fx } = this, at = this.spot(s)
    fx.icon('seal', at, { size: 31, top: true, alpha: k })
    fx.text(String(s.order), at, { y: 0.5, size: s.order > 9 ? 14.5 : 16, color: '#0c1238', top: true, alpha: k, plain: true })
  }

  /** Подписи самых полезных: первые три видны издалека, как медали после оборота. */
  private labels(k: number, aim: number, lost: number) {
    const { fx } = this, { stops, best } = this.plan!, list = best.map((uid, i) => {
      const s = stops.get(uid)!, size = i < 3 ? 27 : 19, marks = ([['coin', s.coins], ['chime', s.chime]] as const).filter(([, n]) => n).map(([name, n]) => ({ name, text: worth(name, n) }))
      return { s, size, marks, w: marks.reduce((w, m) => w + size * 1.75 + fx.measure(m.text, size), 0) + (marks.length - 1) * 8, h: size * 1.7 }
    })
    if (!this.seats.size) this.seat(list, lost)
    for (const { s, size, marks, w, h } of list) {
      if (s.uid === aim) continue
      const at = this.spot(s), { x: x0, y } = this.seats.get(s.uid)!
      let x = x0 - w / 2
      fx.icon('shade', at, { x: x0, y, size: h * 1.7, wide: w * 1.45, top: true, alpha: k })
      for (const { name, text } of marks) {
        fx.icon(name, at, { x: x + size * 0.8, y, size: size * 1.65, top: true, alpha: k })
        x += size * 1.75 + fx.text(text, at, { x: x + size * 1.75, y, size, color: COLOR[name]!, top: true, alpha: k }, 0) + 8
      }
    }
  }
  /** Каждой подписи место рядом со своим домом: сначала крупным, потом остальным. Чужие номера и подписи закрывать нельзя. */
  private seat(list: { s: Stop; w: number; h: number }[], lost: number) {
    // У двенадцати уже стоят корзина со своим числом и товар, который пропадёт.
    const { fx, l } = this, noon = fx.at(NOON), taken: Box[] = [{ x: noon.x + 20 - lost * 26, y: noon.y + 40, w: 150 + lost * 52, h: 110 }], numbers = [...this.plan!.stops.values()].map((s) => ({ s, ...fx.at(this.spot(s)), w: 31, h: 31 }))
    for (const { s, w, h } of list) {
      const me = numbers.find((n) => n.s === s)!, tall = 40 * fitOf(l, s.at.ring), side = 24 * fitOf(l, s.at.ring) + w / 2 + 6
      let least = Infinity, seat = { x: 0, y: 0 }
      for (const [x, y, price] of [[0, tall + h / 2, 0], [-side, 0, 0.1], [side, 0, 0.1], [-side, tall * 0.7, 0.2], [side, tall * 0.7, 0.2], [0, -tall * 0.8 - h / 2, 0.25], [-side, -tall * 0.7, 0.3], [side, -tall * 0.7, 0.3], [0, tall * 1.7 + h / 2, 0.4], [-side, tall * 1.4, 0.45], [side, tall * 1.4, 0.45]] as const) {
        const box = { x: me.x + x, y: me.y + y, w, h }, sum = price + numbers.reduce((n, b) => n + cover(box, b) / 60, 0) + taken.reduce((n, b) => n + cover(box, b) / 15, 0) + Math.max(0, box.y + h / 2 + 8) * 0.2
        if (sum < least) { least = sum; seat = { x, y } }
      }
      taken.push({ x: me.x + seat.x, y: me.y + seat.y, w, h })
      this.seats.set(s.uid, seat)
    }
  }

  /** Что пропадёт в полдень: серое, у двенадцати. */
  private lost(f: Forecast, k: number) {
    const { fx } = this
    if (!f.hidden) Object.entries(f.wasted).forEach(([id, n], i) => { const x = -70 - i * 52; fx.icon('disc', NOON, { x, y: 26, size: 46, top: true, alpha: 0.85 * k }); fx.icon(id, NOON, { x, y: 27, size: 32, color: '#8f8c98', top: true, alpha: k }); fx.icon('forbid', NOON, { x: x + 15, y: 42, size: 20, top: true, alpha: k }); fx.text(String(n), NOON, { x, y: 4, size: 16, color: '#d9b8c0', top: true, alpha: k }) })
  }
}
const COLOR: Record<string, string> = { coin: '#ffe07a', chime: '#bfe6ff' }
const worth = (name: string, n: number) => (name === 'chime' ? '+' + (Math.round(n * 10) / 10).toLocaleString('ru-RU') : num(n))
