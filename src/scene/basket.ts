import * as THREE from 'three'
import { goods } from '../content/goods.ts'
import type { Basket, GoodId } from '../core/types.ts'
import type { Fx } from './fx.ts'
import type { Hand } from './hand.ts'

const ORDER = goods.map((g) => g.id)

/** Что лежит в корзине: горка товара и медальоны с числами. Число меняется, когда товар долетел, а не когда его положили. */
export class Load {
  /** Сколько по журналу и сколько из этого ещё летит. */
  private have: Basket = {}
  private air: Partial<Record<GoodId, number>> = {}
  private readonly pop: Partial<Record<GoodId, number>> = {}
  private side = 1; private rise = 1; private alpha = 0
  private readonly at = new THREE.Vector3()
  private readonly hand: Hand
  constructor(hand: Hand) { this.hand = hand }

  set(b: Basket) { this.have = b; this.air = {} }
  /** Содержимое поменялось по журналу. coming: сколько штук ещё долетит. */
  change(b: Basket, coming?: Basket) {
    this.have = b
    for (const [id, n] of Object.entries(coming ?? {}) as [GoodId, number][]) this.air[id] = (this.air[id] ?? 0) + n
  }
  /** Высыпалось: в корзине остаётся остальное. Обратная стрелка на развороте не теряет ничего. */
  drop(b: Basket) { this.have = Object.fromEntries((Object.entries(this.have) as [GoodId, number][]).map(([id, n]) => [id, Math.max(0, n - (b[id] ?? 0))])) }
  /** Долетело. */
  land(id: GoodId, n: number) { this.air[id] = Math.max(0, (this.air[id] ?? 0) - n); this.pop[id] = 1; this.hand.catch() }
  count(id: GoodId) { return Math.max(0, Math.round((this.have[id] ?? 0) - (this.air[id] ?? 0))) }

  update(dt: number): boolean {
    let busy = false
    for (const id of ORDER) { const p = this.pop[id] ?? 0; if (p > 0.01) { this.pop[id] = p * Math.exp(-dt * 9); busy = true } else this.pop[id] = 0 }
    // Подпись стоит сбоку от корзины, снаружи циферблата: так она не закрывает ни город, ни поднос.
    const a = this.hand.angle, side = Math.sin(a) > -0.01 ? 1 : -1, rise = Math.max(0, Math.cos(a)), any = ORDER.some((id) => this.count(id)) ? 1 : 0, k = 1 - Math.exp(-dt * 12)
    if (Math.abs(side - this.side) + Math.abs(rise - this.rise) + Math.abs(any - this.alpha) > 0.01) busy = true
    this.side += (side - this.side) * k; this.rise += (rise - this.rise) * k; this.alpha += (any - this.alpha) * k
    return busy
  }
  draw(fx: Fx) {
    const list = ORDER.filter((id) => this.count(id))
    if (!list.length) return
    this.hand.basket(this.at, 0.42)
    // Горка: чем больше штук, тем выше.
    const pile = list.flatMap((id) => Array<GoodId>(Math.min(5, Math.ceil(this.count(id) / 3))).fill(id)).slice(0, 9)
    pile.forEach((id, i) => { const row = i < 4 ? 0 : i < 7 ? 1 : 2, n = [4, 3, 2][row]!, col = i - [0, 4, 7][row]!; fx.icon(id, this.at, { x: (col - (Math.min(n, pile.length - [0, 4, 7][row]!) - 1) / 2) * 13, y: row * 9 - 4, size: 25, spin: ((i * 37) % 9) / 9 - 0.4, top: true }) })
    const cols = list.length > 4 ? Math.ceil(list.length / 2) : list.length, rows = Math.ceil(list.length / cols), step = 62
    const x0 = this.side * (cols * step * 0.5 + 34), y0 = 6 + this.rise * 26 + (1 - Math.abs(this.side)) * 60
    list.forEach((id, i) => {
      const r = Math.floor(i / cols), inRow = r === rows - 1 ? list.length - r * cols : cols, x = x0 + ((i % cols) - (inRow - 1) / 2) * step, y = y0 + ((rows - 1) / 2 - r) * 60
      const p = this.pop[id] ?? 0, k = 1 + p * 0.22, n = String(this.count(id)), alpha = Math.min(1, this.alpha * 1.4)
      fx.icon('disc', this.at, { x, y, size: 58 * k, top: true, alpha })
      if (p) fx.icon('glow', this.at, { x, y, size: 96, top: true, light: 1, color: '#ffd27a', alpha: p * 0.8 })
      fx.icon(id, this.at, { x, y: y + 2, size: 42 * k, top: true, alpha })
      fx.text(n, this.at, { x: x + 15, y: y - 19, size: 19 * (1 + p * 0.3), color: p > 0.2 ? '#ffe49a' : '#fff6de', top: true, alpha })
    })
  }
}
