import * as THREE from 'three'
import { settings } from '../app/settings.ts'
import { buildings } from '../content/buildings.ts'
import type { Building, BuildingDef, Cell, RunState } from '../core/types.ts'
import type { Fx } from './fx.ts'
import { brass, marksOf, noise, plots, type Marks } from './ground.ts'
import { angleOf, FIRST, fitOf, polar, radiusOf, slotOf, type Layout } from './layout.ts'
import { shared, skin, toy, type Models, type Part, type Skin } from './models.ts'
import { ease } from './motion.ts'
import { night } from './night.ts'
import { trim } from './trim.ts'

const vents = new Map<string, THREE.Vector3 | null>()
const tone = new THREE.Color(), spot = new THREE.Vector3()
const defs = new Map<string, BuildingDef>(buildings.map((b) => [b.id, b]))
/** Свет гильдии: им вспыхивает здание и круг у его основания. */
const LIGHT: Record<string, string> = { bakers: '#ff8a52', ringers: '#c08bff', clockmakers: '#4fe3d6', gardeners: '#a8e65a', lunatics: '#ffe48a', smugglers: '#ffb25a', alchemists: '#ff86c8', ghosts: '#b8fff0' }
export const lightOf = (id: string) => LIGHT[defs.get(id)?.guild ?? ''] ?? '#8fb4ff'
export const kindOf = (id: string) => defs.get(id)?.kind

/** Чья сила зависит от роста: у них число видно всегда, у прочих садов только рядом с садовниками. */
const growing = new Set(buildings.filter((b) => JSON.stringify(b.effects).includes('"growth"')).map((b) => b.id))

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
  /** Яркость окон с поправкой на их площадь: большая луна не должна слепить. 0, если светить нечему. */
  lit: number
  /** Кант и флажок уровня. */
  trim: { level: number; node: THREE.Mesh | null }
}

interface Ring {
  group: THREE.Group
  /** На сколько кольцо сейчас повёрнуто глазами относительно своих участков. Само докатывается до нуля. */
  offset: number
  /** На сколько секторов его повернули правила: в астрономических часах кольца ходят сами. Земля под домами крутится вместе с ними. */
  turn: number
  /** Приподнято, пока город тянут рукой: сейчас и куда едет. */
  lift: number; rise: number
  /** Подсветка участков: сейчас и к чему идёт. */
  marks: Marks; goals: Marks
  /** Латунные кнопки пустых участков. */
  buttons: THREE.InstancedMesh
}
const button = shared(new THREE.LatheGeometry([[0.17, 0], [0.17, 0.025], [0.13, 0.045], [0.125, 0.035], [0.1, 0.035], [0.085, 0.07], [0.045, 0.092], [0, 0.098]].map(([x, y]) => new THREE.Vector2(x, y)), 24))

/** Зелень и камни по краям участков. Места не зависят от застройки: дом встаёт в середину и ничего не сдвигает. */
function yard(l: Layout, ring: number, models: Models, group: THREE.Group) {
  const r0 = l.inner + ring * l.depth + 0.12, r1 = r0 + l.depth - 0.24, home = polar(radiusOf(l, ring), l.step / 2), clear = 0.4 * fitOf(l, ring)
  const sorts = [['tree', 0.2], ['bush', 0.15], ['stone', 0.12]] as const, list: THREE.Matrix4[][] = [[], [], []], at = new THREE.Object3D()
  for (let s = 0; s < l.sectors; s++) {
    const done: { x: number; z: number; r: number }[] = [], seed = ring * 1000 + s * 37
    for (let i = 0; i < 60 && done.length < 6; i++) {
      const pick = noise(seed + i * 3.3), k = pick < 0.5 ? 0 : pick < 0.86 ? 1 : 2, size = 1 + noise(seed + i * 5.1) * 0.45, r = sorts[k]![1] * size * 0.8
      const far = r0 + r + noise(seed + i * 7.7) * (r1 - r0 - r * 2), side = (noise(seed + i * 9.1) - 0.5) * (l.step - (0.26 + r * 2) / far), p = polar(far, l.step / 2 + side)
      if (Math.hypot(p.x - home.x, p.z - home.z) < clear + r || done.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < q.r + r)) continue
      done.push({ ...p, r })
      const spot = polar(far, (s + 0.5) * l.step + side)
      at.position.set(spot.x, 0.05, spot.z); at.rotation.y = pick * 40; at.scale.setScalar(size); at.updateMatrix()
      list[k]!.push(at.matrix.clone())
    }
  }
  sorts.forEach(([name], k) => {
    const shape = models.shape(name), spots = list[k]!
    if (!shape || !spots.length) return
    const m = new THREE.InstancedMesh(shape, toy.material, spots.length)
    spots.forEach((x, i) => m.setMatrixAt(i, x))
    m.castShadow = m.receiveShadow = true; m.renderOrder = FIRST.models
    group.add(m)
  })
}

