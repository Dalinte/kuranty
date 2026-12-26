import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BEZEL, BODY, polar, radiusOf, type Layout } from './layout.ts'

// Неподвижное: лужайки, каменные дорожки, эмалевый обод с цифрами, латунь и корпус. Строится один раз на башню.
const paint = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o })
export const brass = new THREE.MeshStandardMaterial({ color: '#c6973f', metalness: 0.95, roughness: 0.28 })
const wood = paint('#4a221b', { roughness: 0.45 })
const stone = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 })
const lawn = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })

/** Кусок кольца в плоскости XZ с отступом от соседей. */
export function plotShape(l: Layout, ring: number, gap: number): THREE.Shape {
  const r0 = l.inner + ring * l.depth + gap, r1 = r0 + l.depth - gap * 2, half = l.step / 2, a0 = half - gap / r0, a1 = half - gap / r1, s = new THREE.Shape(), n = 6
  const put = (r: number, a: number, first = false) => { const p = polar(r, a); if (first) s.moveTo(p.x, -p.z); else s.lineTo(p.x, -p.z) }
  for (let i = 0; i <= n; i++) put(r1, -a1 + (2 * a1 * i) / n, i === 0)
  for (let i = 0; i <= n; i++) put(r0, a0 - (2 * a0 * i) / n)
  s.closePath()
  return s
}

/** Лужайки одного кольца одной сеткой: кольцо крутится целиком. */
export function plots(l: Layout, ring: number): THREE.Mesh {
  const parts: THREE.BufferGeometry[] = [], tint = new THREE.Color()
  for (let s = 0; s < l.sectors; s++) {
    const g = new THREE.ExtrudeGeometry(plotShape(l, ring, 0.075), { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 })
    g.rotateX(-Math.PI / 2).rotateY(-(s + 0.5) * l.step)
    tint.set((s + ring) % 2 ? '#6e8b4a' : '#64813f')
    const n = g.attributes.position!.count, c = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { const k = 0.93 + 0.14 * Math.abs(Math.sin(i * 12.9 + s * 7.1)); c.set([tint.r * k, tint.g * k, tint.b * k], i * 3) }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3))
    parts.push(g)
  }
  const mesh = new THREE.Mesh(mergeGeometries(parts), lawn)
  mesh.receiveShadow = true
  return mesh
}

/** Брусчатка между участками: круговые дорожки и спицы. */
function paths(l: Layout): THREE.InstancedMesh {
  const spots: [number, number, number, number][] = [] // x, z, угол, длина
  for (let k = 0; k <= l.rings; k++) {
    const r = l.inner + k * l.depth, n = Math.round((Math.PI * 2 * r) / 0.2)
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, p = polar(r, a); spots.push([p.x, p.z, -a, 0.17]) }
  }
  const m = Math.round((l.outer - l.inner) / 0.2)
  for (let s = 0; s < l.sectors; s++) for (let i = 1; i < m; i++) { const a = s * l.step, p = polar(l.inner + (i / m) * (l.outer - l.inner), a); spots.push([p.x, p.z, -a + Math.PI / 2, 0.17]) }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.07, 0.11), stone, spots.length), at = new THREE.Object3D(), c = new THREE.Color()
  spots.forEach(([x, z, a, w], i) => {
    const j = Math.abs(Math.sin(i * 78.2))
    at.position.set(x, 0.005 + j * 0.012, z); at.rotation.y = a + (j - 0.5) * 0.12; at.scale.set(w * (0.86 + j * 0.18), 1, 0.85 + j * 0.3); at.updateMatrix()
    mesh.setMatrixAt(i, at.matrix); mesh.setColorAt(i, c.set('#b9ae98').multiplyScalar(0.72 + j * 0.42))
  })
  mesh.receiveShadow = true
  return mesh
}

/** Эмаль обода: тёплый фон, трещинки, часовые цифры и риски по секторам. */
function enamel(l: Layout): THREE.CanvasTexture {
  const size = 2048, c = document.createElement('canvas'), g = c.getContext('2d')!, mid = size / 2, unit = mid / BEZEL
  c.width = c.height = size
  g.fillStyle = '#f4ead2'; g.fillRect(0, 0, size, size)
  for (let i = 0; i < 260; i++) { const a = i * 2.4, r = (4.95 + ((i * 37) % 80) / 100) * unit; g.strokeStyle = `rgba(150,120,70,${0.05 + (i % 5) * 0.025})`; g.lineWidth = 1 + (i % 3) * 0.6; g.beginPath(); g.moveTo(mid + Math.sin(a) * r, mid - Math.cos(a) * r); g.lineTo(mid + Math.sin(a + 0.03) * (r + 26), mid - Math.cos(a + 0.03) * (r + 26)); g.stroke() }
  g.strokeStyle = '#1f2a55'
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = 4.98 * unit, r1 = (i % 5 ? 5.03 : 5.08) * unit; g.lineWidth = i % 5 ? 2.5 : 6; g.beginPath(); g.moveTo(mid + Math.sin(a) * r0, mid - Math.cos(a) * r0); g.lineTo(mid + Math.sin(a) * r1, mid - Math.cos(a) * r1); g.stroke() }
  for (let s = 0; s < l.sectors; s++) { const a = s * l.step; g.fillStyle = '#c6973f'; g.beginPath(); g.arc(mid + Math.sin(a) * 5.66 * unit, mid - Math.cos(a) * 5.66 * unit, l.sectors > 12 ? 5 : 8, 0, 7); g.fill() }
  g.fillStyle = '#1f2a55'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${0.5 * unit}px Oranienbaum, Georgia, serif`
  for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2; g.fillText(String(h), mid + Math.sin(a) * 5.36 * unit, mid - Math.cos(a) * 5.36 * unit) }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

const lathe = (points: [number, number][], material: THREE.Material, segments = 128) => {
  const m = new THREE.Mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)).reverse(), segments), material)
  m.castShadow = m.receiveShadow = true
  return m
}

export async function buildGround(l: Layout): Promise<THREE.Group> {
  await document.fonts.load('600 40px Oranienbaum').catch(() => {})
  const g = new THREE.Group()
  const soil = new THREE.Mesh(new THREE.CircleGeometry(4.95, 96).rotateX(-Math.PI / 2), paint('#8d8470'))
  soil.position.y = -0.02; soil.receiveShadow = true
  const face = new THREE.Mesh(new THREE.RingGeometry(4.93, BEZEL, 160).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: enamel(l), roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.25 }))
  // У RingGeometry развёртка идёт по квадрату вокруг центра, как и рисунок на холсте.
  face.position.y = 0.05; face.receiveShadow = true
  g.add(soil, face, paths(l),
    lathe([[4.9, 0], [4.9, 0.1], [4.94, 0.12], [4.98, 0.1], [4.98, 0]], brass),
    lathe([[BEZEL - 0.02, -0.02], [BEZEL, 0.12], [BEZEL + 0.1, 0.17], [BEZEL + 0.22, 0.12], [BEZEL + 0.3, -0.05], [BEZEL + 0.26, -0.18]], brass),
    lathe([[BODY - 0.15, -0.15], [BODY - 0.05, -0.55], [BODY + 0.1, -0.85], [BODY + 0.35, -1], [BODY + 0.4, -1.2], [BODY + 0.1, -1.3]], wood))
  return g
}

/** Участок целиком для подсветки, лежит у двенадцати: сцена поворачивает его на нужный сектор. */
export const plotGeometry = (l: Layout, ring: number) => new THREE.ShapeGeometry(plotShape(l, ring, 0.05)).rotateX(-Math.PI / 2)
export { radiusOf }
