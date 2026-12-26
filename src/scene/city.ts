import * as THREE from 'three'
import { settings } from '../app/settings.ts'
import { buildings } from '../content/buildings.ts'
import type { Building, BuildingDef, Cell, RunState } from '../core/types.ts'
import { plots } from './ground.ts'
import { angleOf, cellKey, fitOf, polar, radiusOf, type Layout } from './layout.ts'
import { skin, type Models, type Part, type Skin } from './models.ts'
import { ease } from './motion.ts'

const defs = new Map<string, BuildingDef>(buildings.map((b) => [b.id, b]))
/** Свет гильдии: им вспыхивает здание и круг у его основания. */
const LIGHT: Record<string, string> = { bakers: '#ff8a52', ringers: '#c08bff', clockmakers: '#4fe3d6', gardeners: '#a8e65a', common: '#8fb4ff' }
export const lightOf = (id: string) => LIGHT[defs.get(id)?.guild ?? 'common']!
export const kindOf = (id: string) => defs.get(id)?.kind

/** Здание на циферблате. root стоит на участке, body прыгает и сжимается, не трогая место. */
export interface House {
  uid: number; id: string; level: number; growth: number; ring: number; sector: number; hidden: boolean
  root: THREE.Group; body: THREE.Object3D; skin: Skin
  /** Высота модели и во сколько раз она увеличена на этом кольце. */
  height: number; size: number
  parts: { node: THREE.Object3D; part: Part; rest: THREE.Euler; speed: number; swing: number }[]
  /** Прыжок: сколько прошло, сколько длится, как высоко. */
  hop: { t: number; time: number; high: number } | null
  /** Появление и рост уровня: масштаб от from до обычного. */
  pop: { t: number; time: number; from: number; to: number; end?: () => void } | null
  flash: number; kick: number
}

/** Кольца и дома на них. offset: на сколько кольцо сейчас повёрнуто глазами относительно своих участков. */
export class City {
  readonly root = new THREE.Group()
  /** turn: на сколько секторов кольцо повёрнуто по правилам с начала забега. Земля под домами крутится вместе с ними. */
  readonly rings: { group: THREE.Group; offset: number; turn: number; lift: number }[] = []
  readonly houses = new Map<number, House>()
  readonly l: Layout
  /** Яркость окон всего города: растёт вместе со звоном. */
  lamps = 1
  private lampsNow = 1
  private readonly models: Models
  private readonly box = new THREE.Box3()

  constructor(l: Layout, models: Models) {
    this.l = l; this.models = models
    for (let r = 0; r < l.rings; r++) { const group = new THREE.Group(); group.add(plots(l, r)); this.root.add(group); this.rings.push({ group, offset: 0, turn: 0, lift: 0 }) }
  }

  /** Привести дома к состоянию без движения. */
  sync(run: RunState) {
    const seen = new Set<number>()
    run.rings.forEach((ring, r) => ring.forEach((b, s) => { if (b) { seen.add(b.uid); this.put(b, { ring: r, sector: s }) } }))
    for (const uid of [...this.houses.keys()]) if (!seen.has(uid)) this.remove(uid)
    this.rings.forEach((_, r) => this.turn(r, 0))
  }
  /** Оборвать все движения домов. */
  settle() {
    for (const h of this.houses.values()) {
      h.pop?.end?.()
      h.hop = h.pop = null; h.flash = h.kick = 0
      for (const p of h.parts) p.speed = p.swing = 0
      this.pose(h, 0)
    }
  }

  put(b: Building, at: Cell): House {
    let h = this.houses.get(b.uid)
    if (!h || h.id !== b.id) {
      if (h) this.remove(b.uid)
      const root = new THREE.Group(), own = skin(), body = this.models.make(b.id, own.material)
      root.add(body)
      h = {
        uid: b.uid, id: b.id, level: 0, growth: 0, ring: -1, sector: -1, hidden: false, root, body, skin: own, size: 1,
        height: this.box.setFromObject(body).max.y, hop: null, pop: null, flash: 0, kick: 0,
        parts: body.children.filter((n) => n.userData.part).map((node) => ({ node, part: node.userData.part as Part, rest: node.rotation.clone(), speed: 0, swing: 0 })),
      }
      this.houses.set(b.uid, h)
    }
    h.level = b.level; h.growth = b.growth; h.hidden = !!b.hidden
    this.place(h, at)
    h.root.visible = !h.hidden
    this.pose(h, 0)
    return h
  }
  place(h: House, at: Cell) {
    const ring = this.rings[at.ring]!
    if (h.ring !== at.ring) ring.group.add(h.root)
    h.ring = at.ring; h.sector = at.sector
    const p = polar(radiusOf(this.l, at.ring), angleOf(this.l, at.sector - ring.turn))
    h.size = fitOf(this.l, at.ring) * (0.95 + h.level * 0.05)
    h.root.position.set(p.x, 0.06, p.z)
    h.root.scale.setScalar(h.size)
    h.root.rotation.y = -ring.group.rotation.y
  }
  remove(uid: number) { const h = this.houses.get(uid); if (h) { h.root.removeFromParent(); h.skin.material.dispose(); this.houses.delete(uid) } }

