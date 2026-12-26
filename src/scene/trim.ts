import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { shared, toy } from './models.ts'

// Отличия уровней: второй получает мощёный двор в латунном канте и флажок, третий ещё золотое кольцо света и флаг выше.

/** Простая форма в тех же вершинных данных, что и модели из Blender: цвет и поверхность. */
function solid(shape: THREE.BufferGeometry, color: string, metal = 0, rough = 0.8, glow = 0): THREE.BufferGeometry {
  const g = shape.index ? shape.toNonIndexed() : shape, n = g.attributes.position!.count, c = new THREE.Color(color), out = new THREE.BufferGeometry()
  out.setAttribute('position', g.attributes.position!); out.setAttribute('normal', g.attributes.normal!)
  out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => [c.r, c.g, c.b, 1][i % 4]!), 4))
  out.setAttribute('surface', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [metal, rough, glow][i % 3]!), 3))
  return out
}
const band = (r: number, w: number, h: number, y = 0) => new THREE.LatheGeometry([[r - w, 0], [r, 0], [r, h * 0.7], [r - w * 0.3, h], [r - w * 0.7, h], [r - w, h * 0.7]].map(([x, z]) => new THREE.Vector2(x, z! + y)), 36)
/** Флаг с раздвоенным концом, полотнище вправо. */
function pennant(x: number, z: number, high: number, long: number): THREE.BufferGeometry {
  const s = new THREE.Shape([[0, 0], [long, -0.02], [long * 0.72, -0.07], [long, -0.12], [0, -0.14]].map(([a, b]) => new THREE.Vector2(a, b)))
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }).translate(x, high, z)
}

const made = new Map<string, THREE.BufferGeometry>()
export function trim(level: number, light: string): THREE.Mesh | null {
  if (level < 2) return null
  const key = level + light
  let g = made.get(key)
  if (!g) {
    const x = -0.42, z = 0.2, high = level > 2 ? 0.86 : 0.7
    g = mergeGeometries([
      // Двор ниже кругов света и тени, поэтому они ложатся и на него.
      solid(new THREE.CylinderGeometry(0.45, 0.45, 0.012, 32).translate(0, 0.007, 0), '#a99c82'),
      solid(band(0.475, 0.04, 0.035), '#e0aa48', 0.9, 0.28),
      solid(new THREE.CylinderGeometry(0.013, 0.016, high, 6).translate(x, high / 2, z), '#e0aa48', 0.9, 0.3),
      solid(new THREE.SphereGeometry(0.03, 8, 6).translate(x, high + 0.02, z), '#ffd47a', 0.8, 0.25),
      solid(pennant(x, z - 0.006, high - 0.01, level > 2 ? 0.24 : 0.19), light, 0, 0.7, level > 2 ? 0.25 : 0),
      ...(level > 2 ? [solid(band(0.505, 0.018, 0.02), '#ffc45c', 0, 0.6, 1), solid(pennant(x, z - 0.006, high - 0.17, 0.16), '#ffd27a', 0.2, 0.5)] : []),
    ])!
    made.set(key, shared(g))
  }
  const m = new THREE.Mesh(g, toy.material)
  m.castShadow = m.receiveShadow = true
  return m
}
