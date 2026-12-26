import * as THREE from 'three'
import type { Game } from '../app/contract.ts'
import type { Cell } from '../core/types.ts'
import type { City } from './city.ts'
import { polar, sectorAt, spotOf } from './layout.ts'
import type { Stage } from './stage.ts'

const TAU = Math.PI * 2
const wrap = (a: number) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI

/** Мышь на циферблате: наведение, щелчок и перетаскивание кольца с прилипанием к секторам. */
export class Hands {
  /** Кольцо, которое сейчас тянут. */
  drag: { ring: number; from: number; last: number; raw: number; steps: number; moved: boolean } | null = null
  private readonly ray = new THREE.Raycaster()
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06)
  private readonly point = new THREE.Vector3()
  private readonly stage: Stage
  private readonly game: Game
  private readonly city: () => City | null

  constructor(stage: Stage, game: Game, city: () => City | null) {
    this.stage = stage; this.game = game; this.city = city
    const c = stage.canvas
    c.addEventListener('pointermove', this.move)
    c.addEventListener('pointerdown', this.down)
    c.addEventListener('pointerup', this.up)
    c.addEventListener('pointercancel', this.up)
    c.addEventListener('pointerleave', () => { if (!this.drag) { game.hoverCell(null); game.hoverRing(null) } })
    c.addEventListener('contextmenu', (e) => { e.preventDefault(); game.drop() })
  }

  /** Что под мышью: сначала сами дома (крыша важнее участка за ней), потом земля. */
  private spot(e: PointerEvent): { ring: number; angle: number; cell: Cell } | null {
    const city = this.city()
    if (!city) return null
    const r = this.stage.canvas.getBoundingClientRect()
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.stage.camera)
    const { origin, direction } = this.ray.ray
    let best = Infinity, cell: Cell | null = null
    for (const h of city.houses.values()) {
      // Дом это столбик: ближайшая точка луча к его оси.
      const p = city.point(h, 0.06, this.point), s = h.root.scale.x, top = h.height * s, rad = 0.36 * s
      for (const y of [top * 0.35, top * 0.75]) {
        const t = (p.x - origin.x) * direction.x + (p.y + y - origin.y) * direction.y + (p.z - origin.z) * direction.z
        const dx = origin.x + direction.x * t - p.x, dy = origin.y + direction.y * t - p.y - y, dz = origin.z + direction.z * t - p.z
        if (dx * dx + dz * dz < rad * rad && Math.abs(dy) < top * 0.35 && t < best) { best = t; cell = { ring: h.ring, sector: h.sector } }
      }
    }
    const hit = this.ray.ray.intersectPlane(this.ground, this.point), g = hit && spotOf(city.l, hit.x, hit.z)
    if (cell) return { ring: cell.ring, angle: g?.angle ?? 0, cell }
    return g ? { ...g, cell: { ring: g.ring, sector: sectorAt(city.l, g.angle, city.rings[g.ring]!.offset) } } : null
  }
  private angle(e: PointerEvent): number | null {
    const r = this.stage.canvas.getBoundingClientRect()
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.stage.camera)
    const hit = this.ray.ray.intersectPlane(this.ground, this.point)
    return hit ? Math.atan2(hit.x, -hit.z) : null
  }

  private move = (e: PointerEvent) => {
    const city = this.city(), d = this.drag
    if (d && city) {
      const a = this.angle(e)
      if (a === null) return
      d.raw += wrap(a - d.last); d.last = a
      if (!d.moved && Math.abs(d.raw) < Math.min(0.07, city.l.step * 0.2)) return
      d.moved = true
      const step = city.l.step
      let steps = Math.round(d.raw / step)
      if (steps !== d.steps) {
        this.game.dragRing(d.ring, steps)
        // Витков не хватило: кольцо упирается на последнем оплаченном секторе.
        if (this.game.view.preview && !this.game.view.preview.ok) { steps = d.steps; this.game.dragRing(d.ring, steps); d.raw = (steps + 0.35 * Math.sign(d.raw - steps * step)) * step }
        d.steps = steps
      }
      // Мягкое прилипание: у середины сектора кольцо идёт за рукой, у щелчка держится.
      const rest = d.raw / step - d.steps
      city.turn(d.ring, (d.steps + Math.sign(rest) * Math.abs(rest * 2) ** 2.2 / 2) * step)
      this.stage.canvas.style.cursor = 'grabbing'
      this.stage.invalidate()
      return
    }
    const s = this.spot(e), v = this.game.view
    this.game.hoverCell(s?.cell ?? null)
    this.game.hoverRing(s?.ring ?? null)
    const over = s && !v.playing && v.run?.phase === 'build'
    this.stage.canvas.style.cursor = !s ? 'default' : v.tool && v.allowed.some((c) => c.ring === s.cell.ring && c.sector === s.cell.sector) ? 'pointer' : over && !v.tool ? 'grab' : 'default'
  }
  private down = (e: PointerEvent) => {
    if (e.button !== 0) return
    const s = this.spot(e), a = this.angle(e), v = this.game.view
    if (!s || a === null || v.playing) return
    if (v.run?.phase === 'build') { this.drag = { ring: s.ring, from: a, last: a, raw: 0, steps: 0, moved: false }; this.stage.canvas.setPointerCapture(e.pointerId) }
    else this.game.clickCell(s.cell)
  }
  private up = (e: PointerEvent) => {
    const d = this.drag
    if (!d) return
    this.drag = null
    this.stage.canvas.style.cursor = ''
    if (d.moved) { if (d.steps) this.game.releaseRing(); else { this.game.dragRing(d.ring, 0); this.game.releaseRing(); this.settle(d.ring) } return }
    const s = this.spot(e)
    if (s) this.game.clickCell(s.cell)
  }
  /** Вернуть кольцо на место, если поворота не вышло. */
  settle: (ring: number) => void = () => {}
}
export { polar }
