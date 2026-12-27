import * as THREE from 'three'
import type { Game } from '../app/contract.ts'
import type { Cell } from '../core/types.ts'
import type { City } from './city.ts'
import { BEZEL, sectorAt, spotOf } from './layout.ts'
import type { Stage } from './stage.ts'

const TAU = Math.PI * 2
const wrap = (a: number) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI

/** Мышь на циферблате: наведение, щелчок и перетаскивание кольца с прилипанием к секторам. */
export class Mouse {
  /** Кольцо, которое сейчас тянут. */
  drag: { ring: number; from: number; last: number; raw: number; steps: number; moved: boolean } | null = null
  private readonly ray = new THREE.Raycaster()
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06)
  private readonly point = new THREE.Vector3()
  private readonly stage: Stage
  private readonly game: Game
  private readonly city: () => City | null

  /** Кольцо упёрлось: дрожит, пока не затихнет. */
  private stuck = 0
  /** tell: предметы обода рассказывают о себе. sector: под мышью обод, а не участок. true, если рассказали. */
  private readonly on: { wake(): void; tell(at: { x: number; y: number } | null, sector: number | null): boolean }

  constructor(stage: Stage, game: Game, city: () => City | null, on: Mouse['on']) {
    this.stage = stage; this.game = game; this.city = city; this.on = on
    const c = stage.canvas
    c.addEventListener('pointermove', this.move)
    c.addEventListener('pointerdown', this.down)
    c.addEventListener('pointerup', this.up)
    c.addEventListener('pointercancel', this.up)
    c.addEventListener('pointerleave', () => { if (!this.drag) { game.hoverCell(null); game.hoverRing(null); on.tell(null, null) } })
    c.addEventListener('contextmenu', (e) => { e.preventDefault(); game.drop() })
  }

  private aim(e: PointerEvent) {
    const r = this.stage.canvas.getBoundingClientRect()
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.stage.camera)
  }
  /** Ближний дом под лучом: столбик вокруг своей оси. only оставляет подходящие, tall это доля высоты, до которой дом ловит мышь. */
  private house(city: City, only: (c: Cell) => boolean = () => true, tall = 1.1): Cell | null {
    const { origin, direction } = this.ray.ray
    let best = Infinity, cell: Cell | null = null
    for (const h of city.houses.values()) {
      if (!only(h)) continue
      const p = city.point(h, 0.06, this.point), top = h.height * h.size, rad = 0.36 * h.size
      for (const part of [0.35, tall - 0.35]) {
        const y = top * part, t = (p.x - origin.x) * direction.x + (p.y + y - origin.y) * direction.y + (p.z - origin.z) * direction.z
        const dx = origin.x + direction.x * t - p.x, dy = origin.y + direction.y * t - p.y - y, dz = origin.z + direction.z * t - p.z
        if (dx * dx + dz * dz < rad * rad && Math.abs(dy) < top * 0.35 && t < best) { best = t; cell = { ring: h.ring, sector: h.sector } }
      }
    }
    return cell
  }
  /**
   * Что под мышью. Со свободной рукой, при сносе и у мастера игрок выбирает дом, поэтому крыша важнее участка за ней.
   * С постройкой в руке он целится в место: дома прозрачны. Исключение это здание, которое можно улучшить,
   * но и его крыша уступает середине пустого участка за ней.
   */
  private spot(e: PointerEvent): { ring: number; angle: number; cell: Cell } | null {
    const city = this.city()
    if (!city) return null
    this.aim(e)
    const { tool, allowed } = this.game.view, may = (c: Cell) => allowed.some((a) => a.ring === c.ring && a.sector === c.sector)
    const type = tool?.type, build = type === 'build' || type === 'blueprint', choose = type === 'demolish' || type === 'master'
    const house = (choose && this.house(city, may)) || (build ? this.house(city, may, 0.95) : type === 'sign' ? null : this.house(city))
    const hit = this.ray.ray.intersectPlane(this.ground, this.point), g = hit && spotOf(city.l, hit.x, hit.z)
    let land: Cell | null = g && { ring: g.ring, sector: sectorAt(city.l, g.angle, city.rings[g.ring]!.offset) }
    // Знак ложится на обод, поэтому и сам обод отвечает за свой сектор.
    if (type === 'sign' && !land) { const s = this.rim(e); if (s !== null) land = { ring: city.l.rings - 1, sector: s } }
    const middle = build && hit && land && may(land) && hit.distanceTo(city.point(land, hit.y)) < city.l.depth * 0.28
    const cell = middle ? land : house ?? land
    return cell && { ring: cell.ring, angle: g?.angle ?? 0, cell }
  }
  /** Сектор обода под мышью. */
  private rim(e: PointerEvent): number | null {
    const a = this.angle(e), r = Math.hypot(this.point.x, this.point.z), city = this.city()
    return a === null || !city || r < city.l.outer || r > BEZEL ? null : sectorAt(city.l, a)
  }
  private shake(ring: number) {
    const city = this.city()!, was = this.stuck
    this.stuck = 1
    if (was > 0) return
    this.stage.animate((dt) => {
      this.stuck -= dt * 3.4
      const d = this.drag, base = d ? (d.steps + 0.12 * Math.sign(d.raw - d.steps * city.l.step)) * city.l.step : 0
      if (this.stuck > 0 && d) { city.turn(ring, base + Math.sin(this.stuck * 38) * this.stuck * 0.022); return }
      this.stuck = 0
      return false
    })
  }
  private angle(e: PointerEvent): number | null {
    this.aim(e)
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
        if (this.game.view.preview && !this.game.view.preview.ok) { steps = d.steps; this.game.dragRing(d.ring, steps); d.raw = (steps + 0.3 * Math.sign(d.raw - steps * step)) * step; this.shake(d.ring) }
        d.steps = steps
      }
      // Мягкое прилипание: у середины сектора кольцо идёт за рукой, у щелчка держится.
      const rest = d.raw / step - d.steps
      city.rings[d.ring]!.held = true
      city.turn(d.ring, (d.steps + Math.sign(rest) * Math.abs(rest * 2) ** 2.2 / 2) * step)
      this.on.wake()
      this.stage.canvas.style.cursor = 'grabbing'
      this.stage.invalidate()
      return
    }
    const s = this.spot(e), v = this.game.view
    this.game.hoverCell(s?.cell ?? null)
    this.game.hoverRing(s?.ring ?? null)
    const over = s && !v.playing && v.run?.phase === 'build', told = !v.tool && !v.playing && this.on.tell({ x: e.clientX, y: e.clientY }, s ? null : this.rim(e))
    this.stage.canvas.style.cursor = told ? 'help' : !s ? 'default' : v.tool && v.allowed.some((c) => c.ring === s.cell.ring && c.sector === s.cell.sector) ? 'pointer' : over && !v.tool ? 'grab' : 'default'
  }
  private down = (e: PointerEvent) => {
    if (e.button !== 0) return
    const s = this.spot(e), a = this.angle(e), v = this.game.view
    if (!s || a === null || v.playing) return
    if (v.run?.phase === 'build') { this.drag = { ring: s.ring, from: a, last: a, raw: 0, steps: 0, moved: false }; this.stage.canvas.setPointerCapture(e.pointerId) }
    else this.game.clickCell(s.cell)
  }
  private up = (e: PointerEvent) => {
    const d = this.drag, city = this.city()
    if (!d || !city) return
    this.drag = null
    this.stage.canvas.style.cursor = ''
    city.rings[d.ring]!.held = false
    // Кольцо докатится само: либо к новому сектору, либо обратно.
    if (d.moved) { if (!d.steps) this.game.dragRing(d.ring, 0); this.game.releaseRing(); this.on.wake(); return }
    const s = this.spot(e)
    if (s) this.game.clickCell(s.cell)
  }
}
