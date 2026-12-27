import * as THREE from 'three'
import { goods } from '../content/goods.ts'
import type { Basket, GoodId } from '../core/types.ts'
import { num } from '../ui/dom.ts'
import type { Fx } from './fx.ts'
import type { Hand } from './hand.ts'
import { TRAY } from './layout.ts'
import { tag, widthOf, type Mark } from './tag.ts'

const ORDER = goods.map((g) => g.id)

/** Высота цифр у корзины. */
const SIZE = 23

/** Что лежит в корзине: горка товара и табличка с числами. Число меняется, когда товар долетел, а не когда его положили. */
export class Load {
  /** Сколько по журналу и сколько из этого ещё летит. */
  private have: Basket = {}
  private air: Partial<Record<GoodId, number>> = {}
  private readonly pop: Partial<Record<GoodId, number>> = {}
  private side = 1; private rise = 1; private alpha = 0
  /** Идёт показ: табличка корзины видна и пустой, иначе непонятно, куда летит товар. */
  open = false
  /** Лавка не успела продать всё: остаток вспыхивает оранжевым. */
  private left = 0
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
  remind() { this.left = 1 }
  count(id: GoodId) { return Math.max(0, Math.round((this.have[id] ?? 0) - (this.air[id] ?? 0))) }

  update(dt: number): boolean {
    let busy = this.left > 0
    this.left = Math.max(0, this.left - dt)
    for (const id of ORDER) { const p = this.pop[id] ?? 0; if (p > 0.01) { this.pop[id] = p * Math.exp(-dt * 9); busy = true } else this.pop[id] = 0 }
    // Подпись стоит сбоку от корзины и чуть ниже: сверху полоса раундов, а на уровне корзины записка урока.
    const a = this.hand.facing, side = Math.sin(a) > -0.01 ? 1 : -1, rise = Math.max(0, Math.cos(a)), any = this.open || ORDER.some((id) => this.count(id)) ? 1 : 0, k = 1 - Math.exp(-dt * 12)
    if (Math.abs(side - this.side) + Math.abs(rise - this.rise) + Math.abs(any - this.alpha) > 0.01) busy = true
    this.side += (side - this.side) * k; this.rise += (rise - this.rise) * k; this.alpha += (any - this.alpha) * k
    return busy
  }
  draw(fx: Fx) {
    const list = ORDER.filter((id) => this.count(id))
    if (!list.length && !this.open) return
    this.hand.basket(this.at, 0.5)
    // Горка: чем больше штук, тем выше.
    const pile = list.flatMap((id) => Array<GoodId>(Math.min(5, Math.ceil(this.count(id) / 3))).fill(id)).slice(0, 9)
    pile.forEach((id, i) => { const row = i < 4 ? 0 : i < 7 ? 1 : 2, n = [4, 3, 2][row]!, col = i - [0, 4, 7][row]!; fx.icon(id, this.at, { x: (col - (Math.min(n, pile.length - [0, 4, 7][row]!) - 1) / 2) * 15, y: row * 10 - 4, size: 28, spin: ((i * 37) % 9) / 9 - 0.4, top: true }) })
    // Табличка начинается с картинки корзины: игрок видит, чьи это числа.
    const warn = this.left > 0 && Math.sin(this.left * 19) > -0.3, marks = list.map((icon): Mark => ({ icon, text: num(this.count(icon)), color: warn ? '#ffab4d' : (this.pop[icon] ?? 0) > 0.2 ? '#ffe49a' : undefined }))
    if (!list.length) marks.push({ text: '0', dull: true })
    const cols = marks.length > 4 ? Math.ceil(marks.length / 2) : marks.length, rows = [[{ icon: 'basket', power: 1.5 }, ...marks.slice(0, cols)], ...(marks.length > cols ? [marks.slice(cols)] : [])], hot = Math.max(0, ...list.map((id) => this.pop[id] ?? 0)), size = SIZE * (1 + hot * 0.14)
    const w = Math.max(...rows.map((r) => widthOf(fx, r, SIZE))), x = this.side * (w / 2 + 40), here = fx.at(this.at), alpha = Math.min(1, this.alpha * 1.4)
    // Внизу круга табличка поднимается над часами на подносе: они закрыли бы числа.
    const y = Math.max(-24 + this.rise * 14 + (1 - Math.abs(this.side)) * 60, Math.abs(here.x + x - fx.wide / 2) - w / 2 < TRAY.half ? rows.length * SIZE + 6 - TRAY.top - here.y : -Infinity)
    if (hot > 0.02) fx.icon('glow', this.at, { x, y, size: 110, wide: w * 1.7, top: true, light: 1, color: '#ffd27a', alpha: hot * 0.7 })
    rows.forEach((r, i) => tag(fx, this.at, r, { x, y: y + ((rows.length - 1) / 2 - i) * SIZE * 2, size, alpha }))
  }
}
