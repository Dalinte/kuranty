import * as THREE from 'three'
import type { Game } from '../app/contract.ts'
import type { Cell } from '../core/types.ts'
import type { City } from './city.ts'
import type { Dish } from './dish.ts'
import { BEZEL, sectorAt, spotOf } from './layout.ts'
import type { Stage } from './stage.ts'

const TAU = Math.PI * 2
const wrap = (a: number) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI
/** Колесо мыши: сколько точек прокрутки на один шаг города и сколько миллисекунд между шагами. Тачпад шлёт прокрутку сплошным потоком. */
const NOTCH = 60, PAUSE = 90

/** Мышь на циферблате: наведение, щелчок по участку, поворот города рукой и колесом. Щелчок по сектору ничего не крутит: город надо потянуть. */
export class Mouse {
  /** Город тянут: где была рука и на сколько она его увела. */
  private hand: { last: number; raw: number; moved: boolean; x: number; y: number } | null = null
  private readonly ray = new THREE.Raycaster()
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06)
  private readonly point = new THREE.Vector3()
  private readonly stage: Stage
  private readonly game: Game
  private readonly town: () => { city: City; dish: Dish } | null
  private wheel = { sum: 0, at: 0 }
  /** tell: предметы сцены рассказывают о себе. sector: под мышью обод, а не участок. true, если рассказали. */
  private readonly on: { wake(): void; tell(at: { x: number; y: number } | null, sector: number | null): boolean }

  constructor(stage: Stage, game: Game, town: Mouse['town'], on: Mouse['on']) {
    this.stage = stage; this.game = game; this.town = town; this.on = on
    const c = stage.canvas
    c.addEventListener('pointermove', this.move)
    c.addEventListener('pointerdown', this.down)
    c.addEventListener('pointerup', this.up)
    c.addEventListener('pointercancel', this.up)
    c.addEventListener('pointerleave', () => { if (!this.hand) { game.hoverCell(null); on.tell(null, null) } })
    c.addEventListener('wheel', this.roll, { passive: false })
    c.addEventListener('contextmenu', (e) => { e.preventDefault(); this.hand = null; game.drop() })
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
  /** Мышь на городе или на ободе: здесь город берут в руку. */
  private grip(e: PointerEvent, cell: Cell | null) { return !!cell || this.rim(e) !== null }

  private roll = (e: WheelEvent) => {
    const { game } = this
    if (!game.view.run?.arch || e.ctrlKey) return
    e.preventDefault()
    const lines = e.deltaMode === 1 ? 24 : 1, way = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, w = this.wheel
    w.sum = Math.sign(w.sum) === Math.sign(way) ? w.sum + way * lines : way * lines
    if (Math.abs(w.sum) < NOTCH || e.timeStamp - w.at < PAUSE) return
    w.sum = 0; w.at = e.timeStamp
    game.nudge(way > 0 ? 1 : -1)
    this.on.wake()
  }
  private move = (e: PointerEvent) => {
    const { game } = this, dish = this.town()?.dish, d = this.hand, { canvas } = this.stage
    if (d && dish) {
      const a = this.angle(e)
      if (a === null) return
      d.raw += wrap(a - d.last); d.last = a
      // Дрогнувшая рука остаётся щелчком. В гололёд город не поддаётся: игра скажет почему.
      if (!d.moved && (Math.abs(d.raw) < 0.05 || Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7)) return
      if (!d.moved) {
        if (!game.view.turns) { game.nudge(1); this.hand = null; canvas.style.cursor = ''; return }
        d.moved = true; d.raw = 0; this.on.tell(null, null)
      }
      game.dragCity(dish.drag(d.raw))
      canvas.style.cursor = 'grabbing'
      this.on.wake()
      this.stage.invalidate()
      return
    }
    const cell = this.spot(e), v = game.view, free = !v.tool && !v.playing
    game.hoverCell(cell)
    const told = free && this.on.tell({ x: e.clientX, y: e.clientY }, cell ? null : this.rim(e))
    canvas.style.cursor = v.tool && cell && v.allowed.some((c) => c.ring === cell.ring && c.sector === cell.sector) ? 'pointer' : told ? 'help' : v.turns && this.grip(e, cell) ? 'grab' : 'default'
  }
  private down = (e: PointerEvent) => {
    if (e.button !== 0) return
    const cell = this.spot(e), a = this.angle(e), v = this.game.view
    if (a === null || v.playing) return
    if (v.run?.phase !== 'build') { if (cell) this.game.clickCell(cell); return }
    if (!this.grip(e, cell)) return
    this.hand = { last: a, raw: 0, moved: false, x: e.clientX, y: e.clientY }
    this.stage.canvas.setPointerCapture(e.pointerId)
  }
  private up = (e: PointerEvent) => {
    const d = this.hand, dish = this.town()?.dish, { game } = this
    if (!d || !dish) return
    this.hand = null
    this.stage.canvas.style.cursor = ''
    // Город докатится до шага сам. Сцену зовём после игры: она уже знает, где он остался.
    if (d.moved) { game.releaseCity(); dish.held = false; this.on.wake(); return }
    if (e.type === 'pointercancel') return
    const cell = this.spot(e)
    if (game.view.tool && cell) game.clickCell(cell)
  }
}
