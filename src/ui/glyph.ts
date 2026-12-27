// Строка значков: что делает здание, без единого слова. Состав собирает src/content/glyphs.ts, здесь она рисуется.
import { glyphs } from '../content/glyphs.ts'
import type { BuildingId, Glyph, Level } from '../core/types.ts'
import { svg } from './cog.ts'
import { h } from './dom.ts'
import { buildingDef, icon, toward } from './kit.ts'

type Sign = Extract<Glyph, { sign: string }>['sign']
/** «Любой товар» это полная корзина: та же картинка, что в справочнике. */
const PICTURE: Record<string, string> = { good: 'basket-full' }
/** Маленький циферблат: по нему видно, о каких участках речь. */
const face = (...marks: SVGElement[]) => svg('svg', { viewBox: '-16 -16 32 32', class: 'glyph-face', 'aria-hidden': 'true' }, svg('circle', { r: 13.6, class: 'rimmed' }), ...marks)
const dot = (deg: number, cls = 'on') => { const a = (deg * Math.PI) / 180; return svg('circle', { cx: (Math.sin(a) * 8).toFixed(2), cy: (-Math.cos(a) * 8).toFixed(2), r: 3.4, class: cls }) }
const hand = (turn: 1 | -1) => svg('path', { class: 'way', d: turn > 0 ? 'M-6 -4A8 8 0 0 1 5 -6M1.5 -10L6.5 -5.4L0 -3.4' : 'M6 -4A8 8 0 0 0 -5 -6M-1.5 -10L-6.5 -5.4L0 -3.4' })
const SIGNS: Record<Sign, () => Element> = {
  into: toward,
  plus: () => h('i', null, '+'),
  // Косая черта читается как в цене: монеты за штуку.
  each: () => h('i', { class: 'per' }, '/'),
  near: () => icon('link'),
  next: () => face(hand(1), dot(125)),
  prev: () => face(hand(-1), dot(-125)),
  opposite: () => face(svg('path', { class: 'way', d: 'M0 7V-7' }), dot(0), dot(180, 'off')),
  all: () => face(...[0, 60, 120, 180, 240, 300].map((a) => dot(a))),
}

/** null: картинками честно не сказать, остаётся текст подсказки. */
export function glyphRow(id: BuildingId, level: Level = 1): HTMLElement | null {
  const row = glyphs(buildingDef(id), level)
  return row && h('span', { class: 'glyphs' }, row.map((g) => {
    if (!('icon' in g)) return SIGNS[g.sign]()
    const n = g.n && h('b', null, g.n), pic = icon(PICTURE[g.icon] ?? g.icon)
    // Предел «до десяти» стоит после предмета, количество перед ним.
    return h('span', { class: 'glyph' }, g.n?.startsWith('≤') ? [pic, n] : [n, pic])
  }))
}
