import * as THREE from 'three'
import type { Aim } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import { sectorsUnderArch } from '../content/rules.ts'
import type { Layout } from './layout.ts'
import { east } from './night.ts'

const TAU = Math.PI * 2

/**
 * Блюдо: земля, город, стрелка и башня. Под аркой оно поворачивается целиком.
 * Угол один на всю сцену и лежит в Layout.spin, поэтому таблички, дуги и медальоны едут вместе с домами сами.
 */
export class Dish {
  readonly root = new THREE.Group()
  /** Город держат рукой: сам он никуда не едет. */
  held = false
  /** Где город стоит по правилам и куда сейчас едет. */
  private home = 0; private goal = 0; private speed = 0
  /** Сколько секторов встаёт под арку разом. */
  private readonly wide: number
  private readonly l: Layout
  private readonly turned: () => void
  constructor(l: Layout, turned: () => void) { this.l = l; this.turned = turned; this.wide = sectorsUnderArch(l.sectors) }

  /** Первый из секторов, которые встают под арку вместе с этим. */
  first(sector: number) { return sector - (sector % this.wide) }
  private put(spin: number) {
    this.l.spin = spin
    this.root.rotation.y = -spin
    east.value.set(Math.cos(spin), Math.sin(spin))
    this.turned()
  }
  /** Где середина сектора, если город стоит на месте: от нуля у арки до полного круга по ходу стрелки. */
  private far(sector: number) { return ((((this.first(sector) + this.wide / 2) * this.l.step + this.home) % TAU) + TAU) % TAU }
  /** С какой стороны от арки сектор. У нижнего решает мышь. */
  side(sector: number, right: boolean): Aim['side'] { const a = this.far(sector); return Math.abs(a - Math.PI) < 0.01 ? (right ? 'right' : 'left') : a < Math.PI ? 'right' : 'left' }
  /** На сколько повернётся город, чтобы сектор встал под арку: левый едет по ходу стрелки, правый против. */
  private way({ sector, side }: Aim) { const a = this.far(sector); return side === 'left' ? TAU - a : -a }

  /** Привести к состоянию. under: чей сектор под аркой. jump: сразу, без движения. */
  seat(under: number | null, jump: boolean) {
    const to = under === null ? 0 : -(under + this.wide / 2) * this.l.step
    this.home = this.goal = to + Math.round((this.home - to) / TAU) * TAU
    this.held = false
    if (jump) { this.speed = 0; this.put(this.home) }
  }
  /** Поворот засчитан: сектор встаёт под арку. */
  spun(aim: Aim) { this.home += this.way(aim); this.goal = this.home; this.held = false }
  /** Клавиши подтянули сектор к арке, но ход ещё не засчитан. null: город возвращается. */
  lean(aim: Aim | null) { if (!this.held) this.goal = this.home + (aim ? this.way(aim) : 0) }
  /**
   * Город тянут рукой на raw радиан. Отпустить можно только там, где сектор возьмёт бонус: возле такого места город прилипает к арке.
   * Возвращает сектор, который встанет под арку, если отпустить сейчас.
   */
  drag(raw: number, stops: readonly Aim[]): Aim | null {
    const { step } = this.l, ways = stops.map((aim) => ({ aim: { sector: aim.sector, side: aim.side }, by: this.way(aim) })), all = [0, ...ways.map((w) => w.by)]
    const by = Math.max(Math.min(...all) - step * 0.3, Math.min(Math.max(...all) + step * 0.3, raw))
    const near = ways.filter((w) => w.by * by > 0).sort((a, b) => Math.abs(a.by - by) - Math.abs(b.by - by))[0], aim = near && Math.abs(by) > Math.abs(near.by) / 2 ? near : null
    const to = aim?.by ?? 0, grip = Math.min(step, Math.abs(near?.by ?? step)) / 2, rest = (by - to) / grip
    this.held = true
    this.put(Math.abs(rest) < 1 ? this.home + to + Math.sign(rest) * Math.abs(rest) ** 2.2 * grip : this.home + by)
    return aim?.aim ?? null
  }
  release() { this.held = false; this.speed = 0 }

  /** true, пока город едет. Встаёт с маленьким перелётом, как барабан часов. */
  update(dt: number): boolean {
    if (this.held || this.l.spin === this.goal) return false
    let at = this.l.spin
    for (let left = dt; left > 0; left -= 0.012) { const d = Math.min(left, 0.012); this.speed += ((this.goal - at) * 95 - this.speed * 15.5) * d; at += this.speed * d }
    if (settings.calm || (Math.abs(this.goal - at) < 0.0015 && Math.abs(this.speed) < 0.02)) { at = this.goal; this.speed = 0 }
    this.put(at)
    return true
  }
}
