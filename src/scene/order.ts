import * as THREE from 'three'
import type { View } from '../app/contract.ts'
import type { Forecast, GoodId } from '../core/types.ts'
import type { City } from './city.ts'
import type { Fx } from './fx.ts'

// Чем игрок платит за поворот. Стрелка всегда начинает сверху, поэтому повернул город, и кто-то из зданий остался без товара.
// Связь «этот кладёт, тот берёт» тогда рвётся ровно на двенадцати: там и стоит крест.

const GOLD = '#ffcf70', BAD = '#ff4d6d'
/** Больше стольких порванных связей глаз не сочтёт. */
const MOST = 10

/** Кто чей товар берёт: пары «кто положил>кто взял» по порядку. */
const known = new WeakMap<Forecast, readonly string[]>()
function links(f: Forecast): readonly string[] {
  const old = known.get(f)
  if (old) return old
  const from = new Map<GoodId, Set<number>>(), out = new Set<string>()
  const lay = (good: string, uid: number) => { const set = from.get(good as GoodId) ?? new Set(); set.add(uid); from.set(good as GoodId, set) }
  for (const e of f.log.events) {
    if (!('source' in e) || !e.source || !('building' in e.source)) continue
    const me = e.source.building, eaten = e.type === 'convert' ? e.from : e.type === 'sell' || e.type === 'take' ? e.goods : null
    // Товар кончился, значит, и те, кто его клал, своё дело сделали.
    if (eaten && 'basket' in e) for (const good of Object.keys(eaten) as GoodId[]) { for (const uid of from.get(good) ?? []) if (uid !== me) out.add(`${uid}>${me}`); if (!e.basket[good]) from.delete(good) }
    if (e.type === 'put') lay(e.good, me)
    if (e.type === 'convert') for (const good of Object.keys(e.into)) lay(good, me)
  }
  const list = [...out]
  known.set(f, list)
  return list
}

export class Order {
  private live: readonly string[] = []
  private torn: readonly string[] = []
  private readonly city: City
  private readonly fx: Fx
  constructor(city: City, fx: Fx) { this.city = city; this.fx = fx }

  sync({ run, playing, forecast, preview, origin }: View) {
    const f = preview?.ok ? preview.forecast : forecast
    if (!run || playing || !f || !origin || f.hidden || run.phase !== 'build') { this.live = this.torn = []; return }
    this.live = links(f)
    this.torn = f === origin ? [] : links(origin).filter((x) => !this.live.includes(x)).slice(0, MOST)
  }
  /** Есть что показать и тогда, когда город уже отпустили. */
  get broken() { return this.torn.length > 0 }

  /** all: город крутят, поэтому видны и целые связи. k: насколько всё проявилось. late: зданий много, целые связи только закрыли бы их. */
  draw(all: number, k: number, late: boolean) {
    const { fx, city } = this, ends = (x: string) => x.split('>').map((uid) => city.houses.get(+uid)), up = (h: NonNullable<ReturnType<typeof ends>[number]>) => city.over(h, 0.5)
    if (all > 0.02 && !late) for (const x of this.live) { const [a, b] = ends(x); if (a && b) fx.link(up(a), up(b), { width: 7, head: 1, color: GOLD, alpha: 0.55 * all }) }
    if (k > 0.02) for (const x of this.torn) {
      const [a, b] = ends(x)
      if (!a || !b) continue
      const p = up(a), q = up(b), t = p.x === q.x ? 0.5 : p.x / (p.x - q.x), cut = t > 0.08 && t < 0.92 && p.z + (q.z - p.z) * t < 0 ? t : 0.5, high = 0.7 + p.distanceTo(q) * 0.2
      fx.arc(p, q, { height: high, width: 13, color: BAD, power: 1.3, alpha: k, dash: 7 })
      fx.icon('forbid', new THREE.Vector3().lerpVectors(p, q, cut).setY(p.y + (q.y - p.y) * cut + high * 4 * cut * (1 - cut)), { size: 40, top: true, alpha: k })
    }
  }
}
