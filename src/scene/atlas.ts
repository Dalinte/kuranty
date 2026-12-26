import digits from '@fontsource/oranienbaum/files/oranienbaum-latin-400-normal.woff2?url'
import * as THREE from 'three'
import { goods } from '../content/goods.ts'
import { signs } from '../content/signs.ts'

// Одна картинка на всё плоское в сцене: товары, цифры, медальоны, свечение. Поэтому сотня значков рисуется одним вызовом.
// Прозрачность в ней умножена на цвет, иначе у краёв появляется тёмная кайма.

const WIDE = 1024, HIGH = 2048, GAP = 2
export interface Cell { u: number; v: number; w: number; h: number; ratio: number }
const cells = new Map<string, Cell>(), canvas = document.createElement('canvas'), g = canvas.getContext('2d')!
canvas.width = WIDE; canvas.height = HIGH
export const atlas = new THREE.CanvasTexture(canvas)
atlas.premultiplyAlpha = true
atlas.anisotropy = 4
atlas.generateMipmaps = true
atlas.minFilter = THREE.LinearMipmapLinearFilter

let x = 0, y = 0, row = 0
/** Занять место w × h и нарисовать в нём: начало координат в левом верхнем углу места. */
function draw(name: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  if (x + w > WIDE) { x = 0; y += row + GAP; row = 0 }
  if (y + h > HIGH) throw new Error('Атлас сцены полон')
  g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); paint(g); g.restore()
  cells.set(name, { u: x / WIDE, v: 1 - (y + h) / HIGH, w: w / WIDE, h: h / HIGH, ratio: w / h })
  x += w + GAP; row = Math.max(row, h)
}
export function cell(name: string): Cell { return cells.get(name) ?? cells.get('glow')! }

const round = (r: number, stops: [number, string][]) => { const f = g.createRadialGradient(r, r, 0, r, r, r); for (const [k, c] of stops) f.addColorStop(k, c); return f }
const circle = (cx: number, cy: number, r: number, fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill() }

/** Цвет товара: кружок, пока значок не загрузился, и след за летящим товаром. */
export const goodColor: Record<string, string> = { grain: '#ffcf5a', flour: '#fff2dc', bread: '#f0a04a', pie: '#ff7a5c', fish: '#8fc4ff', apple: '#ff5a5a', honey: '#ffb92e', watch: '#ffe08a', dream: '#c9b8ff', herb: '#93e06a', elixir: '#ff8ad8', gold: '#ffd23a' }

