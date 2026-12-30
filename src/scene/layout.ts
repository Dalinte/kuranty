import { towers } from '../content/towers.ts'
import * as THREE from 'three'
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
  /** На какой угол город сейчас повёрнут внутри часов, по ходу стрелки. Обод, арки, стрелка и башня стоят. */
  spin: number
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
  return { sectors: t.sectors, rings: t.rings, inner, outer, depth: (outer - inner) / t.rings, step: TAU / t.sectors, spin: 0 }
}
export const radiusOf = (l: Layout, ring: number) => l.inner + (ring + 0.5) * l.depth
/** Угол середины места от двенадцати. Для обода, арок и стрелки, которые стоят, и для того, что лежит на диске города и едет вместе с ним. */
export const slotOf = (l: Layout, sector: number) => (sector + 0.5) * l.step
/** Где середина сектора города сейчас, по ходу стрелки от двенадцати. Для всего, что рисуется поверх сцены. */
export const angleOf = (l: Layout, sector: number) => slotOf(l, sector) + l.spin
export const polar = (r: number, a: number) => ({ x: Math.sin(a) * r, z: -Math.cos(a) * r })
/** Где у обода стоит кнопка поворота: сбоку от часов ниже середины, сюда не встаёт ни одна арка. side: −1 слева, 1 справа. TWIST: её размер в точках макета. */
export const turnSpot = (side: number) => ({ ...polar(7.35, side * 2.06), y: -0.2 })
export const TWIST = 96
/** Начало круга на ободе: отсюда стартует стрелка, здесь ждёт корзина. */
export const noon = (y = 0.2) => new THREE.Vector3(0, y, -RAIL)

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
export const sectorAt = (l: Layout, angle: number, offset = 0) => Math.floor((((angle - offset - l.spin) % TAU) + TAU) % TAU / l.step) % l.sectors

/** Приборы посередине экрана, в пикселях макета от его верха: полоса раундов кончается, часы на подносе начинаются. half: половина их ширины. */
export const LANE = { half: 440, low: 142 }, TRAY = { half: 500, top: 812 }
/** Прямоугольник на экране в пикселях макета высотой 1080: середина и размер, y растёт вверх. */
export interface Box { x: number; y: number; w: number; h: number }
/** Площадь, на которой два прямоугольника закрывают друг друга. */
export const cover = (a: Box, b: Box) => Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y - b.y))
/** Насколько табличка вылезла за окно или под приборы. wide: ширина окна. */
export function outside(b: Box, wide: number): number {
  const top = b.y + b.h / 2, low = b.y - b.h / 2, side = Math.abs(b.x - wide / 2) - b.w / 2
  return Math.max(0, top + (side < LANE.half ? LANE.low : 8)) + (side < TRAY.half ? Math.max(0, -TRAY.top - low) : 0) + Math.max(0, 8 - (b.x - b.w / 2), b.x + b.w / 2 + 8 - wide)
}
