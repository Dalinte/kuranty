import * as THREE from 'three'
import type { View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import { school } from '../content/guide.ts'
import type { BuildingId, Cell } from '../core/types.ts'
import { Chain } from './chain.ts'
import type { City, House } from './city.ts'
import type { Fx } from './fx.ts'
import { Labels } from './labels.ts'
import { angleOf, fitOf, LANE, polar, RAIL, type Layout } from './layout.ts'
import { skin, type Models } from './models.ts'
import { Order } from './order.ts'

// Ответы до щелчка: куда можно поставить, кого это запустит, чей доход изменится. Весь путь оборота по Tab рисует chain.ts.
// Ничего не считает: берёт готовое из view.preview и view.forecast.

/** Раунд урока, который учит уровням: до него об улучшении молчим. */
const LEVELS = school.findIndex((r) => r.goal.kind === 'level') + 1
/** Столько секунд после поворота игрок ещё видит номера зданий и связи. */
const LINGER = 1.8
const GOLD = '#ffcf70', BAD = '#ff4d6d', PALE = '#fff0c4', GOOD = '#8dffa6'

export class Probe {
  private readonly l: Layout
  private readonly city: City
  private readonly fx: Fx
  private readonly models: Models
  /** Кусок обода у сектора, куда смотрят часы серебряного или золотого здания. */
  readonly root = new THREE.Group()
  private readonly gate: THREE.Mesh
  private readonly ghosts = new Map<BuildingId, THREE.Object3D>()
  private readonly look = skin()
  private ghost: THREE.Object3D | null = null
  private view: View | null = null
  /** Дома, которые станут лучше от здания в руке или от того, на чьи часы смотрит мышь. */
  private calls: House[] = []
  private readonly chain: Chain
  private readonly order: Order
  /** Сколько секунд после поворота ещё видны номера и связи, и насколько они проявились. */
  private rolled = 0; private route = 0; private torn = 0
  readonly labels: Labels
  /** Время с последней перемены: всё проявляется, а не вспыхивает. */
  private age = 0; private time = 0
  private shown = 0

  constructor(l: Layout, city: City, fx: Fx, models: Models) {
    this.l = l; this.city = city; this.fx = fx; this.models = models
    this.gate = new THREE.Mesh(new THREE.RingGeometry(4.99, 5.72, 24, 1, Math.PI / 2 - l.step / 2, l.step).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    this.gate.position.y = 0.11; this.gate.renderOrder = 4; this.gate.visible = false
    this.look.flash.set(1, 0.86, 0.5, 0.12); this.look.lamp.value = 2
    this.root.add(this.gate)
    const point = (uid: number, at: Cell, part?: number) => this.point(uid, at, part)
    this.labels = new Labels(l, city, fx, point)
    this.chain = new Chain(l, city, fx, this.labels, point)
    this.order = new Order(city, fx)
  }

  /** Точка здания: своё место, а если его ещё нет в городе, участок из примерки. */
  private point(uid: number, at: Cell, part = 1): THREE.Vector3 {
    const h = this.city.houses.get(uid)
    return h ? this.city.over(h, part) : this.city.point(at, 0.06 + 0.8 * fitOf(this.l, at.ring) * part)
  }

  /** Крыша призрака: у примерки есть номер будущего здания, по нему интерфейс ставит метку над домом, а не поверх него. */
  roof(uid: number, out: THREE.Vector3): THREE.Vector3 | null {
    const g = this.ghost, p = this.view?.preview
    return g && p?.ok && p.uid === uid ? out.copy(g.position).setY(g.position.y + (g.userData.tall as number) * g.scale.y) : null
  }

  /** Новый вид: переставить призрак и подсветку участков. quiet: над домами ещё стоят итоги прошлого хода. */
  sync(view: View, quiet = false) {
    this.view = view; this.age = 0
    this.calls = this.callsOf(view)
    this.mark(view)
    this.order.sync(view)
    this.labels.sync(view, quiet, this.calls.map((h) => h.uid))
  }
  /** Город повернули клавишей, колесом или кнопкой: порядок виден ещё немного. */
  spun() { this.rolled = LINGER }
  private callsOf({ run, tool, eyed, allowed, playing }: View): House[] {
    const id = tool ? (tool.type === 'build' || tool.type === 'blueprint' ? tool.id : null) : eyed
    if (!run || !id || playing || (run.setup.script && run.hour < LEVELS)) return []
    const may = (h: House) => (tool ? allowed.some((c) => c.ring === h.ring && c.sector === h.sector) : run.pocket === id || run.offers.some((o) => o?.id === id && (o.sector === null || o.sector === h.sector)))
    return [...this.city.houses.values()].filter((h) => h.id === id && h.level < 3 && !h.hidden && may(h))
  }
  private mark(view: View) {
    const { city, l } = this, { tool, hover, preview: p } = view, build = tool?.type === 'build' || tool?.type === 'blueprint' ? tool : null
    city.unmark()
    this.ghost?.removeFromParent(); this.ghost = null
    this.gate.visible = false
    // Город в руке приподнят: видно, что его держат.
    for (const ring of city.rings) ring.rise = tool?.type === 'city' ? 0.07 : 0
    if (view.playing || !view.run) return
    // Шестерня может разрешить любой сектор: тогда часы своего времени не навязывают.
    const only = tool?.type === 'build' ? (view.allowed.every((c) => c.sector === tool.sector) ? tool.sector : null) : tool?.type === 'sign' ? hover?.sector ?? null : null
    if (only !== null) { this.gate.visible = true; this.gate.rotation.y = -angleOf(l, only) }
    // Улучшение и новая постройка не должны выглядеть одинаково: дома зовут ярко, свободные участки рядом с ними тише.
    const loud = () => { for (const h of this.calls) city.mark(h, '#ffd45c', 1) }
    if (!tool || tool.type === 'city' || tool.type === 'gear') { if (hover && !tool && city.at(hover)) city.mark(hover, PALE, 0.3); loud(); return }
    const color = tool.type === 'demolish' ? BAD : GOLD
    if (tool.type === 'sign') { if (hover) for (let ring = 0; ring < l.rings; ring++) city.mark({ ring, sector: hover.sector }, GOLD, 0.6) }
    // Улучшение в руке: горит только его здание, пустые участки молчат, иначе его примут за новое. Поставить второе такое же по-прежнему можно.
    else if (!this.calls.length) for (const c of view.allowed) city.mark(c, color, only !== null ? 0.55 : tool.type === 'demolish' ? 0.22 : 0.3)
    for (const c of view.good) city.mark(c, GOOD, 0.95)
    loud()
    if (!hover || tool.type === 'sign') return
    city.mark(hover, p?.ok ? (tool.type === 'demolish' ? BAD : '#ffe9b0') : BAD, p?.ok ? 0.5 : 0.8)
    if (build && p?.ok && !city.at(hover)) {
      let g = this.ghosts.get(build.id)
      if (!g) { g = this.models.make(build.id, this.look.material); g.traverse((o) => { o.castShadow = false }); g.userData.tall = new THREE.Box3().setFromObject(g).max.y; this.ghosts.set(build.id, g) }
      g.position.copy(city.point(hover, 0.16)); g.scale.setScalar(fitOf(l, hover.ring) * 1.02)
      this.root.add((this.ghost = g))
    }
  }

  /** true, пока по дугам бегут штрихи или что-то проявляется. */
  update(dt: number): boolean {
    const v = this.view, on = v?.chain && !v.playing ? 1 : 0
    this.age += dt; this.time += dt
    this.shown += (on - this.shown) * (1 - Math.exp(-dt * 14))
    if (Math.abs(on - this.shown) < 0.01) this.shown = on
    this.rolled = Math.max(0, this.rolled - dt)
    const still = !!v && !v.playing && !v.chain, city = v?.tool?.type === 'city', route = still && (city || this.rolled > 0) ? 1 : 0, torn = still && (route || !v.tool) && this.order.broken ? 1 : 0, soon = 1 - Math.exp(-dt * 14)
    const near = (now: number, to: number) => (Math.abs(to - now) < 0.01 ? to : now + (to - now) * soon), moves = this.route !== route || this.torn !== torn || this.rolled > 0
    this.route = near(this.route, route); this.torn = near(this.torn, torn)
    ;(this.gate.material as THREE.MeshBasicMaterial).opacity = Math.min(1, this.age * 6) * 0.2
    const flows = !settings.calm && (!!on || this.calls.length > 0 || (!!v && !v.playing && !!v.preview?.ok && v.preview.launches.length > 0 && !!v.tool))
    return [this.labels.update(dt), this.age < 0.4, flows, moves, this.shown !== on].some(Boolean)
  }
  /** Насколько виден путь по Tab. */
  get dim() { return this.shown }
  /** Насколько притушить город под ним: чем больше зданий, тем темнее. */
  get mood() { return this.shown * (this.labels.late ? 1.2 : 0.85) }

  draw() {
    const v = this.view
    if (!v?.run) return
    // На показе говорят только прибавки зданий, которые уже сработали.
    if (v.playing) { this.labels.draw(); return }
    const f = v.preview?.ok ? v.preview.forecast : v.forecast
    if (!this.shown) { this.order.draw(this.route, this.torn, this.labels.late); this.drawTry(v) } else if (f) this.chain.draw(f, this.shown, this.time, v.hover)
    this.labels.draw()
    this.drawCalls(v)
    // Лучшие места для незнакомого здания. Под мышью место уже показывает себя само.
    for (const c of v.good) if (c.ring !== v.hover?.ring || c.sector !== v.hover.sector) this.fx.ring(this.city.point(c), 0.4 * fitOf(this.l, c.ring), { color: GOOD, alpha: 0.95 * Math.min(1, this.age * 7), band: 0.14, fill: 0.2 })
    if (this.shown && f) this.chain.numbers(f, this.shown)
    else if (this.route > 0.02 && f && !f.hidden) this.chain.numbers(f, this.route, true)
  }

  /** Щит следующего уровня со стрелкой вверх. Над домом под мышью его уже показывает метка интерфейса. */
  private drawCalls(v: View) {
    const { fx, city } = this, k = Math.min(1, this.age * 7), bob = settings.calm ? 0 : Math.sin(this.time * 4.5) * 5, aim = v.tool ? city.at(v.hover) : undefined
    for (const h of this.calls) {
      // Под полосу раундов щит не заходит, даже если дом стоит у самого верха.
      const p = city.over(h, 1), y = Math.min(44, -LANE.low - 40 - fx.at(p).y) + bob
      fx.ring(city.point(h), 0.72 * h.size, { color: '#ffd45c', alpha: k, band: 0.1, fill: 0.5 })
      if (h === aim) continue
      fx.icon('glow', p, { y, size: 170, color: GOLD, light: 1, alpha: 0.7 * k, top: true })
      fx.icon(`level-${h.level + 1}`, p, { x: -12, y, size: 74, top: true, alpha: k })
      for (const [size, color] of [[54, '#0a0f2b'], [40, '#8dffa6']] as const) fx.icon('arrow', p, { x: 34, y: y + 2, size, spin: Math.PI / 2, color, top: true, alpha: k })
    }
  }

  private drawTry(v: View) {
    const { fx, city } = this, { tool, hover, preview: p } = v, k = Math.min(1, this.age * 7)
    if (!tool || !p) return
    if (!p.ok) { if (hover && tool.type !== 'city' && tool.type !== 'gear') fx.icon('forbid', city.point(hover, 0.5), { size: 46 * k, top: true, alpha: 0.95 }); return }
    if (tool.type === 'city' || !hover) return
    const home = city.point(hover, 0.14), top = p.uid === null ? null : this.point(p.uid, hover, 0.95)
    if (tool.type === 'build' || tool.type === 'blueprint') {
      const old = city.at(hover), size = fitOf(this.l, hover.ring)
      // Дом ещё в руке: висит над участком, под ним тень и золотой круг.
      if (!old) fx.ring(home, 0.56 * size, { color: '#0a0f1c', alpha: 0.75 * k, band: 0, fill: 0.7, light: 0, y: 0.094 })
      fx.ring(home, 0.6 * size, { color: GOLD, alpha: 0.9 * k, band: 0.08, y: 0.1 })
      // Соседи: по кольцу рядом, в секторе ближе и дальше.
      const n = this.l.sectors
      for (const c of [{ ring: hover.ring, sector: (hover.sector + n - 1) % n }, { ring: hover.ring, sector: (hover.sector + 1) % n }, { ring: hover.ring - 1, sector: hover.sector }, { ring: hover.ring + 1, sector: hover.sector }]) {
        const h = c.ring >= 0 && c.ring < this.l.rings ? city.at(c) : undefined
        if (h) { fx.arc(home, city.point(h, 0.14), { width: 6, head: k, color: PALE, alpha: 0.75 }); if (p.forecast.hidden) fx.ring(city.point(h), 0.6 * h.size, { color: PALE, alpha: 0.5 * k, band: 0.07, fill: 0.15 }) }
      }
    }
    if (tool.type === 'sign') { const q = polar(RAIL, angleOf(this.l, hover.sector)); fx.icon('sign-' + tool.id, new THREE.Vector3(q.x, 0.13, q.z), { size: 0.86 * k, flat: true }) }
    if (tool.type === 'master') { const h = city.at(hover); if (h) fx.icon(`level-${Math.min(3, h.level + 1)}`, city.over(h, 1.05), { y: 20, size: 58 * k, top: true }) }
    // Кого запустит: золотая дуга со стрелкой, штрихи бегут туда, куда уйдёт запуск.
    if (top) for (const uid of p.launches) { const h = city.houses.get(uid); if (h && uid !== p.uid) fx.link(top, city.over(h, 0.95), { width: 13, head: k, color: GOLD, flow: this.time * 1.5 }) }
  }
}
