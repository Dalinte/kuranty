import letters from '@fontsource/oranienbaum/files/oranienbaum-cyrillic-400-normal.woff2?url'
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
export const has = (name: string) => cells.has(name)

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
/** Бонус арки: белый ободок красится в цвет бонуса, середина остаётся тёмной. */
draw('medal', 128, 128, () => {
  circle(64, 65, 63, 'rgba(8,10,34,.6)'); circle(64, 64, 59, '#ffffff'); circle(64, 64, 51, '#6f7396')
  g.save(); g.translate(15, 15); circle(49, 49, 48, round(49, [[0, '#4a5596'], [0.7, '#2b3370'], [1, '#1a2050']])); g.restore()
})
/** Номер порядка: светлая эмаль в латуни, как цифры на ободе. */
draw('seal', 128, 128, () => {
  circle(64, 66, 61, 'rgba(8,10,34,.6)'); circle(64, 64, 57, '#7a5520'); circle(64, 64, 55, '#f0cb73'); circle(64, 64, 48, '#9c6f28')
  g.save(); g.translate(19, 19); circle(45, 45, 45, round(45, [[0, '#fffaf0'], [0.75, '#f4ead2'], [1, '#d9c69c']])); g.restore()
})
/** Таблички: металл у лучших зданий, тёмная эмаль у чисел над домами, серая у тех, кто в этот ход ничего не даст, с белым краем у поворотов: край красится в цвет бонуса. Из краёв и середины собирается любая ширина. */
const METALS = { gold: ['#fff6d2', '#f6cd62', '#c2872a', '#6b4310'], silver: ['#ffffff', '#cfd8e3', '#8b97a8', '#3f4a5e'], bronze: ['#ffe0c4', '#dc9763', '#9a5a30', '#4f2a14'], enamel: ['#3c4aa0', '#212c6c', '#10163e', '#d9ac52'], dull: ['#6d7186', '#4a4e63', '#31344a', '#8a8fa6'], boon: ['#4d5590', '#353c70', '#232953', '#ffffff'] } as const
for (const [metal, [light, body, dark, line]] of Object.entries(METALS)) {
  draw(metal, 216, 100, () => {
    const plaque = (d: number) => { g.beginPath(); g.roundRect(d, d, 216 - d * 2, 100 - d * 2, 26 - d * 0.6) }
    plaque(2); g.fillStyle = 'rgba(8,10,34,.75)'; g.fill(); plaque(5); g.fillStyle = line; g.fill()
    const f = g.createLinearGradient(0, 8, 0, 92); f.addColorStop(0, light); f.addColorStop(0.42, body); f.addColorStop(1, dark)
    plaque(9); g.fillStyle = f; g.fill()
    const soft = metal === 'enamel' || metal === 'dull' || metal === 'boon'
    plaque(15); g.strokeStyle = `rgba(255,255,255,${soft ? 0.14 : 0.55})`; g.lineWidth = 2; g.stroke()
    if (!soft) { plaque(17.5); g.strokeStyle = line; g.globalAlpha = 0.35; g.stroke(); g.globalAlpha = 1 }
  })
  const c = cells.get(metal)!, part = (name: string, from: number, wide: number) => cells.set(metal + name, { ...c, u: c.u + (from / 216) * c.w, w: (wide / 216) * c.w, ratio: wide / 100 })
  part('-left', 0, 46); part('-mid', 100, 16); part('-right', 170, 46)
}
/** Корона победителя. */
draw('crown', 150, 118, () => {
  const f = g.createLinearGradient(0, 14, 0, 110); f.addColorStop(0, '#fff3c0'); f.addColorStop(0.45, '#f6c84f'); f.addColorStop(1, '#b77722')
  const body = () => { g.beginPath(); g.moveTo(20, 104); for (const [x, y] of [[8, 38], [42, 66], [75, 18], [108, 66], [142, 38], [130, 104]] as const) g.lineTo(x, y); g.closePath() }
  g.lineJoin = 'round'
  body(); g.strokeStyle = 'rgba(8,10,34,.85)'; g.lineWidth = 13; g.stroke(); g.strokeStyle = '#6b4310'; g.lineWidth = 7; g.stroke(); g.fillStyle = f; g.fill()
  g.fillStyle = '#8f5a1a'; g.fillRect(23, 88, 104, 5); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(24, 94, 102, 2.5)
  for (const [x, y, r] of [[8, 36, 7], [75, 15, 9], [142, 36, 7]] as const) { circle(x, y, r + 2.5, '#6b4310'); circle(x, y, r, '#ffe28a') }
  for (const [x, y, r, c] of [[75, 74, 9, '#d3264f'], [45, 82, 5.5, '#3f7de0'], [105, 82, 5.5, '#3f7de0']] as const) { circle(x, y, r + 2, '#6b4310'); circle(x, y, r, c); circle(x - r * 0.3, y - r * 0.35, r * 0.32, 'rgba(255,255,255,.85)') }
})
/** Лучи за победителем и столб света над ним. */
draw('rays', 256, 256, () => {
  g.translate(128, 128)
  for (let i = 0; i < 18; i++) { g.save(); g.rotate((i / 18) * Math.PI * 2); const long = i % 2 ? 92 : 126, f = g.createLinearGradient(0, 0, long, 0); f.addColorStop(0.1, 'rgba(255,255,255,.9)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(8, -2.5); g.lineTo(long, i % 2 ? -8 : -13); g.lineTo(long, i % 2 ? 8 : 13); g.lineTo(8, 2.5); g.fill(); g.restore() }
})
draw('beam', 128, 256, () => {
  for (let x = 0; x < 128; x++) { const k = Math.cos(((x - 64) / 64) * (Math.PI / 2)) ** 2, f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.75, `rgba(255,255,255,${0.75 * k})`); f.addColorStop(1, `rgba(255,255,255,${0.95 * k})`); g.fillStyle = f; g.fillRect(x, 0, 1, 256) }
})
/** Подложка под строку: мягкое тёмное пятно, на нём читается любой значок. */
draw('shade', 128, 128, () => { g.fillStyle = round(64, [[0, 'rgba(6,8,30,.85)'], [0.5, 'rgba(6,8,30,.62)'], [1, 'rgba(6,8,30,0)']]); g.fillRect(0, 0, 128, 128) })
for (const { id } of goods) draw(id, 128, 128, () => circle(64, 64, 44, goodColor[id] ?? '#fff'))
/** Прочие значки интерфейса, которые нужны и в сцене. */
const EXTRA = ['coin', 'chime', 'coil', 'growth', 'forbid', 'level-2', 'level-3', 'launch', 'wait', 'pointer', 'basket']
for (const id of EXTRA) draw(id, 128, 128, () => circle(64, 64, 44, '#ffc83d'))
for (const { id } of signs) draw('sign-' + id, 128, 128, () => circle(64, 64, 60, '#1f2a55'))

const PX = 76
/** Цифры и буквы для «1,2 млн» и «4 из 9» белые, цвет задаёт тот, кто пишет. Поверх города нужна тёмная обводка (=), на светлой эмали нет (~). */
function glyphs() {
  for (const kind of '=~') for (const ch of '0123456789×+−,млнрдтиз') {
    if (kind === '~' && /[×+−]/.test(ch)) continue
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
  const faces = [new FontFace('Oranienbaum', `url(${digits})`, { unicodeRange: 'U+0000-00FF, U+2000-22FF' }), new FontFace('Oranienbaum', `url(${letters})`, { unicodeRange: 'U+0400-045F' })]
  await Promise.all(faces.map((face) => face.load().then((f) => document.fonts.add(f), () => {})))
  glyphs()
  atlas.needsUpdate = true
  // Значки приходят позже и все разом: холст отправляется на видеокарту один раз.
  void Promise.all([...goods.map((x) => x.id), ...EXTRA, ...signs.map((s) => 'sign-' + s.id)].map(async (name) => {
    const img = new Image(), c = cells.get(name)!, px = c.u * WIDE, py = (1 - c.v - c.h) * HIGH
    img.src = `${import.meta.env.BASE_URL}ui/icons/${name}.webp`
    await img.decode().then(() => { g.clearRect(px, py, 128, 128); g.drawImage(img, px, py, 128, 128) }, () => {})
  })).then(() => { atlas.needsUpdate = true; redraw() })
}
