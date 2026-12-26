import * as THREE from 'three'

// Простые формы, которые сцена строит сама, без моделей из Blender.
const TAU = Math.PI * 2

/** Простая форма в тех же вершинных данных, что и модели из Blender: цвет и поверхность. */
export function solid(shape: THREE.BufferGeometry, color: string, metal = 0, rough = 0.8, glow = 0): THREE.BufferGeometry {
  const g = shape.index ? shape.toNonIndexed() : shape, n = g.attributes.position!.count, c = new THREE.Color(color), out = new THREE.BufferGeometry()
  out.setAttribute('position', g.attributes.position!); out.setAttribute('normal', g.attributes.normal!)
  out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => [c.r, c.g, c.b, 1][i % 4]!), 4))
  out.setAttribute('surface', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [metal, rough, glow][i % 3]!), 3))
  return out
}

/** Зубчатое колесо: зубья трапецией, спицы и ступица. */
export function gearShape(teeth: number, radius: number, spokes: number): THREE.BufferGeometry {
  const s = new THREE.Shape(), high = (radius * 4.4) / teeth, step = TAU / teeth
  for (let i = 0; i < teeth; i++) for (const [k, r] of [[0.06, 0], [0.2, 1], [0.44, 1], [0.58, 0]] as const) { const a = (i + k) * step, d = radius - high / 2 + r * high; if (!i && !r && k < 0.1) s.moveTo(Math.cos(a) * d, Math.sin(a) * d); else s.lineTo(Math.cos(a) * d, Math.sin(a) * d) }
  s.closePath()
  const r0 = radius * 0.24, r1 = radius * 0.74, gap = 0.2
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * TAU + gap, a1 = ((i + 1) / spokes) * TAU - gap, h = new THREE.Path()
    h.absarc(0, 0, r1, a0, a1, false); h.absarc(0, 0, r0 + radius * 0.06, a1 - 0.12, a0 + 0.12, true); h.closePath()
    s.holes.push(h)
  }
  return new THREE.ExtrudeGeometry(s, { depth: radius * 0.12, bevelEnabled: true, bevelSize: radius * 0.02, bevelThickness: radius * 0.02, bevelSegments: 1, curveSegments: 8 })
}
