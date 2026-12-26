import * as THREE from 'three'
import type { SignId } from '../core/types.ts'
import type { City } from './city.ts'
import type { Fx } from './fx.ts'
import { angleOf, polar, RAIL, type Layout } from './layout.ts'

/** Краска сектора под знаком. Незнакомый знак красит в золото. */
const TINT: Record<string, string> = { double: '#7f92ff', golden: '#ffc233', rusty: '#b0522a', booming: '#74b6ff', lavish: '#e58b3a', winding: '#d08a5c', desert: '#e6cd8c', blooming: '#f08ab0', mirrored: '#9fe0f0', lucky: '#7fd05a', solid: '#c9a98a', trade: '#ffb347', magnet: '#ff7a6a', tailwind: '#9fe8ff', hungry: '#e0803a', busy: '#c9a0ff' }

/** Эмалевые медальоны знаков на ободе и краска их секторов. */
export class Signs {
  private list: (SignId | null)[] = []
  /** Знак только что лёг или стирается: доля от нуля до единицы. */
  private readonly show: number[] = []
  private readonly l: Layout
  private readonly city: City
  constructor(l: Layout, city: City) { this.l = l; this.city = city }

  set(list: readonly (SignId | null)[]) { this.list = [...list]; list.forEach((id, s) => { this.show[s] = id ? 1 : 0; this.paint(s) }) }
  private paint(s: number) { const c = new THREE.Color(TINT[this.list[s] ?? ''] ?? '#ffcf70'); this.city.tints[s]!.set(c.r * 0.5, c.g * 0.5, c.b * 0.5, 0) }
  /** null стирает: рисунок гаснет, а краска уходит следом. */
  place(sector: number, id: SignId | null) { if (id) { this.list[sector] = id; this.show[sector] = 0.01; this.paint(sector) } else this.show[sector] = -Math.abs(this.show[sector] ?? 0) }
  at(sector: number): SignId | null { return (this.show[sector] ?? 0) > 0 ? this.list[sector] ?? null : null }

  update(dt: number): boolean {
    let busy = false
    this.list.forEach((id, s) => {
      const k = this.show[s] ?? 0
      if (k > 0 && k < 1) { this.show[s] = Math.min(1, k + dt * 3.2); busy = true } else if (k < 0) { this.show[s] = Math.min(0, k + dt * 2.5); busy = true; if (this.show[s] === 0) this.list[s] = null }
      this.city.tints[s]!.w = id ? Math.abs(this.show[s]!) * 0.62 : 0
    })
    return busy
  }
  draw(fx: Fx, dim: number) {
    const p = new THREE.Vector3()
    this.list.forEach((id, s) => {
      if (!id) return
      const q = polar(RAIL, angleOf(this.l, s)), raw = this.show[s] ?? 0, k = Math.abs(raw), size = 0.8 * (raw > 0 && raw < 1 ? 1 + Math.sin(k * Math.PI) * 0.35 : 1)
      p.set(q.x, 0.112, q.z)
      fx.icon('shade', p, { size: size * 1.5, y: -0.05, flat: true, alpha: 0.75 * k })
      fx.icon('sign-' + id, p, { size, flat: true, alpha: k, power: 1 - dim * 0.25 })
    })
  }
}
