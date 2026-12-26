import { towers } from '../content/towers.ts'
import type { Cell, TowerId } from '../core/types.ts'

// Геометрия циферблата: где лежит участок и какой участок под точкой. Двенадцать смотрит от камеры (-Z), стрелка идёт вправо.
export interface Layout {
  sectors: number
  rings: number
  /** Где начинается первое кольцо и где кончается последнее. */
  inner: number
  outer: number
  depth: number
  /** Угол одного сектора. */
  step: number
}
/** Внешний край эмалевого обода и всего корпуса. */
export const BEZEL = 5.75, BODY = 6.15
/** По этому радиусу корзина едет по ободу. */
export const RAIL = 5.36
const TAU = Math.PI * 2

export function layoutOf(tower: TowerId): Layout {
  // Узким секторам нужен большой круг, иначе внутренние дома сожмутся.
  const t = towers.find((x) => x.id === tower)!, inner = t.sectors > 12 ? 2.15 : 1.45, outer = 4.9
  return { sectors: t.sectors, rings: t.rings, inner, outer, depth: (outer - inner) / t.rings, step: TAU / t.sectors }
}
export const radiusOf = (l: Layout, ring: number) => l.inner + (ring + 0.5) * l.depth
/** Угол середины сектора по ходу стрелки от двенадцати. */
export const angleOf = (l: Layout, sector: number) => (sector + 0.5) * l.step
export const polar = (r: number, a: number) => ({ x: Math.sin(a) * r, z: -Math.cos(a) * r })

/** Во сколько раз растянуть здание, чтобы оно заполнило участок. Модель занимает круг диаметром 0,9; дальние от центра кольца чуть крупнее. */
export function fitOf(l: Layout, ring: number): number {
  return Math.min(1.95, l.depth * 1.2, radiusOf(l, ring) * l.step * 1.12) * (0.98 + 0.07 * ring)
}

/** Кольцо и угол под точкой плоскости. null в центре и за городом. */
export function spotOf(l: Layout, x: number, z: number): { ring: number; angle: number } | null {
  const r = Math.hypot(x, z), ring = Math.floor((r - l.inner) / l.depth)
  if (ring < 0 || ring >= l.rings) return null
  return { ring, angle: (Math.atan2(x, -z) + TAU) % TAU }
}
/** offset: насколько кольцо сейчас повёрнуто относительно своих участков. */
export const sectorAt = (l: Layout, angle: number, offset = 0) => Math.floor((((angle - offset) % TAU) + TAU) % TAU / l.step) % l.sectors
export const cellKey = (c: Cell) => c.ring * 100 + c.sector
