// Строка значков: что делает здание, одним взглядом. Состав собирает src/content/glyphs.ts, здесь она рисуется.
// Словами остались «за» и «макс.»: с косой чертой и знаком ≤ строка читалась как формула.
import { glyphs } from '../content/glyphs.ts'
import type { BuildingId, Glyph, GlyphRow, Level } from '../core/types.ts'
import { svg } from './cog.ts'
import { h } from './dom.ts'
import { buildingDef, icon, toward } from './kit.ts'

type Sign = Extract<Glyph, { sign: string }>['sign']
/** «Любой товар» это полная корзина: та же картинка, что в справочнике. */
export const PICTURE: Record<string, string> = { good: 'basket-full' }
/** Маленький циферблат: по нему видно, о каких участках речь. */
const disc = (...marks: SVGElement[]) => svg('svg', { viewBox: '-16 -16 32 32', class: 'glyph-face', 'aria-hidden': 'true' }, svg('circle', { r: 13.6, class: 'rimmed' }), ...marks)
const dot = (deg: number) => { const a = (deg * Math.PI) / 180; return svg('circle', { cx: (Math.sin(a) * 8).toFixed(2), cy: (-Math.cos(a) * 8).toFixed(2), r: 3.4, class: 'on' }) }
const hand = (turn: 1 | -1) => svg('path', { class: 'way', d: turn > 0 ? 'M-6 -4A8 8 0 0 1 5 -6M1.5 -10L6.5 -5.4L0 -3.4' : 'M6 -4A8 8 0 0 0 -5 -6M-1.5 -10L-6.5 -5.4L0 -3.4' })
/** Циферблат, на котором отмечены эти углы. */
export const face = (...deg: number[]) => disc(...deg.map(dot))
/** Половина циферблата: день справа, ночь слева. */
export const half = (time: 'day' | 'night') => disc(svg('path', { class: time, d: time === 'day' ? 'M0 -12.2A12.2 12.2 0 0 1 0 12.2Z' : 'M0 -12.2A12.2 12.2 0 0 0 0 12.2Z' }))
/** Круги расходятся от здания: оно помогает всему городу, где бы ни стояло. */
export const aura = () => svg('svg', { viewBox: '-32 -32 64 64', class: 'aura', 'aria-hidden': 'true' }, ...[11, 20, 29].map((r) => svg('circle', { r })))
export const SIGNS: Record<Sign, () => Element> = {
  into: toward,
  plus: () => h('i', null, '+'),
  each: () => h('small', null, 'за'),
  near: () => icon('link'),
  next: () => disc(hand(1), dot(125)),
  prev: () => disc(hand(-1), dot(-125)),
  // Два дома по краям циферблата: точку с палочкой никто не понял.
  opposite: () => icon('opposite', 'wide'),
  all: () => face(0, 60, 120, 180, 240, 300),
}

/** Строка длиннее стольких кусочков на карточке подарка мельчает. */
const LONG = 6
const piece = (g: Glyph): Node => ('icon' in g ? h('span', { class: 'glyph' }, g.n && h('b', null, g.n), icon(PICTURE[g.icon] ?? g.icon)) : SIGNS[g.sign]())
/** Предел стоит отдельной табличкой: «6 зёрен ▸ 6 муки» читали как рецепт. */
export const limit = (max: NonNullable<GlyphRow['max']>) => h('span', { class: 'glyph-max' }, h('small', null, 'макс.'), h('b', null, String(max.n).replace('.', ',')))
/**
 * Все дела здания одной строкой. null: картинками честно не сказать, остаётся текст подсказки. grows: игрок уже знает о росте.
 * brief: под часами место на одну мысль. Длинную строку сокращаем до главного дела, превращение важнее прибавки.
 */
export function glyphRow(id: BuildingId, level: Level = 1, grows = true, brief = false): HTMLElement | null {
  const all = glyphs(buildingDef(id), level)?.filter((r) => grows || !r.growth)
  if (!all?.length) return null
  const rows = brief && all.reduce((n, r) => n + r.row.length, 0) > 4 ? [all.find((r) => r.row.some((g) => 'sign' in g && g.sign === 'into')) ?? all[0]!] : all
  // После плюса число своего плюса не повторяет: «+ 0,1», а не «+ +0,1».
  const bare = (g: Glyph): Glyph => ('icon' in g && g.n ? { ...g, n: g.n.replace(/^\+/, '') } : g)
  // Прибавка пишется с плюсом, как над домами в городе. У превращения плюса нет: зерно тут тратят.
  const gain = rows[0]!.row.some((g) => 'sign' in g && g.sign === 'into') ? -1 : rows[0]!.row.findIndex((g) => 'icon' in g && /^\d/.test(g.n ?? ''))
  return h('span', { class: `glyphs ${rows.reduce((n, r) => n + r.row.length, rows.length - 1) > LONG ? 'long' : ''}` },
    rows.flatMap((r, i) => [...(i ? [SIGNS.plus()] : []), ...r.row.map((g, k) => { const before = r.row[k - 1]; return piece((i && !k) || (before && 'sign' in before && before.sign === 'plus') ? bare(g) : !i && k === gain && 'icon' in g ? { ...g, n: `+${g.n}` } : g) }), r.max && limit(r.max)]))
}