/** Кольца и дома на них. */
export class City {
  readonly root = new THREE.Group()
  readonly rings: Ring[] = []
  /** Краска секторов под знаками. Знаки лежат на циферблате и вместе с кольцом не едут. */
  readonly tints: Marks
  readonly houses = new Map<number, House>()
  readonly l: Layout
  /** Яркость окон всего города: растёт вместе со звоном. */
  lamps = 2
  private lampsNow = 2
  private readonly models: Models
  private readonly box = new THREE.Box3()

  constructor(l: Layout, models: Models) {
    this.l = l; this.models = models; this.tints = marksOf(l.sectors)
    for (let r = 0; r < l.rings; r++) {
      const group = new THREE.Group(), marks = marksOf(l.sectors), buttons = new THREE.InstancedMesh(button, brass, l.sectors)
      buttons.castShadow = buttons.receiveShadow = true; buttons.renderOrder = FIRST.models
      group.add(plots(l, r, marks, this.tints), buttons)
      yard(l, r, models, group)
      this.root.add(group)
      this.rings.push({ group, offset: 0, turn: 0, lift: 0, rise: 0, marks, goals: marksOf(l.sectors), buttons })
    }
  }

  /** Номер участка на самом кольце: он едет вместе с землёй. */
  private slot(c: Cell) { const n = this.l.sectors; return (((c.sector - this.rings[c.ring]!.turn) % n) + n) % n }
  /** Подсветить участок. power 0 гасит. */
  mark(c: Cell, color: THREE.ColorRepresentation, power: number) {
    const g = this.rings[c.ring]!.goals[this.slot(c)]!, k = tone.set(color)
    g.set(k.r, k.g, k.b, power)
  }
  unmark() { for (const r of this.rings) for (const g of r.goals) g.w = 0 }
  /** Кнопки лежат только на пустых участках. */
  private vacant() {
    const at = new THREE.Object3D()
    this.rings.forEach((ring, r) => {
      const taken = new Set([...this.houses.values()].filter((h) => h.ring === r).map((h) => this.slot(h)))
      for (let s = 0; s < this.l.sectors; s++) { const p = polar(radiusOf(this.l, r), slotOf(this.l, s)); at.position.set(p.x, 0.06, p.z); at.scale.setScalar(taken.has(s) ? 0 : 1); at.updateMatrix(); ring.buttons.setMatrixAt(s, at.matrix) }
      ring.buttons.instanceMatrix.needsUpdate = true
    })
  }

