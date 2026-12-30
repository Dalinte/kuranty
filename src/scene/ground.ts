import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BEZEL, FIRST, polar, type Layout } from './layout.ts'
import { toy } from './models.ts'
import { dayAndNight, splitDay } from './night.ts'
import { slim } from './shapes.ts'

// Земля циферблата: лужайки колец, каменные дорожки и площадь крутятся вместе с городом, эмалевый обод с цифрами стоит. Строится один раз на башню.
export const brass = new THREE.MeshStandardMaterial({ color: '#c3913e', metalness: 1, roughness: 0.32 })
// Блик лампы на латуни ярче всего в кадре. Без потолка ореол от него заливал бы пол-обода.
brass.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, vec3(1.35, 1.15, 0.85));\n#include <opaque_fragment>') }
const TAU = Math.PI * 2

/** Повторимый псевдослучай: один и тот же камень всегда одинаковый. */
export const noise = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

export function painted(size: number, paint: (g: CanvasRenderingContext2D, size: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = size
  paint(c.getContext('2d')!, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
const grass = painted(512, (g, s) => {
  g.fillStyle = '#6f8249'; g.fillRect(0, 0, s, s)
  for (let i = 0; i < 90; i++) { const x = noise(i) * s, y = noise(i + 500) * s, r = 30 + noise(i + 900) * 70; for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) { const f = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); f.addColorStop(0, i % 2 ? 'rgba(96,126,56,.34)' : 'rgba(138,152,82,.24)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, s, s) } }
  g.lineCap = 'round'
  for (let i = 0; i < 7000; i++) { const x = noise(i * 1.7) * s, y = noise(i * 2.3 + 50) * s, h = 5 + noise(i * 3.1) * 9, lean = (noise(i * 4.7) - 0.5) * 6; g.strokeStyle = ['rgba(62,86,38,.5)', 'rgba(150,172,92,.42)', 'rgba(94,120,56,.5)', 'rgba(182,192,118,.26)'][i % 4]!; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + lean, y - h); g.stroke() }
  for (let i = 0; i < 46; i++) { g.fillStyle = ['#efe6c8', '#f3cf6a', '#e79ab0'][i % 3]!; g.globalAlpha = 0.8; g.beginPath(); g.arc(noise(i + 7) * s, noise(i + 77) * s, 1.8, 0, 7); g.fill() }
  g.globalAlpha = 1
})

/** Кусок кольца в плоскости XZ с отступом от соседей. */
function plotShape(l: Layout, ring: number, gap: number): THREE.Shape {
  const r0 = l.inner + ring * l.depth + gap, r1 = r0 + l.depth - gap * 2, half = l.step / 2, a0 = half - gap / r0, a1 = half - gap / r1, s = new THREE.Shape(), n = 8
  const put = (r: number, a: number, first = false) => { const p = polar(r, a); if (first) s.moveTo(p.x, -p.z); else s.lineTo(p.x, -p.z) }
  for (let i = 0; i <= n; i++) put(r1, -a1 + (2 * a1 * i) / n, i === 0)
  for (let i = 0; i <= n; i++) put(r0, a0 - (2 * a0 * i) / n)
  s.closePath()
  return s
}

/** Подсветка участков: цвет и сила на каждый участок кольца. Живёт в самой лужайке, лишних фигур не нужно. */
export type Marks = THREE.Vector4[]
export const marksOf = (n: number): Marks => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0))

/** Куда повёрнут город: косинус и синус угла. Одно число на все лужайки. */
export const bearing = { value: new THREE.Vector2(1, 0) }

/** Лужайки одного кольца одной сеткой: кольцо крутится целиком. tints это краска секторов под знаками, она стоит на своём секторе города. */
export function plots(l: Layout, ring: number, marks: Marks, tints: Marks): THREE.Mesh {
  const parts: THREE.BufferGeometry[] = []
  for (let s = 0; s < l.sectors; s++) {
    const g = new THREE.ExtrudeGeometry(plotShape(l, ring, 0.085), { depth: 0.03, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2 })
    parts.push(g.rotateX(-Math.PI / 2).rotateY(-(s + 0.5) * l.step))
  }
  const shape = mergeGeometries(parts), p = shape.attributes.position!, uv = shape.attributes.uv!
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 0.36, p.getZ(i) * 0.36)
  const material = new THREE.MeshStandardMaterial({ map: grass, roughness: 1 })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uBearing: bearing, uMarks: { value: marks }, uTints: { value: tints }, uPlot: { value: new THREE.Vector3(l.inner + ring * l.depth, l.inner + (ring + 1) * l.depth, l.step) }, uOdd: { value: ring % 2 } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHere; varying vec2 vThere; uniform vec2 uBearing;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHere = position.xz; vec2 there = (modelMatrix * vec4(position, 1.0)).xz; vThere = vec2(dot(there, uBearing), dot(there, vec2(-uBearing.y, uBearing.x)));')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vHere; varying vec2 vThere; uniform vec4 uMarks[${l.sectors}]; uniform vec4 uTints[${l.sectors}]; uniform vec3 uPlot; uniform float uOdd;
        float turnOf(vec2 p) { return mod(atan(p.x, -p.y) + 6.28318531, 6.28318531) / uPlot.z; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float turn = turnOf(vHere), spot = min(floor(turn), ${(l.sectors - 1).toFixed(1)}), far = length(vHere);
        float edge = min(min(far - uPlot.x, uPlot.y - far), (0.5 - abs(turn - spot - 0.5)) * uPlot.z * far) - 0.06;
        vec4 mark = uMarks[int(spot)], tint = uTints[int(min(floor(turnOf(vThere)), ${(l.sectors - 1).toFixed(1)}))];
        diffuseColor.rgb *= mix(vec3(0.94, 0.97, 0.93), vec3(1.05, 1.03, 0.98), mod(spot + uOdd, 2.0)) * mix(0.55, 1.0, smoothstep(-0.02, 0.24, edge)) * 1.02;
        diffuseColor.rgb = mix(diffuseColor.rgb, tint.rgb, tint.a * (0.35 + 0.65 * smoothstep(0.5, 0.0, edge)));`)
      .replace('#include <emissivemap_fragment>', 'float rim = 1.0 - smoothstep(0.0, 0.3, edge); totalEmissiveRadiance += mark.rgb * mark.a * (0.06 + 0.95 * rim * rim);')
    splitDay(s)
  }
  // Число секторов вписано в текст шейдера, поэтому у каждой башни своя программа.
  material.customProgramCacheKey = () => 'plots' + l.sectors
  const mesh = new THREE.Mesh(shape, material)
  mesh.receiveShadow = true
  mesh.renderOrder = FIRST.plots
  return mesh
}

/** Камень без низа: он утоплен в почву, а камней больше восьмисот. */
const stone = () => slim(new RoundedBoxGeometry(1, 0.1, 1, 1, 0.03), (k, g) => g.attributes.position!.getY(k) < -0.015)

/** Брусчатка: круговые дорожки, спицы и площадь у башни. */
function paths(l: Layout): THREE.InstancedMesh {
  const spots: [x: number, z: number, turn: number, long: number, wide: number][] = []
  const circle = (r: number, long: number, wide: number) => { const n = Math.round((TAU * r) / long); for (let i = 0; i < n; i++) { const a = ((i + (r * 7 % 1)) / n) * TAU, p = polar(r, a); spots.push([p.x, p.z, -a, (TAU * r) / n - 0.022, wide]) } }
  for (let k = 0; k <= l.rings; k++) circle(l.inner + k * l.depth, 0.21, 0.13)
  const m = Math.round((l.outer - l.inner) / 0.21)
  for (let s = 0; s < l.sectors; s++) for (let i = 1; i < m; i++) { const a = s * l.step, p = polar(l.inner + (i / m) * (l.outer - l.inner), a); spots.push([p.x, p.z, -a + Math.PI / 2, 0.185, 0.13]) }
  for (let r = l.inner - 0.2, i = 0; r > 0.3; r -= 0.2, i++) circle(r, 0.24 + noise(i) * 0.07, 0.175)
  const mesh = new THREE.InstancedMesh(stone(), dayAndNight(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 })), spots.length), at = new THREE.Object3D(), c = new THREE.Color()
  spots.forEach(([x, z, a, long, wide], i) => {
    const j = noise(i), k = noise(i + 0.5)
    at.position.set(x, -0.012 + j * 0.018, z); at.rotation.set((k - 0.5) * 0.05, a + (j - 0.5) * 0.07, (j - 0.5) * 0.05); at.scale.set(long * (0.93 + k * 0.07), 1, wide * (0.9 + j * 0.12)); at.updateMatrix()
    mesh.setMatrixAt(i, at.matrix); mesh.setColorAt(i, c.set(k > 0.8 ? '#a79a82' : k < 0.18 ? '#8d8f98' : '#a6a090').multiplyScalar(0.62 + j * 0.42))
  })
  mesh.receiveShadow = true
  mesh.renderOrder = FIRST.paths
  return mesh
}

/** Эмаль обода: тёплый фон, трещинки, цифры часов, узор между ними и риски по секторам. split: левая половина ночная, синяя, с месяцем и звёздами. */
function enamel(l: Layout, split: boolean): THREE.CanvasTexture {
  const size = 2048, mid = size / 2, unit = mid / BEZEL, ink = '#1b2450', at = (r: number, a: number): [number, number] => [mid + Math.sin(a) * r * unit, mid - Math.cos(a) * r * unit]
  return painted(size, (g) => {
    g.fillStyle = '#e8dcbd'; g.fillRect(0, 0, size, size)
    // Потемнение у латуни и пятна времени.
    const f = g.createRadialGradient(mid, mid, 4.95 * unit, mid, mid, BEZEL * unit)
    f.addColorStop(0, 'rgba(120,84,40,.55)'); f.addColorStop(0.16, 'rgba(160,120,70,.08)'); f.addColorStop(0.8, 'rgba(160,120,70,.05)'); f.addColorStop(1, 'rgba(110,76,36,.6)')
    g.fillStyle = f; g.fillRect(0, 0, size, size)
    for (let i = 0; i < 150; i++) { const [x, y] = at(4.95 + noise(i) * 0.8, noise(i + 40) * TAU), r = 20 + noise(i + 80) * 70, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, i % 3 ? 'rgba(150,108,58,.10)' : 'rgba(255,250,232,.28)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2) }
    // Кракелюр: ломаные трещинки с ветками.
    for (let i = 0; i < 240; i++) {
      let [x, y] = at(4.98 + noise(i + 3) * 0.75, noise(i + 11) * TAU), a = noise(i + 19) * TAU
      g.strokeStyle = `rgba(96,66,34,${0.1 + noise(i + 23) * 0.2})`; g.lineWidth = 0.8 + noise(i + 29) * 0.9; g.beginPath(); g.moveTo(x, y)
      for (let k = 0; k < 7; k++) { a += (noise(i * 9 + k) - 0.5) * 1.3; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y) }
      g.stroke()
    }
    if (split) {
      // Ночь закрывает левую половину. Край мягкий, как у росписи.
      const dusk = g.createLinearGradient(mid - 46, 0, mid + 46, 0)
      dusk.addColorStop(0, 'rgba(24,33,92,.97)'); dusk.addColorStop(1, 'rgba(24,33,92,0)')
      g.fillStyle = dusk; g.fillRect(0, 0, mid + 46, size)
      for (let i = 0; i < 90; i++) { const a = Math.PI * (1.06 + noise(i + 700) * 0.88), [x, y] = at(5.06 + noise(i + 800) * 0.6, a), r = 2 + noise(i + 900) * 5; g.fillStyle = i % 4 ? 'rgba(255,240,196,.8)' : 'rgba(170,200,255,.85)'; g.beginPath(); for (let k = 0; k < 8; k++) { const b = (k / 8) * TAU, d = k % 2 ? r * 0.35 : r * 1.5; g.lineTo(x + Math.cos(b) * d, y + Math.sin(b) * d) } g.fill() }
      // Месяц обнимает девятку, солнце тройку.
      const gold = (x: number, y: number) => { const f = g.createRadialGradient(x - 10, y - 14, 4, x, y, 74); f.addColorStop(0, '#fff0b8'); f.addColorStop(0.6, '#f2c14e'); f.addColorStop(1, '#c08a2c'); return f }
      const [mx, my] = at(5.37, -TAU / 4), [sx, sy] = at(5.37, TAU / 4)
      g.fillStyle = gold(mx, my); g.beginPath(); g.arc(mx, my, 68, 0, 7); g.arc(mx + 26, my - 6, 56, 0, 7, true); g.fill('evenodd')
      g.fillStyle = gold(sx, sy); g.beginPath()
      for (let k = 0; k < 32; k++) { const b = (k / 32) * TAU, d = [44, 70, 44, 58][k % 4]!; g.lineTo(sx + Math.cos(b) * d, sy + Math.sin(b) * d) }
      g.closePath(); g.moveTo(sx + 40, sy); g.arc(sx, sy, 40, 0, TAU, true); g.fill()
      g.fillStyle = 'rgba(255,214,110,.5)'; g.beginPath(); g.arc(sx, sy, 40, 0, 7); g.fill()
    }
    /** Чернила на дневной эмали, светлое золото на ночной. */
    const tone = (a: number) => (split && Math.sin(a) < 0.02 ? '#f6e3a8' : ink)
    const line = (a: number, r0: number, r1: number, w: number) => { g.strokeStyle = tone(a); g.lineWidth = w; g.beginPath(); g.moveTo(...at(r0, a)); g.lineTo(...at(r1, a)); g.stroke() }
    g.lineCap = 'butt'
    for (const r of [5.02, 5.68]) for (const west of split ? [0, 1] : [0]) { g.strokeStyle = west ? '#f6e3a8' : ink; g.lineWidth = 3; g.globalAlpha = 0.55; g.beginPath(); g.arc(mid, mid, r * unit, west ? Math.PI / 2 : -Math.PI / 2, west ? Math.PI * 1.5 : split ? Math.PI / 2 : Math.PI * 1.5); g.stroke() }
    g.globalAlpha = 1
    for (let i = 0; i < 60; i++) line((i / 60) * TAU, 5.02, i % 5 ? 5.07 : 5.1, i % 5 ? 2.5 : 6)
    for (let s = 0; s < l.sectors; s++) if ((s * 12) % l.sectors) line(s * l.step, 5.02, 5.16, 6)
    // Узор там, где нет ни цифры, ни риски: четыре завитка вокруг ромба.
    g.lineWidth = 3.2; g.lineCap = 'round'
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * TAU, [x, y] = at(5.37, a)
      g.strokeStyle = g.fillStyle = split && i > 5 ? 'rgba(246,227,168,.6)' : 'rgba(98,76,48,.72)'
      g.save(); g.translate(x, y); g.rotate(a)
      for (let q = 0; q < 4; q++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -5); g.bezierCurveTo(-14, -14, -13, -32, 0, -30); g.bezierCurveTo(9, -28, 7, -17, 0, -19); g.stroke() }
      g.rotate(Math.PI / 4); g.fillRect(-5, -5, 10, 10); g.restore()
    }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `${0.56 * unit}px Oranienbaum, Georgia, serif`
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * TAU, [x, y] = at(5.37, a), edge = split && h % 6 === 0
      // Двенадцать и шесть стоят на границе: золото с тёмной обводкой видно на обеих половинах.
      // Две единицы рядом сливаются в букву «Ц», поэтому одиннадцать стоит вразрядку.
      const put = (draw: 'strokeText' | 'fillText') => { for (const [t, dx] of h === 11 ? [['1', -0.14], ['1', 0.14]] as const : [[String(h), 0]] as const) g[draw](t, x + dx * unit, y + 0.2 * unit) }
      if (edge) { g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = '#1b2450'; put('strokeText') }
      g.fillStyle = g.strokeStyle = edge || h > 6 && split ? '#f6e3a8' : ink; g.lineWidth = 2.6
      put('strokeText'); put('fillText')
    }
  })
}

export const lathe = (points: [number, number][], material: THREE.Material, segments = 160) => {
  const m = new THREE.Mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)).reverse(), segments), material)
  m.castShadow = m.receiveShadow = true
  return m
}
/** Плавный валик: полукруг от внутреннего края к внешнему. */
export const roll = (r0: number, r1: number, y: number, high: number, n = 10): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [r0 + ((r1 - r0) * (1 - Math.cos(a))) / 2, y + Math.sin(a) * high] })

/** Где стоят фонари: вокруг башни и на внешней дорожке. Всегда на границе секторов, чтобы стрелка их не задевала. */
export function lampSpots(l: Layout): THREE.Vector3[] {
  const at = (r: number, a: number) => { const p = polar(r, a); return new THREE.Vector3(p.x, 0.04, p.z) }, near = Math.round(Math.PI / 4 / l.step) * l.step, out: THREE.Vector3[] = []
  for (const a of [near, Math.PI - near, Math.PI + near, TAU - near]) out.push(at(l.inner - 0.2, a))
  const every = l.sectors > 12 ? 3 : l.sectors > 8 ? 2 : 1
  for (let s = 0; s < l.sectors; s += every) if (s) out.push(at(l.outer, s * l.step))
  return out
}

/** town едет вместе с городом, rim стоит вместе с часами. */
export function buildGround(l: Layout, split: boolean, lamp?: THREE.BufferGeometry): { town: THREE.Group; rim: THREE.Group } {
  const town = new THREE.Group(), rim = new THREE.Group()
  const soil = new THREE.Mesh(new THREE.CircleGeometry(4.95, 96).rotateX(-Math.PI / 2), dayAndNight(new THREE.MeshStandardMaterial({ color: '#5a564c', roughness: 1 })))
  soil.position.y = 0.012; soil.receiveShadow = true; soil.renderOrder = FIRST.soil
  // Эмаль чуть выпуклая, поэтому по ней идёт длинный блик.
  const picture = enamel(l, split)
  picture.userData.own = true
  const face = lathe(Array.from({ length: 9 }, (_, i): [number, number] => [4.95 + (i / 8) * (BEZEL - 4.95), 0.045 + Math.sin((i / 8) * Math.PI) * 0.045]), new THREE.MeshStandardMaterial({ map: picture, roughness: 0.36 }))
  const p = face.geometry.attributes.position!, uv = face.geometry.attributes.uv!
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / BEZEL / 2, 0.5 - p.getZ(i) / BEZEL / 2)
  face.castShadow = false
  if (lamp) {
    const spots = lampSpots(l), m = new THREE.InstancedMesh(lamp, toy.material, spots.length), at = new THREE.Object3D()
    spots.forEach((p, i) => { at.position.copy(p); at.scale.setScalar(1.15); at.updateMatrix(); m.setMatrixAt(i, at.matrix) })
    m.castShadow = true; m.renderOrder = FIRST.models
    town.add(m)
  }
  town.add(soil, paths(l))
  rim.add(face, lathe(roll(4.88, 5, 0.03, 0.08), brass), lathe(roll(5.72, 5.8, 0.06, 0.05), brass))
  return { town, rim }
}
