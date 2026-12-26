// Зубчатое колесо в SVG: одно и то же для вала, витрины и сердца башни.
const NS = 'http://www.w3.org/2000/svg'
export type Metal = 'copper' | 'silver' | 'gold' | 'brass' | 'iron'

export function svg(tag: string, props: Record<string, string | number> = {}, ...kids: SVGElement[]): SVGElement {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, String(v))
  el.append(...kids)
  return el
}

const at = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(3)} ${(r * Math.sin(a)).toFixed(3)}`
const ring = (r: number) => `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`

/** Контур с центром в нуле. r это начальная окружность: по ней колёса касаются, зубья заходят друг другу во впадины. */
export function cogPath(teeth: number, r: number, spokes = 0): string {
  const m = (2 * r) / teeth, out = r + m * 0.82, root = r - m * 1.02, step = (Math.PI * 2) / teeth
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    d += `${i ? 'L' : 'M'}${at(root, a - step * 0.32)}L${at(r, a - step * 0.235)}L${at(out, a - step * 0.13)}A${out} ${out} 0 0 1 ${at(out, a + step * 0.13)}L${at(r, a + step * 0.235)}L${at(root, a + step * 0.32)}A${root} ${root} 0 0 1 ${at(root, a + step * 0.68)}`
  }
  d += 'Z'
  // Вырезы между спицами: чем крупнее колесо, тем оно легче на вид.
  const o = root * 0.8, i = root * 0.36, w = (Math.PI * 2) / spokes
  for (let k = 0; k < spokes; k++) {
    const a = k * w, g = 0.09 * root
    d += `M${at(o, a + g / o + 0.05)}A${o} ${o} 0 0 1 ${at(o, a + w - g / o - 0.05)}L${at(i, a + w - g / i)}A${i} ${i} 0 0 0 ${at(i, a + g / i)}Z`
  }
  return d
}

let defs = false
/** Металлы живут в одном скрытом рисунке на странице. */
export function metals() {
  if (defs) return
  defs = true
  const tones: Record<Metal, [string, string, string]> = {
    copper: ['#f0b58a', '#b9673a', '#6b3218'], silver: ['#ffffff', '#b4bfca', '#5d6875'], gold: ['#fff0b0', '#e9ae35', '#8a5a12'],
    brass: ['#f3d58b', '#bb8b38', '#6b461a'], iron: ['#59617e', '#343b5a', '#1b2040'],
  }
  const box = svg('svg', { width: 0, height: 0, style: 'position:absolute' }, svg('defs', {}, ...Object.entries(tones).flatMap(([name, [light, body, dark]]) => [
    // Свет задан кольцами, поэтому колесо крутится, а блик остаётся на месте.
    svg('radialGradient', { id: `m-${name}` }, svg('stop', { offset: '0', 'stop-color': body }), svg('stop', { offset: '.55', 'stop-color': light }), svg('stop', { offset: '.8', 'stop-color': body }), svg('stop', { offset: '1', 'stop-color': dark })),
  ])))
  document.body.append(box)
}

export interface CogLook { teeth: number; metal: Metal; spokes?: number }
/** Колесо размером со своего родителя. Вращается целиком через CSS, поэтому перерисовки нет. */
export function cog({ teeth, metal, spokes = 0 }: CogLook): SVGElement {
  metals()
  const r = 100, m = (2 * r) / teeth, out = r + m * 0.82, root = r - m * 1.02
  return svg('svg', { class: 'cog', viewBox: `${-out} ${-out} ${2 * out} ${2 * out}`, 'aria-hidden': 'true' },
    svg('path', { d: cogPath(teeth, r, spokes), fill: `url(#m-${metal})`, stroke: '#1a1020', 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'fill-rule': 'evenodd' }),
    svg('path', { d: ring(root * 0.93), fill: 'none', stroke: '#0005', 'stroke-width': 2.4 }),
    svg('path', { d: ring(root * 0.9), fill: 'none', stroke: '#fff6', 'stroke-width': 1.4 }),
  )
}
/** Во сколько раз картинка колеса шире его начальной окружности. */
export const cogOver = (teeth: number) => 1 + (2 * 0.82) / teeth