draw('glow', 128, 128, () => { g.fillStyle = round(64, [[0, '#fff'], [0.16, 'rgba(255,255,255,.72)'], [0.42, 'rgba(255,255,255,.22)'], [0.72, 'rgba(255,255,255,.05)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 128, 128) })
draw('puff', 128, 128, () => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 26 : 0; g.save(); g.translate(64 + Math.cos(a) * r - 34, 64 + Math.sin(a) * r - 34); g.fillStyle = round(34, [[0, 'rgba(255,255,255,.5)'], [0.6, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 68, 68); g.restore() } })
draw('spark', 128, 128, () => {
  g.fillStyle = round(64, [[0, '#fff'], [0.12, 'rgba(255,255,255,.5)'], [0.4, 'rgba(255,255,255,.08)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#fff'
  for (let i = 0; i < 4; i++) { g.save(); g.translate(64, 64); g.rotate((i * Math.PI) / 2); g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(3, -9, 9, 0); g.lineTo(-9, 0); g.quadraticCurveTo(-3, -9, 0, -62); g.fill(); g.restore() }
})
/** Наконечник смотрит вправо. */
draw('arrow', 96, 96, () => { g.lineJoin = 'round'; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(90, 48); g.lineTo(14, 12); g.lineTo(32, 48); g.lineTo(14, 84); g.closePath(); g.fill() })
/** Медальон товара: тёмная эмаль в золотом ободке. */
draw('disc', 128, 128, () => {
  circle(64, 64, 62, 'rgba(8,10,34,.55)'); circle(64, 64, 58, '#7a5520'); circle(64, 64, 56, '#f0cb73'); circle(64, 64, 50, '#a87a2c')
  g.save(); g.translate(17, 17); circle(47, 47, 47, round(47, [[0, '#34429c'], [0.7, '#1b2358'], [1, '#0d1236']])); g.restore()
  g.strokeStyle = 'rgba(255,240,200,.85)'; g.lineWidth = 2.5; g.beginPath(); g.arc(64, 64, 56, 3.5, 5.6); g.stroke()
})
/** Номер порядка: светлая эмаль в латуни, как цифры на ободе. */
draw('seal', 128, 128, () => {
  circle(64, 66, 61, 'rgba(8,10,34,.6)'); circle(64, 64, 57, '#7a5520'); circle(64, 64, 55, '#f0cb73'); circle(64, 64, 48, '#9c6f28')
  g.save(); g.translate(19, 19); circle(45, 45, 45, round(45, [[0, '#fffaf0'], [0.75, '#f4ead2'], [1, '#d9c69c']])); g.restore()
})
/** Подложка под строку: мягкое тёмное пятно, на нём читается любой значок. */
draw('shade', 128, 128, () => { g.fillStyle = round(64, [[0, 'rgba(6,8,30,.85)'], [0.5, 'rgba(6,8,30,.62)'], [1, 'rgba(6,8,30,0)']]); g.fillRect(0, 0, 128, 128) })
for (const { id } of goods) draw(id, 128, 128, () => circle(64, 64, 44, goodColor[id] ?? '#fff'))
/** Прочие значки интерфейса, которые нужны и в сцене. */
const EXTRA = ['coin', 'chime', 'coil', 'growth', 'forbid', 'level-2', 'level-3']
for (const id of EXTRA) draw(id, 128, 128, () => circle(64, 64, 44, '#ffc83d'))
for (const { id } of signs) draw('sign-' + id, 128, 128, () => circle(64, 64, 60, '#1f2a55'))

const PX = 76
/** Цифры белые, цвет задаёт тот, кто пишет. Поверх города нужна тёмная обводка (=), на светлой эмали нет (~). */
function glyphs() {
  for (const kind of '=~') for (const ch of '0123456789×+−,') {
    if (kind === '~' && !/\d/.test(ch)) continue
    g.font = `${PX}px Oranienbaum, Georgia, serif`
    const w = Math.ceil(g.measureText(ch).width) + 18
    draw(kind + ch, w, 92, () => {
      g.font = `${PX}px Oranienbaum, Georgia, serif`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'
      if (kind === '=') { g.strokeStyle = 'rgba(8,10,34,.95)'; g.lineWidth = 15; g.strokeText(ch, 9, 72) }
      g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3.4; g.strokeText(ch, 9, 72); g.fillText(ch, 9, 72)
    })
  }
}
/** Высота строки атласа к высоте цифры и поля по бокам: нужны раскладке текста. */
export const text = { line: 92, side: 9, cap: 55 }

/** Догрузить шрифт и значки. redraw зовётся, когда картинка поменялась. */
export async function loadAtlas(redraw: () => void) {
  const face = new FontFace('Oranienbaum', `url(${digits})`)
  await face.load().then((f) => document.fonts.add(f), () => {})
  glyphs()
  atlas.needsUpdate = true
  // Значки приходят позже и все разом: холст отправляется на видеокарту один раз.
  void Promise.all([...goods.map((x) => x.id), ...EXTRA, ...signs.map((s) => 'sign-' + s.id)].map(async (name) => {
    const img = new Image(), c = cells.get(name)!, px = c.u * WIDE, py = (1 - c.v - c.h) * HIGH
    img.src = `${import.meta.env.BASE_URL}ui/icons/${name}.webp`
    await img.decode().then(() => { g.clearRect(px, py, 128, 128); g.drawImage(img, px, py, 128, 128) }, () => {})
  })).then(() => { atlas.needsUpdate = true; redraw() })
}
