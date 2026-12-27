import type * as THREE from 'three'
import type { Basket } from '../core/types.ts'
import { goods } from '../content/goods.ts'
import { num } from '../ui/dom.ts'
import type { Fx } from './fx.ts'

// Табличка с числом и картинкой: сколько и чего. Одна и та же над домом на стройке, в рассказе показа и у корзины.

/** Кусочек таблички: число слева, картинка справа. Бывает что-то одно. dull: этого в этот ход нет. */
export interface Mark { text?: string; icon?: string; color?: string; spin?: number; small?: true; dull?: true; power?: number }
/** Цвет числа говорит о том же, что картинка. Товар светлый. */
const COLOR: Record<string, string> = { coin: '#ffe07a', chime: '#bfe6ff', coil: '#ffb98a', growth: '#d6ff9a' }
export const good = '#fff4d6', into: Mark = { icon: 'arrow', color: '#ffcf70', small: true }

const ORDER = goods.map((g) => g.id)
export const listOf = (b: Basket = {}) => ORDER.flatMap((id): [typeof id, number][] => (b[id] ? [[id, b[id]!]] : []))
/** Товар табличками: «6 зерна». */
export const marksOf = (b: Basket, sign = ''): Mark[] => listOf(b).map(([icon, n]) => ({ icon, text: sign + num(n) }))

/** size это высота цифр, остальное от неё. */
export const highOf = (size: number) => size * 1.95
const iconOf = (m: Mark, size: number) => (!m.icon ? 0 : size * (m.small ? 0.85 : 1.62))
export function widthOf(fx: Fx, marks: readonly Mark[], size: number) {
  return marks.reduce((w, m) => w + (m.text ? fx.measure(m.text, size) : 0) + iconOf(m, size), 0) + (marks.length - 1) * size * 0.4 + size * 0.95
}
export function tag(fx: Fx, p: THREE.Vector3, marks: readonly Mark[], o: { x?: number; y: number; size: number; alpha?: number; kind?: 'enamel' | 'dull' | 'boon'; color?: THREE.ColorRepresentation }) {
  const { x = 0, y, size, alpha = 1, kind = 'enamel', color } = o, w = widthOf(fx, marks, size)
  fx.plaque(kind, p, { x, y, w, size: highOf(size), alpha, color })
  let at = x - w / 2 + size * 0.5
  for (const m of marks) {
    const pic = iconOf(m, size), dull = m.dull || kind === 'dull'
    if (m.text) at += fx.text(m.text, p, { x: at, y, size, color: m.color ?? (dull ? '#c9ccd9' : COLOR[m.icon ?? ''] ?? good), alpha, top: true }, 0)
    if (m.icon) fx.icon(m.icon, p, { x: at + pic / 2, y, size: pic, alpha: alpha * (dull ? 0.65 : 1), color: m.small ? m.color : dull ? '#a9acb8' : undefined, spin: m.spin, power: m.power, top: true })
    at += pic + size * 0.4
  }
}
