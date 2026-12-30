import * as THREE from 'three'
import type { View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import { buildings } from '../content/buildings.ts'
import { glyphs } from '../content/glyphs.ts'
import type { Cell, Forecast, GameEvent, Glyph, Yield } from '../core/types.ts'
import { num } from '../ui/dom.ts'
import type { City } from './city.ts'
import type { Fx } from './fx.ts'
import { cover, fitOf, noon as start, outside, type Box, type Layout } from './layout.ts'
import { highOf, marksOf, tag, widthOf, type Mark } from './tag.ts'

// Что каждый дом даст в этот ход: одна табличка на дом. Она же служит примерке и пути по Tab, второго числа на доме не бывает.
// Ничего не считает, берёт готовое из прогноза.

/** В городе, где работает больше стольких зданий, крупно подписаны самые полезные, здание под мышью и те, чьё число изменилось. Остальным достаётся мелкая табличка. */
const CROWD = 12, BEST = 10
/** Мелкой табличке, которой такое место уже не по карману, лучше не появляться: она легла бы на соседей. */
const TIGHT = 1.2
const UP = '#8dffa6', DOWN = '#ff8fa3', SHORT = '#ffab4d'

const defs = new Map(buildings.map((b) => [b.id as string, b]))
/** Какой картинкой помечен ноль: тем, что здание даёт, когда работает. У цеха это его товар, а не попутные монеты. */
const products = new Map<string, string>()
function product(fx: Fx, id: string): string {
  const known = products.get(id)
  if (known) return known
  const into = (r: readonly Glyph[]) => r.findLastIndex((g) => 'sign' in g && g.sign === 'into'), rows = glyphs(defs.get(id)!)?.map((g) => g.row) ?? [], row = rows.find((r) => into(r) >= 0) ?? rows[0] ?? []
  const found = row.slice(into(row) + 1).flatMap((g) => ('icon' in g && fx.has(g.icon) ? [g.icon] : []))[0] ?? 'coin'
  products.set(id, found)
  return found
}
const makes = (id: string) => !!defs.get(id)?.effects.some((e) => e.do.type === 'convert')
const KEYS = ['coins', 'chime', 'made', 'coils', 'launched'] as const
type Key = (typeof KEYS)[number]
const amount = (y: Yield | undefined, key: Key) => (key === 'made' ? Object.values(y?.made ?? {}).reduce((a, b) => a + b, 0) : y?.[key] ?? 0)
const signed = (n: number) => (n < 0 ? '−' : '+') + (Number.isInteger(n) ? num(Math.abs(n)) : (Math.round(Math.abs(n) * 100) / 100).toLocaleString('ru-RU'))

/** Кто управляет стрелкой или растит соседей: чисел у таких нет, но в этот ход они нужны. */
function deedsOf(f: Forecast): Map<number, Mark> {
  const out = new Map<number, Mark>(), grown = new Map<number, number>()
  for (const e of f.log.events) {
    if (!('source' in e) || !e.source || !('building' in e.source)) continue
    const from = e.source.building
    if (e.type === 'hand') out.set(from, { icon: e.how === 'stay' ? 'wait' : 'pointer' })
    if (e.type === 'grow' && e.uid !== from) { grown.set(from, (grown.get(from) ?? 0) + e.amount); out.set(from, { icon: 'growth', text: '+' + grown.get(from) }) }
  }
  return out
}

interface Label { uid: number; at: Cell; marks: Mark[]; tone: number; idle: boolean; short: Mark[]; size: number; w: number; h: number; /** Мелкая: стоит, только если ей хватило места. */ minor?: boolean }
/** Табличка на экране: сдвиг от крыши и насколько проявилась. */
interface Live extends Label { x: number; y: number; toX: number; toY: number; alpha: number; on: boolean; place: number }

export class Labels {
  private readonly l: Layout
  private readonly city: City
  private readonly fx: Fx
  /** Точка здания, даже если оно ещё только в руке. */
  private readonly point: (uid: number, at: Cell, part?: number) => THREE.Vector3
  private live = new Map<number, Live>()
  private crowded = false
  private slack: ReadonlySet<number> = new Set()
  /** Сумма этого здания уже стоит на медали. */
  medal: (uid: number) => boolean = () => false
  /** Места, которые уже заняла арка. */
  taken: () => readonly Box[] = () => []
  constructor(l: Layout, city: City, fx: Fx, point: Labels['point']) { this.l = l; this.city = city; this.fx = fx; this.point = point }

  /** Показ: табличка загорается, когда здание сделало своё дело, и горит до конца хода. Монеты в ней растут вместе с ходом, поэтому сумма сходится. */
  private lit: Map<number, number> | null = null
  private told: { uid: number; left: number } | null = null
  hear(e: GameEvent) {
    const { lit, live } = this
    if (!lit) return
    if (e.type === 'activate') {
      this.told = e.told ? { uid: e.uid, left: e.span } : null
      // Кто сработал впустую, говорит об этом сразу. Кто запустил другого, сделал своё дело.
      if (live.get(e.uid)?.idle) lit.set(e.uid, 0)
      if (e.source && 'building' in e.source && !lit.has(e.source.building)) lit.set(e.source.building, 0)
    }
    if (!('source' in e) || !e.source || !('building' in e.source) || e.type === 'activate' || e.type === 'react') return
    const { building } = e.source, sum = (lit.get(building) ?? 0) + (e.type === 'coins' ? e.amount : 0), v = live.get(building)
    lit.set(building, sum)
    if (v) v.marks = v.marks.flatMap((m) => (m.icon === 'coin' ? (sum ? [{ ...m, text: signed(sum) }] : []) : [m]))
  }
  /** Показ после урока. */
  get receipts() { return !!this.lit }
  /** Прибавка этого здания видна на табличке. Пока о нём рассказывают, числа говорит рассказ. */
  shows(uid: number) { return !!this.lit && !!this.live.get(uid)?.on && this.told?.uid !== uid }

  /** До дома доедет больше, чем он обработает. */
  short(uid: number) { return this.slack.has(uid) }

  /** Зданий много: таблички разного размера. */
  get late() { return this.crowded }
  has(uid: number) { return !!this.live.get(uid)?.on }
  /** Левый край таблички: сюда встаёт номер пути. */
  edge(uid: number): { x: number; y: number } | null { const v = this.live.get(uid); return v?.on ? { x: v.x - v.w / 2, y: v.y } : null }

  /** quiet: над домами ещё стоят итоги прошлого хода. calls: над этими крышами стоят щиты улучшения. */
  sync(view: View, quiet: boolean, calls: readonly number[] = []) {
    const { run, tool, preview: p, hover, chain, playing } = view, was = view.forecast, now = playing ? view.result : p?.ok ? p.forecast : was
    if (!playing || !now) this.lit = this.told = null
    const built = run?.phase === 'build' || run?.phase === 'choice', trying = (!!tool || !!view.aim) && !!p?.ok
    let list: Label[] = []
    // На показе таблички садятся на свои места заранее, а загораются по очереди.
    if (playing && this.lit) return
    if (playing && now && run && settings.labels) {
      this.crowded = Object.values(now.byBuilding).filter((y) => y.runs).length > CROWD
      this.lit = new Map()
      list = this.seat(this.pick(this.all(view, now, null), now, -1, false), [], 0, 0)
    }
    if (now && !playing) this.crowded = Object.values(now.byBuilding).filter((y) => y.runs).length > CROWD
    const all = run && was && now && !playing && !now.hidden && built ? this.all(view, now, trying ? was : null) : []
    if (!playing) this.slack = new Set(all.filter((x) => x.short.length).map((x) => x.uid))
    if (run && now && all.length && (chain || !quiet)) {
      list = this.pick(all, now, this.city.at(hover)?.uid ?? (trying ? p.uid : null) ?? -1, trying)
      if (!chain && !settings.labels) list = list.filter((x) => x.tone)
      list = this.seat(list, [...(trying && p.uid !== null ? [p.uid] : []), ...calls], chain ? Object.keys(now.wasted).length : 0, Object.keys(run.kept).length)
    }
    const keep = new Set(list.map((x) => x.uid))
    for (const [uid, v] of this.live) if (!keep.has(uid)) v.on = false
  }

  private all(view: View, now: Forecast, was: Forecast | null): Label[] {
    const deeds = deedsOf(now), p = view.preview, out: Label[] = []
    const add = (uid: number, id: string, at: Cell) => {
      const y = now.byBuilding[uid], old = was?.byBuilding[uid], kind = defs.get(id)?.kind, first = kind === 'workshop' || kind === 'garden'
      const keys = first ? (['made', ...KEYS.filter((k) => k !== 'made')] as Key[]) : KEYS
      const marks = keys.flatMap((k): Mark[] => {
        const n = amount(y, k)
        if (!n) return []
        if (k === 'made') return marksOf(y!.made!, '+')
        return [{ icon: k === 'coins' ? 'coin' : k === 'coils' ? 'coil' : k === 'launched' ? 'launch' : 'chime', text: k === 'launched' ? (n > 1 ? '×' + n : undefined) : signed(n) }]
      }).slice(0, 2)
      const deed = deeds.get(uid), nil: Mark = { icon: product(this.fx, id), text: '0', dull: true }
      if (!marks.length && deed) marks.push(deed)
      const idle = !marks.length
      // Цех без сырья: попутные монеты не должны прятать, что своего дела он не сделал.
      if (idle || (makes(id) && !y?.made)) marks.splice(0, Math.max(0, marks.length - 1), nil)
      // Новый дом сравнивать не с чем. У снесённого своего прогноза уже нет, и его число падает до нуля.
      const changed = was && (old || this.city.houses.has(uid)) ? keys.map((k) => amount(y, k) - amount(old, k)).find((d) => Math.abs(d) > 1e-6) ?? 0 : 0
      const short = y?.came !== undefined && y.took !== undefined && y.came > y.took && y.took ? [{ icon: 'basket', text: `${num(y.took)} из ${num(y.came)}`, color: SHORT }] : []
      out.push({ uid, at, marks, tone: Math.sign(changed), idle, short, size: 0, w: 0, h: 0 })
    }
    for (const h of this.city.houses.values()) if (!h.hidden) add(h.uid, h.id, h)
    // Дом ещё в руке, но прогноз о нём уже знает.
    if (p?.ok && p.uid !== null && !this.city.houses.has(p.uid) && view.hover && (view.tool?.type === 'build' || view.tool?.type === 'blueprint')) add(p.uid, view.tool.id, view.hover)
    return out
  }

  /** Порядок по пользе: первым достаются лучшие места, а в большом городе и крупные цифры. */
  private pick(list: Label[], f: Forecast, aim: number, trying: boolean): Label[] {
    const share = new Map(list.map((x) => { const y = f.byBuilding[x.uid]; return [x.uid, Math.round(((y?.coins ?? 0) / Math.max(1, f.coins) + (y?.chime ?? 0) / Math.max(1, f.chime)) * 1000) / 1000] }))
    const order = [...list].sort((a, b) => share.get(b.uid)! - share.get(a.uid)!)
    const out = order
    if (this.crowded) {
      // Одинаковых подписываем одинаково: иначе непонятно, чем сосед хуже.
      const best = new Set<number>()
      for (const n of [...new Set(share.values())].sort((a, b) => b - a)) { const same = order.filter((x) => share.get(x.uid) === n); if (n >= 0.02 && best.size + same.length <= BEST) for (const x of same) best.add(x.uid) }
      const moved = trying ? order.filter((x) => x.tone).slice(0, CROWD) : []
      for (const x of order) x.minor = !best.has(x.uid) && x.uid !== aim && !moved.includes(x)
      out.sort((a, b) => Number(!!a.minor) - Number(!!b.minor))
    }
    const { fx, l } = this
    out.forEach((x, i) => {
      x.size = x.minor ? 14 : this.crowded ? (i < 3 ? 20 : 16) : l.sectors > 12 ? 17 : l.sectors > 8 ? 19 : 21
      // Число изменилось: стрелка рядом говорит то же, что цвет.
      if (x.tone) x.marks = [{ icon: 'arrow', spin: x.tone > 0 ? Math.PI / 2 : -Math.PI / 2, color: x.tone > 0 ? UP : DOWN, small: true }, ...x.marks.map((m) => ({ ...m, dull: undefined, color: x.tone > 0 ? UP : DOWN }))]
      x.w = Math.max(widthOf(fx, x.marks, x.size), x.short.length ? widthOf(fx, x.short, x.size * 0.78) : 0)
      x.h = highOf(x.size) + (x.short.length ? highOf(x.size * 0.78) - 5 : 0)
    })
    return out
  }

  /** Каждой табличке место рядом со своим домом: обычно над крышей, а если там чужая, то сбоку или снизу. */
  private seat(list: Label[], roofed: readonly number[], lost: number, kept: number): Label[] {
    // У двенадцати стоит корзина. Справа от неё спрятанный товар, слева по Tab тот, что пропадёт.
    const { fx, l, city } = this, noon = fx.at(start(l)), { wide } = fx, right = 42 + (kept && 60 + kept * 75), left = 42 + (lost && 30 + lost * 52), busy: Box[] = [{ x: noon.x + (right - left) / 2, y: noon.y + 22, w: left + right, h: 84 }, ...this.taken()]
    // Дом в руке тоже дом: чужое число на его стене читалось бы как его собственное.
    const homes = [...[...city.houses.values()].map((h) => ({ uid: h.uid, at: h as Cell })), ...list.filter((x) => !city.houses.has(x.uid))].map(({ uid, at }) => { const top = fx.at(this.point(uid, at, 1)), low = fx.at(this.point(uid, at, 0)), half = 26 * fitOf(l, at.ring); return { uid, x: top.x, y: (top.y + low.y) / 2, w: half * 2, h: top.y - low.y + half * 0.6 } })
    const all = list.map((x) => {
      const roof = fx.at(this.point(x.uid, x.at, 1)), foot = fx.at(this.point(x.uid, x.at, 0)), half = 30 * fitOf(l, x.at.ring), side = half + x.w / 2 + 4, mid = (foot.y - roof.y) / 2, low = foot.y - roof.y - half * 0.5 - x.h / 2, up = 7 + x.h / 2
      // Над примеряемым домом метка интерфейса, над улучшаемым щит: крыша занята.
      if (roofed.includes(x.uid)) busy.push({ x: roof.x, y: roof.y + 40, w: 130, h: 62 })
      const old = this.live.get(x.uid), tries = ([[0, up, 0], [side * 0.3, up, 0.08], [-side * 0.3, up, 0.08], [0, low, 0.2], [side, up - x.h * 0.6, 0.22], [-side, up - x.h * 0.6, 0.22], [side, mid, 0.28], [-side, mid, 0.28], [side * 0.6, up + 4, 0.3], [-side * 0.6, up + 4, 0.3], [side, low + x.h * 0.5, 0.34], [-side, low + x.h * 0.5, 0.34], [0, up + x.h, 0.4]] as const).map(([dx, dy, price], i) => {
        const box: Box = { x: roof.x + dx, y: roof.y + dy, w: x.w + 4, h: x.h + 2 }
        // Ближе к чужому дому, чем к своему: число прочтут не у того.
        const own = Math.hypot(dx, dy - mid), stray = homes.some((h) => h.uid !== x.uid && Math.hypot(box.x - h.x, box.y - h.y) < own) ? 0.35 : 0
        // Место с прошлого раза чуть дешевле: таблички не прыгают от каждого движения мыши.
        return { dx, dy, box, price: price + stray - (old?.on && old.place === i ? 0.15 : 0) + outside(box, wide) * 0.6 + homes.reduce((n, h) => n + (h.uid === x.uid ? 0 : cover(box, h) / 4000), 0) }
      })
      return { x, old, tries, pick: 0 }
    })
    /** Садится на лучшее из своих мест и говорит, чего оно стоило. */
    const sit = (one: (typeof all)[number], others: readonly (typeof all)[number][]) => {
      const near = [...busy, ...others.map((o) => o.tries[o.pick]!.box)], sums = one.tries.map((t) => near.reduce((n, b) => n + cover(t.box, b) / 15, t.price)), cost = Math.min(...sums)
      one.pick = sums.indexOf(cost)
      return cost
    }
    const seated = all.filter((o) => !o.x.minor)
    // Второй проход правит первый: тот, кто сел раньше, не знал о соседях.
    for (const first of [true, false]) seated.forEach((one, i) => sit(one, seated.filter((_, k) => k !== i && (k < i || !first))))
    // Мелкие садятся последними и никого не теснят.
    for (const one of all) if (one.x.minor && sit(one, seated) < TIGHT) seated.push(one)
    for (const { x, old, tries, pick } of seated) {
      const { dx, dy } = tries[pick]!
      this.live.set(x.uid, { ...x, toX: dx, toY: dy, x: old?.on ? old.x : dx, y: old?.on ? old.y : dy, alpha: old?.alpha ?? 0, on: true, place: pick })
    }
    return seated.map((o) => o.x)
  }

  /** Город ещё поднимается: таблички подождут домов. */
  hold(seconds: number) { this.wait = settings.calm ? 0 : seconds }
  private wait = 0

  /** true, пока таблички проявляются или переезжают. */
  update(dt: number): boolean {
    const k = settings.calm ? 1 : 1 - Math.exp(-dt * 16)
    let busy = this.wait > 0
    this.wait = Math.max(0, this.wait - dt)
    if (this.told && (this.told.left -= dt) <= 0) this.told = null
    for (const [uid, v] of this.live) {
      const far = Math.abs(v.toX - v.x) + Math.abs(v.toY - v.y), to = v.on && !this.wait && (!this.lit || (this.lit.has(uid) && this.told?.uid !== uid && !this.medal(uid))) ? 1 : 0
      if (far > 0.5 || Math.abs(to - v.alpha) > 0.01) busy = true
      v.x += (v.toX - v.x) * k; v.y += (v.toY - v.y) * k; v.alpha += (to - v.alpha) * k
      if (!v.on && v.alpha < 0.02) this.live.delete(uid)
    }
    return busy
  }
  draw() {
    const { fx } = this
    // Дальние рисуются первыми.
    for (const { v, p } of [...this.live.values()].map((v) => ({ v, p: this.point(v.uid, v.at, 1) })).sort((a, b) => a.p.z - b.p.z)) {
      const high = highOf(v.size), top = v.y + (v.h - high) / 2
      if (v.tone && v.on) fx.ring(this.city.point(this.city.houses.get(v.uid) ?? v.at), 0.62 * fitOf(this.l, v.at.ring), { color: v.tone > 0 ? '#7dff9a' : '#ff4d6d', alpha: 0.8 * v.alpha, band: 0.09, fill: 0.3 })
      if (v.short.length) tag(fx, p, v.short, { x: v.x, y: v.y - v.h / 2 + highOf(v.size * 0.78) / 2, size: v.size * 0.78, alpha: v.alpha })
      tag(fx, p, v.marks, { x: v.x, y: top, size: v.size, alpha: v.alpha * (v.idle && !v.tone ? 0.92 : 1), kind: v.idle ? 'dull' : 'enamel' })
    }
  }
}
