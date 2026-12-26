import type * as THREE from 'three'
import { settings } from '../app/settings.ts'
import type { GameEvent } from '../core/types.ts'
import type { City } from './city.ts'
import type { Fx } from './fx.ts'
import { ease } from './motion.ts'
import type { Stage } from './stage.ts'

/** Первое место крупнее остальных: его видно раньше, чем прочитаешь число. high это высота таблички, digits высота цифр. */
const PLACES = [
  { metal: 'gold', glow: '#ffcf5a', high: 66, digits: 34, delay: 0.24 },
  { metal: 'silver', glow: '#dfe9f6', high: 50, digits: 25, delay: 0.12 },
  { metal: 'bronze', glow: '#f2a56c', high: 50, digits: 25, delay: 0 },
] as const
const POP = 0.3, CROWN = 60
/** Поднос с часами снизу, в пикселях макета от середины экрана и сверху. */
const TRAY = { half: 500, top: 812 }

/** Прямоугольник в пикселях макета, y растёт вверх. */
interface Box { x: number; y: number; w: number; h: number }
const cover = (a: Box, b: Box) => Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y - b.y))

/**
 * Лучшие здания оборота: суммы над тремя домами, которые принесли больше всех, у первого корона.
 * Встаёт, когда стрелка пришла на двенадцать, и остаётся после показа, пока игрок не взялся за следующий ход.
 */
export class Podium {
  /** Монеты по зданиям за этот оборот. Порядок записи это порядок первого дохода, он решает спор при равенстве. */
  private readonly sums = new Map<number, number>()
  private best: { uid: number; coins: string }[] = []
  /** Где стоят таблички: сдвиг от крыши своего дома. Пусто, пока место не выбрано. */
  private seats: { x: number; y: number }[] = []
  private age = 0; private left = 0
  /** Показан и никуда не уходит. */
  shown = false
  private readonly stage: Stage
  constructor(stage: Stage) { this.stage = stage }

  /** Слушает и пропущенные события: сумма нужна в любом случае. */
  hear(e: GameEvent) {
    if (e.type === 'start') { this.sums.clear(); this.drop() }
    else if (e.type === 'coins' && 'building' in e.source) { this.sums.set(e.source.building, (this.sums.get(e.source.building) ?? 0) + e.amount); if (this.shown) this.rank() }
    // После двенадцати бывают дополнительные секторы: итог ждёт их конца.
    else if (e.type === 'hand' && e.how === 'over') this.clear()
    else if ((e.type === 'twelve' || e.type === 'noon') && !this.shown) { this.rank(); this.shown = this.best.length > 0; this.age = 0 }
  }
  private rank() {
    const list = [...this.sums].sort((a, b) => b[1] - a[1]).slice(0, 3)
    // Один доходный дом и так виден по вылетевшей сумме, корона над ним ничего не объясняет.
    this.best = list.length > 1 ? list.map(([uid, n]) => ({ uid, coins: n.toLocaleString('ru-RU') })) : []
    this.seats = []
  }
  clear() { this.shown = false; this.best = []; this.seats = []; this.left = 0 }
  /** Дома переехали или окно поменялось: места табличек выбираются заново. */
  reseat() { this.seats = [] }
  /** Игрок взялся за дело: таблички гаснут. */
  drop() { if (this.shown) { this.shown = false; this.left = 0.2 } }

  update(dt: number): boolean {
    this.age += dt
    if (this.left > 0) { this.left = Math.max(0, this.left - dt); if (!this.left) this.best = []; return true }
    return this.shown && this.age < 1.6
  }

