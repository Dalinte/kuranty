import * as THREE from 'three'
import type { View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import type { BuildingId, Cell } from '../core/types.ts'
import { Chain } from './chain.ts'
import type { City } from './city.ts'
import type { Fx } from './fx.ts'
import { angleOf, fitOf, polar, RAIL, type Layout } from './layout.ts'
import { skin, type Models } from './models.ts'

// Ответы до щелчка: куда можно поставить, кого это запустит, чей доход изменится. Весь путь оборота по Tab рисует chain.ts.
// Ничего не считает: берёт готовое из view.preview и view.forecast.

const GOLD = '#ffcf70', GOOD = '#7dff9a', BAD = '#ff4d6d', PALE = '#fff0c4'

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
  /** Что было в руке в прошлый раз: отказ показываем один раз на нажатие. */
  private tried: View['tool'] = null
  private readonly chain: Chain
  /** Время с последней перемены: всё проявляется, а не вспыхивает. */
  private age = 0; private time = 0
  private shown = 0

  constructor(l: Layout, city: City, fx: Fx, models: Models) {
    this.l = l; this.city = city; this.fx = fx; this.models = models
    this.gate = new THREE.Mesh(new THREE.RingGeometry(4.99, 5.72, 24, 1, Math.PI / 2 - l.step / 2, l.step).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    this.gate.position.y = 0.11; this.gate.renderOrder = 4; this.gate.visible = false
    this.look.flash.set(1, 0.86, 0.5, 0.12); this.look.lamp.value = 2
    this.root.add(this.gate)
    this.chain = new Chain(l, city, fx, (uid, at, part) => this.point(uid, at, part))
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

  /** Новый вид: переставить призрак и подсветку участков. */
  sync(view: View) {
    this.view = view; this.age = 0
    const { city, l } = this, { tool, hover, preview: p } = view, build = tool?.type === 'build' || tool?.type === 'blueprint' ? tool : null
    city.unmark()
    this.ghost?.removeFromParent(); this.ghost = null
    this.gate.visible = false
    // Кольцо под рукой приподнято: видно, что его можно взять.
    const free = !view.playing && view.run?.phase === 'build'
    for (const [r, ring] of city.rings.entries()) {
      const mine = tool?.type === 'ring' && tool.ring === r, near = !tool && !view.chain && view.hoverRing === r
      ring.rise = !free ? 0 : mine ? 0.11 : near ? 0.075 : 0
      // Какое кольцо повернут Q и E: по краям его участков бежит едва заметный свет.
      if (free && near) for (let sector = 0; sector < l.sectors; sector++) city.mark({ ring: r, sector }, PALE, 0.13)
      // Клавиши крутят кольцо без руки на нём: оно само доезжает до сектора, а без витков дёргается и остаётся на месте.
      if (!mine) ring.goal = 0
      else if (p?.ok !== false) ring.goal = tool.steps * l.step
      else if (tool !== this.tried && !ring.held) city.turn(r, ring.offset + Math.sign(tool.steps) * l.step * 0.25)
    }
    this.tried = tool
    if (view.playing || !view.run) return
    // Шестерня может разрешить любой сектор: тогда часы своего времени не навязывают.
    const only = tool?.type === 'build' ? (view.allowed.every((c) => c.sector === tool.sector) ? tool.sector : null) : tool?.type === 'sign' ? hover?.sector ?? null : null
    if (only !== null) { this.gate.visible = true; this.gate.rotation.y = -angleOf(l, only) }
    if (!tool || tool.type === 'ring') { if (hover && !tool && city.at(hover)) city.mark(hover, PALE, 0.3); return }
    const color = tool.type === 'demolish' ? BAD : GOLD
    if (tool.type === 'sign') { if (hover) for (let ring = 0; ring < l.rings; ring++) city.mark({ ring, sector: hover.sector }, GOLD, 0.6) }
    else for (const c of view.allowed) city.mark(c, color, only !== null ? 0.55 : tool.type === 'demolish' ? 0.22 : 0.3)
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
    ;(this.gate.material as THREE.MeshBasicMaterial).opacity = Math.min(1, this.age * 6) * 0.2
    const flows = !settings.calm && (!!on || (!!v && !v.playing && !!v.preview?.ok && v.preview.launches.length > 0 && !!v.tool))
    return this.age < 0.4 || flows || this.shown !== on
  }
  /** Насколько виден путь по Tab. */
  get dim() { return this.shown }
  /** Насколько притушить город под ним: чем больше зданий, тем темнее. */
  get mood() { return this.shown * (this.chain.late ? 1.2 : 0.85) }

  draw() {
    const v = this.view
    if (!v?.run || v.playing) return
    const f = v.preview?.ok ? v.preview.forecast : v.forecast
    if (!this.shown) this.drawTry(v)
    else if (f) this.chain.draw(f, this.shown, this.time, v.hover)
  }

  private drawTry(v: View) {
    const { fx, city } = this, { tool, hover, preview: p } = v, k = Math.min(1, this.age * 7)
    if (!tool || !p) return
    if (!p.ok) { if (hover && tool.type !== 'ring') fx.icon('forbid', city.point(hover, 0.5), { size: 46 * k, top: true, alpha: 0.95 }); return }
    // Чей доход изменится: основание зелёное или красное и сколько монет. Туман это прячет.
    const gains = p.forecast.hidden ? [] : Object.entries(p.gains).map(([uid, n]): [number, number] => [Number(uid), n]).filter(([uid, n]) => n && uid !== p.uid && city.houses.has(uid))
    for (const [uid, n] of gains) { const h = city.houses.get(uid)!, at = city.point(h); fx.ring(at, 0.62 * h.size, { color: n > 0 ? GOOD : BAD, alpha: 0.8 * k, band: 0.09, fill: 0.3 }) }
    if (tool.type === 'ring') return this.sums(gains, k)
    if (!hover) return
    const home = city.point(hover, 0.14), top = p.uid === null ? null : this.point(p.uid, hover, 0.95)
    if (tool.type === 'build' || tool.type === 'blueprint') {
      const old = city.at(hover), size = fitOf(this.l, hover.ring)
      // Дом ещё в руке: висит над участком, под ним тень и золотой круг.
      if (!old) fx.ring(home, 0.56 * size, { color: '#0a0f1c', alpha: 0.75 * k, band: 0, fill: 0.7, light: 0, y: 0.094 })
      fx.ring(home, 0.6 * size, { color: GOLD, alpha: 0.9 * k, band: 0.08, y: 0.1 })
      if (old) fx.icon(`level-${Math.min(3, old.level + 1)}`, city.over(old, 1.05), { y: 20, size: 58 * k, top: true })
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
    this.sums(gains, k)
  }
  private sums(gains: [number, number][], k: number) {
    for (const [uid, n] of gains.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 12)) this.fx.text((n > 0 ? '+' : '−') + Math.abs(n), this.city.point(this.city.houses.get(uid)!, 0.1), { y: -26, size: 17, color: n > 0 ? '#b8ffc6' : '#ff9db0', top: true, alpha: k })
  }
}
