// Строка значков: что делает здание, одним взглядом. Состав собирает src/content/glyphs.ts, здесь она рисуется.
// Словами остались только «за» и «до»: с косой чертой и знаком ≤ строка читалась как формула.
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
const dot = (deg: number) => { const a = (deg * Math.PI) / 180; return svg('circle', { cx: (Math.sin(a) * 8).toFixed(2), cy: (-Math.cos(a) * 8).toFixed(2), r: 3.4, class: 'on' }) }
const hand = (turn: 1 | -1) => svg('path', { class: 'way', d: turn > 0 ? 'M-6 -4A8 8 0 0 1 5 -6M1.5 -10L6.5 -5.4L0 -3.4' : 'M6 -4A8 8 0 0 0 -5 -6M-1.5 -10L-6.5 -5.4L0 -3.4' })
const SIGNS: Record<Sign, () => Element> = {
  into: toward,
  plus: () => h('i', null, '+'),
  each: () => h('small', null, 'за'),
  near: () => icon('link'),
  next: () => face(hand(1), dot(125)),
  prev: () => face(hand(-1), dot(-125)),
  // Два дома по краям циферблата: точку с палочкой никто не понял.
  opposite: () => icon('opposite', 'wide'),
  all: () => face(...[0, 60, 120, 180, 240, 300].map((a) => dot(a))),
}

/** Строка длиннее стольких кусочков на карточке подарка мельчает. */
const LONG = 6
/** О росте в уроке речи ещё нет: прибавка от него остаётся в подсказке. */
function withoutGrowth(row: readonly Glyph[]) {
  const i = row.findIndex((g) => 'icon' in g && g.icon === 'growth'), cut = i < 0 ? -1 : row.slice(0, i).findLastIndex((g) => 'sign' in g && g.sign === 'plus')
  return cut < 0 ? row : row.slice(0, cut)
}
/** null: картинками честно не сказать, остаётся текст подсказки. school: идёт урок. */
export function glyphRow(id: BuildingId, level: Level = 1, school = false): HTMLElement | null {
  const all = glyphs(buildingDef(id), level), row = all && school ? withoutGrowth(all) : all
  return row && h('span', { class: `glyphs ${row.length > LONG ? 'long' : ''}` }, row.map((g, i) => {
    if (!('icon' in g)) return SIGNS[g.sign]()
    // После плюса число своего плюса не повторяет: «+ 0,1», а не «+ +0,1».
    const before = row[i - 1], n = before && 'sign' in before && before.sign === 'plus' ? g.n?.replace(/^\+/, '') : g.n
    const pic = icon(PICTURE[g.icon] ?? g.icon), cap = /^до (.+)$/.exec(n ?? '')?.[1]
    // Предел «до десяти» стоит после предмета, количество перед ним.
    return h('span', { class: 'glyph' }, cap ? [pic, h('small', null, ', до'), h('b', null, cap)] : [n && h('b', null, n), pic])
  }))
}
