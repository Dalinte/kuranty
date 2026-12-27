import { towers } from '../content/towers.ts'
import type { TowerId } from '../core/types.ts'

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
/** Внешний край эмалевого обода. */
export const BEZEL = 5.75
/** По этому радиусу корзина едет по ободу. */
export const RAIL = 5.36
/**
 * Кто рисуется раньше. Сначала то, что ближе к глазу: закрытое им видеокарта потом не освещает.
 * Почва лежит под лужайками и дорожками целиком, видны только щели, поэтому она почти последняя. За ней сукно.
 */
export const FIRST = { models: -3, plots: -2, paths: -1, soil: 0.5, velvet: 1 } as const
/** Высота сукна под часами. */
export const FLOOR = -2.25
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

/** Полоса раундов сверху посередине, в пикселях макета: половина ширины и нижний край. Под неё ничего не ставим. */
export const LANE = { half: 440, low: 142 }
/** Прямоугольник на экране в пикселях макета высотой 1080: середина и размер, y растёт вверх. */
export interface Box { x: number; y: number; w: number; h: number }
/** Площадь, на которой два прямоугольника закрывают друг друга. */
export const cover = (a: Box, b: Box) => Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y - b.y))