  /** Выбрать каждой табличке место сверху, снизу или сбоку от дома: ни один из трёх домов не закрыт, таблички не лежат друг на друге. */
  private seat(fx: Fx, city: City) {
    const { stage } = this, k = 1080 / stage.canvas.clientHeight, wide = stage.canvas.clientWidth * k, px = (p: THREE.Vector3) => { const q = stage.project(p); return { x: q.x * k, y: -q.y * k } }
    const all = this.best.map(({ uid, coins }, i) => {
      const h = city.houses.get(uid)
      if (!h) return null
      const { high, digits } = PLACES[i]!, foot = city.rest(h, 0.06), roof = px(city.rest(h, 0.06 + h.height * h.size)), base = px(foot), unit = px(foot.clone().setX(foot.x + 1)).x - base.x
      const half = 0.4 * h.size * unit, low = base.y - half * 0.62, w = fx.measure(coins, digits, true) + high * 1.42, tall = i ? 0 : CROWN
      const house: Box = { x: roof.x, y: (roof.y + tall + low) / 2, w: half * 2, h: roof.y + tall - low }, mid = (roof.y + low) / 2
      const up = roof.y + tall + 12 + high / 2, down = low - 6 - high / 2, side = half + 8 + w / 2
      const tries = ([[0, up, 0], [0, down, 0.12], [-side, mid, 0.2], [side, mid, 0.2], [-side, up - high, 0.3], [side, up - high, 0.3], [-side, down + high * 0.6, 0.35], [side, down + high * 0.6, 0.35]] as const).map(([dx, y, price]) => ({ x: roof.x + dx, y, w, h: high, price: price as number }))
      for (const t of tries) {
        const out = Math.max(0, t.y + t.h / 2 + 8) + Math.max(0, 8 - (t.x - t.w / 2)) + Math.max(0, t.x + t.w / 2 + 8 - wide), tray = Math.abs(t.x - wide / 2) < TRAY.half ? Math.max(0, -TRAY.top - (t.y - t.h / 2)) : 0
        t.price += (out + tray) * 0.2
      }
      return { roof, house, tries }
    })
    // Три таблички по восемь мест: перебрать всё дешевле, чем раздвигать.
    const share = (a: Box, b: Box) => cover(a, b) / Math.min(a.w * a.h, b.w * b.h)
    let least = Infinity, pick: number[] = []
    const walk = (i: number, price: number, chosen: number[]) => {
      if (price >= least) return
      if (i === all.length) { least = price; pick = chosen; return }
      const one = all[i]
      if (!one) { walk(i + 1, price, [...chosen, 0]); return }
      one.tries.forEach((t, n) => {
        let sum = price + t.price
        for (const other of all) if (other) sum += share(t, other.house) * 4
        chosen.forEach((m, j) => { const b = all[j]?.tries[m]; if (b) sum += share(t, b) * 40 })
        walk(i + 1, sum, [...chosen, n])
      })
    }
    walk(0, 0, [])
    this.seats = all.map((one, i) => { const t = one?.tries[pick[i]!]; return one && t ? { x: t.x - one.roof.x, y: Math.min(t.y, -8 - t.h / 2) - one.roof.y } : { x: 0, y: 0 } })
  }

  draw(fx: Fx, city: City) {
    if (!this.best.length) return
    if (!this.seats.length) this.seat(fx, city)
    const calm = settings.calm, fade = this.shown ? 1 : this.left / 0.2
    // Первый рисуется последним, поверх остальных.
    for (let i = this.best.length - 1; i >= 0; i--) {
      const { uid, coins } = this.best[i]!, h = city.houses.get(uid), place = PLACES[i]!, { x, y } = this.seats[i]!, first = i === 0
      const t = calm ? 1 : Math.min(1, Math.max(0, (this.age - place.delay) / POP)), alpha = Math.min(1, t * 2.5) * fade
      if (!h || alpha <= 0) continue
      const p = city.over(h, 1), pop = calm ? 1 : ease.back(t), high = place.high * pop, w = (fx.measure(coins, place.digits, true) + place.high * 1.42) * pop
      fx.ring(city.point(h), 0.78 * h.size, { color: place.glow, alpha: 0.95 * alpha, band: 0.07, fill: 0.34 })
      if (first) {
        // Столб света стоит на доме, корона падает сверху и садится на крышу.
        fx.icon('beam', city.point(h, 0.12), { y: 150, size: 330, wide: 175 * h.size, color: place.glow, light: 1, alpha: 0.5 * alpha })
        const c = calm ? 1 : Math.min(1, Math.max(0, (this.age - place.delay - 0.1) / 0.28)), drop = (1 - ease.out(c)) * 70, crown = 26 + drop
        fx.icon('rays', p, { y: 24, size: 270 * pop, spin: calm ? 0 : Math.min(this.age, 2) * 0.3, color: '#ffc44d', light: 1, alpha: 0.45 * alpha, top: true })
        fx.icon('crown', p, { y: crown, size: 60, alpha: Math.min(1, c * 3) * fade, top: true })
        for (const [sx, sy, size] of [[-44, 40, 30], [46, 50, 38], [54, 14, 24]] as const) fx.icon('spark', p, { x: sx, y: sy, size: size * c, light: 1, color: '#fff2c4', alpha: 0.9 * c * fade, top: true })
      }
      const cap = high * 0.46, look = { y, size: high, alpha, top: true }
      fx.icon(place.metal + '-mid', p, { ...look, x, wide: Math.max(0, w - cap * 2) + 1.5 })
      fx.icon(place.metal + '-left', p, { ...look, x: x - w / 2 + cap / 2, wide: cap }); fx.icon(place.metal + '-right', p, { ...look, x: x + w / 2 - cap / 2, wide: cap })
      fx.icon('coin', p, { x: x - w / 2 + high * 0.56, y: y + 1, size: high * 0.68, alpha, top: true })
      fx.text(coins, p, { x: x - w / 2 + high * 0.98, y, size: place.digits * pop, color: '#1b2140', alpha, top: true, plain: true }, 0)
    }
  }
}