  /** Повернуть кольцо глазами. Дома при этом всё время смотрят на игрока. */
  turn(ring: number, offset: number) {
    const r = this.rings[ring]!
    r.offset = offset
    r.group.rotation.y = -offset - r.turn * this.l.step
    for (const h of this.houses.values()) if (h.ring === ring) h.root.rotation.y = -r.group.rotation.y
  }
  /** Кольцо сдвинулось на сектор по правилам: участки другие, глазами всё на месте. */
  shift(ring: number, by: number) {
    const n = this.l.sectors, r = this.rings[ring]!
    for (const h of this.houses.values()) if (h.ring === ring) h.sector = (h.sector + by + n) % n
    r.turn += by
    this.turn(ring, r.offset - by * this.l.step)
  }
  at(c: Cell | null): House | undefined { if (!c) return undefined; for (const h of this.houses.values()) if (h.ring === c.ring && h.sector === c.sector) return h; return undefined }
  /** Точка участка в сцене с учётом поворота кольца. */
  point(c: Cell, y = 0.06, out = new THREE.Vector3()) {
    const p = polar(radiusOf(this.l, c.ring), angleOf(this.l, c.sector) + (this.rings[c.ring]?.offset ?? 0))
    return out.set(p.x, y + (this.rings[c.ring]?.lift ?? 0), p.z)
  }
  /** Точка над домом: part это доля его высоты. */
  over(h: House, part = 1, out = new THREE.Vector3()) { return this.point(h, 0.06 + h.height * h.size * part + h.body.position.y * h.size, out) }

  // ── движение ──

  jump(h: House, high: number, time = 0.34) {
    // Здание ещё в воздухе: новый прыжок начинается с той же высоты, без рывка.
    const y = h.body.position.y, t = y > 0 && y < high ? (Math.asin(y / high) / Math.PI) * time : 0
    h.hop = settings.calm ? null : { t, time, high }
  }
  light(h: House, flash = 1, kick = 1) { h.flash = Math.max(h.flash, flash); h.kick = Math.max(h.kick, kick) }
  grow(h: House, from: number, to = 1, time = 0.36, end?: () => void) { h.pop = { t: 0, time: settings.calm ? 0.01 : time, from, to, end } }
  /** Подвижные части отзываются на срабатывание. */
  stir(h: House, k = 1) { for (const p of h.parts) { if (p.part.move === 'spin') p.speed = Math.max(p.speed, 9 * k); else p.swing = Math.max(p.swing, k) } }

  /** Возвращает false, когда всё успокоилось. */
  update(dt: number, time: number): boolean {
    let busy = Math.abs(this.lamps - this.lampsNow) > 0.004
    this.lampsNow += (this.lamps - this.lampsNow) * (1 - Math.exp(-dt * 7))
    for (const h of this.houses.values()) {
      if (h.hop) { h.hop.t += dt; if (h.hop.t > h.hop.time * 1.55) h.hop = null }
      if (h.pop) { h.pop.t += dt; if (h.pop.t >= h.pop.time) { const { end } = h.pop; h.body.scale.setScalar(h.pop.to); h.pop = null; end?.() } }
      h.flash = h.flash < 0.01 ? 0 : h.flash * Math.exp(-dt * 7)
      h.kick = h.kick < 0.01 ? 0 : h.kick * Math.exp(-dt * 4)
      for (const p of h.parts) { p.speed = p.speed < 0.05 ? 0 : p.speed * Math.exp(-dt * 1.6); p.swing = p.swing < 0.01 ? 0 : p.swing * Math.exp(-dt * 1.5); if (p.speed || p.swing) busy = true }
      if (h.hop || h.pop || h.flash || h.kick) busy = true
      this.pose(h, dt, time)
    }
    return busy
  }
  private pose(h: House, dt: number, time = 0) {
    let y = 0, tall = 1, wide = 1
    if (h.hop) {
      const k = h.hop.t / h.hop.time
      // Сначала вытянулось в полёте, потом присело при посадке.
      if (k < 1) { const s = Math.sin(k * Math.PI); y = s * h.hop.high; tall = 1 + s * 0.13; wide = 1 - s * 0.07 }
      else { const s = Math.sin(((k - 1) / 0.55) * Math.PI); tall = 1 - s * 0.15; wide = 1 + s * 0.09 }
    }
    const grow = h.pop ? h.pop.from + (h.pop.to - h.pop.from) * (h.pop.to > h.pop.from ? ease.back(h.pop.t / h.pop.time) : ease.in(h.pop.t / h.pop.time)) : 1
    h.body.position.y = y
    h.body.scale.set(wide * grow, tall * grow, wide * grow)
    h.skin.flash.w = h.flash
    h.skin.lamp.value = this.lampsNow + h.kick * 2.2
    for (const p of h.parts) {
      const { axis, move, amount } = p.part
      if (move === 'spin') p.node.rotation[axis] += p.speed * dt
      else p.node.rotation[axis] = p.rest[axis] + Math.sin(time * 9) * p.swing * THREE.MathUtils.degToRad(amount)
    }
  }
  /** Цвет вспышки: свет гильдии или особый. */
  color(h: House, color = lightOf(h.id)) { const c = new THREE.Color(color); h.skin.flash.set(c.r, c.g, c.b, h.skin.flash.w) }
}
export { cellKey }
