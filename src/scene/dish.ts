import * as THREE from 'three'
import { settings } from '../app/settings.ts'
import { sectorsUnderArch } from '../content/rules.ts'
import type { Layout } from './layout.ts'

const TAU = Math.PI * 2

/**
 * Блюдо с городом: земля, дома, знаки. Оно крутится внутри часов, а обод, арки, стрелка и башня стоят.
 * Угол один на всю сцену и лежит в Layout.spin, поэтому таблички и дуги едут вместе с домами сами.
 */
export class Dish {
  readonly root = new THREE.Group()
  /** Город держат рукой: сам он никуда не едет. */
  held = false
  /** Куда город едет и как быстро. */
  private goal = 0; private speed = 0
  /** Где он стоял, когда его взяли в руку. */
  private from = 0
  /** Шаг поворота: ширина арки. */
  private readonly wide: number
  private readonly l: Layout
  private readonly turned: () => void
  constructor(l: Layout, turned: () => void) { this.l = l; this.turned = turned; this.wide = sectorsUnderArch(l.sectors) }

  private put(spin: number) { this.l.spin = spin; this.root.rotation.y = -spin; this.turned() }
  /** Город встаёт сектором 0 на место to: едет короткой дорогой. jump: сразу, без движения. */
  seat(to: number, jump = false) {
    const angle = to * this.l.step
    this.goal = angle + Math.round(((this.held ? this.l.spin : this.goal) - angle) / TAU) * TAU
    this.held = false
    if (jump) { this.speed = 0; this.put(this.goal) }
  }
  /** Город тянут рукой: на raw радиан от места, где взяли. Возле каждого шага он прилипает. Возвращает место, на котором встанет сектор 0, если отпустить сейчас. */
  drag(raw: number): number {
    if (!this.held) { this.held = true; this.from = this.l.spin; this.speed = 0 }
    const { step, sectors } = this.l, notch = step * this.wide, angle = this.from + raw, k = Math.round(angle / notch), rest = (angle - k * notch) / (notch / 2)
    this.put(k * notch + Math.sign(rest) * Math.abs(rest) ** 2.2 * (notch / 2))
    return (((k * this.wide) % sectors) + sectors) % sectors
  }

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