  /** Привести дома к состоянию без движения. Если кольцо целиком сдвинуто (отмена поворота), земля едет вместе с домами. */
  sync(run: RunState) {
    const seen = new Set<number>(), n = this.l.sectors
    run.rings.forEach((ring, r) => {
      const steps = new Set(ring.flatMap((b, s) => { const h = b && this.houses.get(b.uid); return h && h.ring === r && h.id === b.id ? [(s - h.sector + n) % n] : [] })), by = steps.size === 1 ? [...steps][0]! : 0
      if (by) this.shift(r, by > n / 2 ? by - n : by)
    })
    run.rings.forEach((ring, r) => ring.forEach((b, s) => { if (b) { seen.add(b.uid); this.put(b, { ring: r, sector: s }) } }))
    for (const uid of [...this.houses.keys()]) if (!seen.has(uid)) this.remove(uid)
    this.vacant()
  }
  clear() { for (const uid of [...this.houses.keys()]) this.remove(uid); this.rings.forEach((r, i) => { r.turn = 0; this.turn(i, 0) }) }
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
        height: this.box.setFromObject(body).max.y, hop: null, pop: null, flash: 0, kick: 0, lit: this.models.lit(b.id), trim: { level: 0, node: null },
        parts: body.children.filter((n) => n.userData.part).map((node) => ({ node, part: node.userData.part as Part, rest: node.rotation.clone(), speed: 0, swing: 0 })),
      }
      this.houses.set(b.uid, h)
    }
    h.level = b.level; h.growth = b.growth; h.hidden = !!b.hidden
    this.place(h, at)
    this.veil(h)
    this.pose(h, 0)
    this.vacant()
    return h
  }
  /** Спрятанное здание занимает участок, поэтому не исчезает, а стоит бледной тенью. */
  veil(h: House) {
    const m = h.skin.material
    // Привидение тоже просвечивает, но заметно: оно работает.
    const pale = h.hidden || h.id === 'ghost', opacity = h.hidden ? 0.3 : 0.75
    if (m.transparent === pale && (!pale || m.opacity === opacity)) return
    m.transparent = pale; m.opacity = pale ? opacity : 1; m.needsUpdate = true
    h.body.traverse((o) => { o.castShadow = !h.hidden })
  }
  place(h: House, at: Cell) {
    const ring = this.rings[at.ring]!
    if (h.ring !== at.ring) ring.group.add(h.root)
    h.ring = at.ring; h.sector = at.sector
    const p = polar(radiusOf(this.l, at.ring), slotOf(this.l, at.sector - ring.turn))
    h.size = fitOf(this.l, at.ring) * (0.95 + h.level * 0.05)
    h.root.position.set(p.x, 0.06, p.z)
    h.root.scale.setScalar(h.size)
    this.face(h)
    if (h.trim.level !== h.level) {
      h.trim.node?.removeFromParent()
      const node = trim(h.level, lightOf(h.id)), c = tone.set(lightOf(h.id))
      if (node) h.root.add(node)
      h.trim = { level: h.level, node }
      // Мастерство: окна горят цветом гильдии.
      h.skin.tint.set(c.r, c.g, c.b, h.level > 2 ? 0.55 : 0)
    }
  }
  remove(uid: number) { const h = this.houses.get(uid); if (h) { h.root.removeFromParent(); h.skin.material.dispose(); this.houses.delete(uid); this.vacant() } }

  /** Дома всё время смотрят на игрока, как бы ни повернулись их кольцо и весь город. */
  private face(h: House) { h.root.rotation.y = this.l.spin - this.rings[h.ring]!.group.rotation.y }
  /** Город повернули внутри часов. */
  spun() { for (const h of this.houses.values()) this.face(h) }
  /** Повернуть кольцо глазами. */
  turn(ring: number, offset: number) {
    const r = this.rings[ring]!
    r.offset = offset
    r.group.rotation.y = -offset - r.turn * this.l.step
    for (const h of this.houses.values()) if (h.ring === ring) this.face(h)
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
  /** То же место, но когда кольцо докатится. */
  rest(c: Cell, y: number) { const p = polar(radiusOf(this.l, c.ring), angleOf(this.l, c.sector)); return new THREE.Vector3(p.x, y, p.z) }
  /** Стоит ли участок сейчас на левой, ночной половине. */
  west(c: Cell) { return Math.sin(angleOf(this.l, c.sector) + (this.rings[c.ring]?.offset ?? 0)) < 0 }
  /** Точка над домом: part это доля его высоты. */
  over(h: House, part = 1, out = new THREE.Vector3()) { return this.point(h, 0.06 + h.height * h.size * part + h.body.position.y * h.size, out) }

  /** Верх трубы в координатах модели. */
  vent(h: House) { let v = vents.get(h.id); if (v === undefined) vents.set(h.id, (v = this.models.top(h.id))); return v }
  /** Рост садов: число с ростком. all: в забеге есть садовники. */
  growths(fx: Fx, all: boolean) {
    for (const h of this.houses.values()) if (h.growth > 0 && !h.hidden && (all || growing.has(h.id))) {
      // Число прижато к самому саду справа внизу: перед ним стоит соседний дом, и там оно казалось бы чужим.
      const p = this.point(h, 0.12, spot), text = String(h.growth), x = 26 * h.size
      fx.icon('growth', p.setZ(p.z + 0.12 * h.size), { x: x - 11, y: 2, size: 25, top: true })
      fx.text(text, p, { x: x + 2, y: 0, size: 16, color: '#d6ff9a', top: true }, 0)
    }
  }
  /** Мягкая тень под каждым домом и тёплое пятно там, где горят окна. */
  warm(fx: Fx) {
    for (const h of this.houses.values()) if (!h.hidden) fx.ring(this.point(h, 0.06, spot), 0.72 * h.size, { color: '#0a0f1c', band: 0, fill: 0.62, light: 0, y: spot.y + 0.033 })
    for (const h of this.houses.values()) if (h.lit && !h.hidden) fx.ring(this.point(h, 0.06, spot).setZ(spot.z + 0.22 * h.size), 0.78 * h.size, { color: '#ffa94d', fill: 0.42, band: 0, alpha: Math.min(1, h.skin.lamp.value * 0.3) })
  }

  // ── движение ──

  jump(h: House, high: number, time = 0.34) {
    // Здание ещё в воздухе: новый прыжок начинается с той же высоты, без рывка.
    const y = h.body.position.y, t = y > 0 && y < high ? (Math.asin(y / high) / Math.PI) * time : 0
    h.hop = settings.calm ? null : { t, time, high }
  }
  light(h: House, flash = 1, kick = 1) { h.flash = Math.max(h.flash, flash); h.kick = Math.max(h.kick, kick) }
  grow(h: House, from: number, to = 1, time = 0.36, end?: () => void, delay = 0) { h.pop = { t: -delay, time: settings.calm ? 0.01 : time, from, to, end } }
  /** Подвижные части отзываются на срабатывание. */
  stir(h: House, k = 1) { for (const p of h.parts) { if (p.part.move === 'spin') p.speed = Math.max(p.speed, 9 * k); else p.swing = Math.max(p.swing, k) } }

  /** Такт механизма в покое, от 1 до 0: маятники чуть качаются и сразу замирают. */
  breath = 0
  /** Крылья и колёса поворачиваются вместе с шестернями. */
  idle(turn: number) { for (const h of this.houses.values()) for (const p of h.parts) if (p.part.move === 'spin') p.node.rotation[p.part.axis] += turn * 1.4 }

  /** Возвращает false, когда всё успокоилось. */
  update(dt: number, time: number): boolean {
    let busy = Math.abs(this.lamps - this.lampsNow) > 0.004
    this.lampsNow += (this.lamps - this.lampsNow) * (1 - Math.exp(-dt * 7))
    const soon = 1 - Math.exp(-dt * 16)
    for (const [i, r] of this.rings.entries()) {
      if (r.offset) { this.turn(i, settings.calm || Math.abs(r.offset) < 0.002 ? 0 : r.offset * Math.exp(-dt * 15)); busy = true }
      if (Math.abs(r.rise - r.lift) > 0.0005) { r.lift += (r.rise - r.lift) * soon; r.group.position.y = r.lift; busy = true }
      r.goals.forEach((g, i) => { const m = r.marks[i]!; if (Math.abs(g.w - m.w) > 0.004) busy = true; if (g.w > 0) { m.x = g.x; m.y = g.y; m.z = g.z } m.w += (g.w - m.w) * soon })
    }
    for (const h of this.houses.values()) {
      if (h.hop) { h.hop.t += dt; if (h.hop.t > h.hop.time * 1.55) h.hop = null }
      if (h.pop) { h.pop.t += dt; if (h.pop.t >= h.pop.time) { const { end } = h.pop; h.body.scale.setScalar(h.pop.to); h.pop = null; end?.() } }
      h.flash = h.flash < 0.01 ? 0 : h.flash * Math.exp(-dt * 9)
      h.kick = h.kick < 0.01 ? 0 : h.kick * Math.exp(-dt * 6)
      for (const p of h.parts) { p.speed = p.speed < 0.05 ? 0 : p.speed * Math.exp(-dt * 1.6); p.swing = p.swing < 0.01 ? 0 : p.swing * Math.exp(-dt * 1.5); if (p.speed || p.swing) busy = true }
      if (h.hop || h.pop || h.flash || h.kick) busy = true
      this.pose(h, dt, time)
    }
    return busy
  }
  private pose(h: House, dt: number, time = 0) {
    let y = 0, tall = 1, wide = 1
    if (h.hop) {
      const t = h.hop.t / h.hop.time
      // Сначала вытянулось в полёте, потом присело при посадке.
      if (t < 1) { const s = Math.sin(t * Math.PI); y = s * h.hop.high; tall = 1 + s * 0.13; wide = 1 - s * 0.07 }
      else { const s = Math.sin(((t - 1) / 0.55) * Math.PI); tall = 1 - s * 0.15; wide = 1 + s * 0.09 }
    }
    const p = h.pop, k = p ? Math.max(0, p.t / p.time) : 1, grow = p ? p.from + (p.to - p.from) * (p.to > p.from ? ease.back(k) : ease.in(k)) : 1
    h.body.position.y = y
    h.body.scale.set(wide * grow, tall * grow, wide * grow)
    h.trim.node?.scale.setScalar(grow)
    h.skin.flash.w = h.flash
    h.skin.lamp.value = h.hidden ? 0.1 : (this.lampsNow * (night.value ? (this.west(h) ? 1.35 : 0.45) : 1) + h.kick * 1.3) * (h.lit || 1)
    for (const p of h.parts) {
      const { axis, move, amount } = p.part
      if (move === 'spin') p.node.rotation[axis] += p.speed * dt
      else p.node.rotation[axis] = p.rest[axis] + Math.sin(time * 9) * Math.max(p.swing, this.breath * 0.25) * THREE.MathUtils.degToRad(amount)
    }
  }
  /** Цвет вспышки: свет гильдии или особый. */
  color(h: House, color = lightOf(h.id)) { const c = new THREE.Color(color); h.skin.flash.set(c.r, c.g, c.b, h.skin.flash.w) }
}
