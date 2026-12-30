import * as THREE from 'three'
import type { Aim, Game } from '../app/contract.ts'
import type { Cell } from '../core/types.ts'
import type { City } from './city.ts'
import type { Dish } from './dish.ts'
import { BEZEL, sectorAt, spotOf } from './layout.ts'
import type { Stage } from './stage.ts'

const TAU = Math.PI * 2
const wrap = (a: number) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI
/** Сколько миллисекунд после постройки щелчок ещё не крутит город: второй щелчок подряд это привычка, а не решение. */
const REST = 450

/** Мышь на циферблате: наведение, щелчок и поворот города рукой. Город прилипает к арке там, где сектор возьмёт бонус. */
export class Mouse {
  /** Город тянут: где была рука и на сколько она его увела. */
  private hand: { last: number; raw: number; moved: boolean; x: number; y: number } | null = null
  private readonly ray = new THREE.Raycaster()
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06)
  private readonly point = new THREE.Vector3()
  private readonly stage: Stage
  private readonly game: Game
  private readonly town: () => { city: City; dish: Dish } | null
  private used = -REST
  /** tell: предметы сцены рассказывают о себе. sector: под мышью обод, а не участок. true, если рассказали. */
  private readonly on: { wake(): void; tell(at: { x: number; y: number } | null, sector: number | null): boolean }

  constructor(stage: Stage, game: Game, town: Mouse['town'], on: Mouse['on']) {
    this.stage = stage; this.game = game; this.town = town; this.on = on
    const c = stage.canvas
    c.addEventListener('pointermove', this.move)
    c.addEventListener('pointerdown', this.down)
    c.addEventListener('pointerup', this.up)
    c.addEventListener('pointercancel', this.up)
    c.addEventListener('pointerleave', () => { if (!this.hand) { game.hoverCell(null); game.aimCity(null); on.tell(null, null) } })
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
  private spot(e: PointerEvent): Cell | null {
    const city = this.town()?.city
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
    return middle ? land : house ?? land
  }
  /** Сектор обода под мышью. */
  private rim(e: PointerEvent): number | null {
    const a = this.angle(e), r = Math.hypot(this.point.x, this.point.z), city = this.town()?.city
    return a === null || !city || r < city.l.outer || r > BEZEL ? null : sectorAt(city.l, a)
  }
  private angle(e: PointerEvent): number | null {
    this.aim(e)
    const hit = this.ray.ray.intersectPlane(this.ground, this.point)
    return hit ? Math.atan2(hit.x, -hit.z) : null
  }
  /** Сектор под мышью, на участке или на ободе, и сторона, с которой он подъедет к арке. У нижнего сектора сторона та, где мышь. */
  private way(e: PointerEvent, cell: Cell | null): Aim | null {
    const dish = this.town()?.dish, sector = cell?.sector ?? this.rim(e), r = this.stage.canvas.getBoundingClientRect()
    if (!dish || sector === null) return null
    const first = dish.first(sector), side = dish.side(sector, e.clientX > r.left + r.width / 2), both = this.game.view.stops.filter((s) => s.sector === first), other = both.find((s) => s.side !== side)
    // Одна сторона ничего не прибавит, а другая прибавит: выбирать тут не из чего.
    return { sector: first, side: other && (other.diff ?? 0) > 0 && (both.find((s) => s.side === side)?.diff ?? 0) <= 0 ? other.side : side }
  }
  private turns({ sector, side }: Aim) { return this.game.view.stops.some((s) => s.sector === sector && s.side === side) }

  private move = (e: PointerEvent) => {
    const { game } = this, dish = this.town()?.dish, d = this.hand, { canvas } = this.stage
    if (d && dish) {
      const a = this.angle(e)
      if (a === null) return
      d.raw += wrap(a - d.last); d.last = a
      const { stops } = game.view
      // Крутить уже нечем: город в руку не берётся, и дрогнувшая рука остаётся щелчком.
      if (!stops.length || (!d.moved && (Math.abs(d.raw) < 0.07 || Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8))) return
      if (!d.moved) { d.moved = true; game.aimCity(null); this.on.tell(null, null) }
      game.dragCity(dish.drag(d.raw, stops))
      canvas.style.cursor = 'grabbing'
      this.on.wake()
      this.stage.invalidate()
      return
    }
    const cell = this.spot(e), v = game.view, way = this.way(e, cell), free = !v.tool && !v.playing
    game.hoverCell(cell)
    const told = free && this.on.tell({ x: e.clientX, y: e.clientY }, cell ? null : this.rim(e)), turn = free && !!way && this.turns(way)
    game.aimCity(turn ? way : null)
    canvas.style.cursor = turn || (v.tool && cell && v.allowed.some((c) => c.ring === cell.ring && c.sector === cell.sector)) ? 'pointer' : told ? 'help' : way && free && v.stops.length ? 'grab' : 'default'
  }
  private down = (e: PointerEvent) => {
    if (e.button !== 0) return
    const cell = this.spot(e), a = this.angle(e), v = this.game.view
    if (a === null || v.playing) return
    if (v.run?.phase !== 'build') { if (cell) this.game.clickCell(cell); return }
    if (!cell && this.rim(e) === null) return
    this.hand = { last: a, raw: 0, moved: false, x: e.clientX, y: e.clientY }
    this.stage.canvas.setPointerCapture(e.pointerId)
  }
  private up = (e: PointerEvent) => {
    const d = this.hand, dish = this.town()?.dish, { game } = this
    if (!d || !dish) return
    this.hand = null
    this.stage.canvas.style.cursor = ''
    // Город докатится сам: либо сектором под арку, либо обратно.
    if (d.moved) { dish.release(); game.releaseCity(); this.on.wake(); return }
    if (e.type === 'pointercancel') return
    const cell = this.spot(e), v = game.view
    if (v.tool) { this.used = e.timeStamp; if (cell) game.clickCell(cell); return }
    // Пока город ещё можно повернуть, щелчок по любому сектору отвечает: поворотом или причиной.
    const way = v.stops.length && e.timeStamp - this.used > REST ? this.way(e, cell) : null
    if (way) game.spin(way)
  }
}
