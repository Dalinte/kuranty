import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { settings } from '../app/settings.ts'
import type { Fx } from './fx.ts'
import { FLOOR } from './layout.ts'
import { skin } from './models.ts'
import { gearShape, solid } from './shapes.ts'

// Тихая жизнь на сукне: вещи часовщика по бокам от часов и его тень, которая раз в минуту проходит по столу.
// Места заданы в сцене, а не на экране: слева вещи лежат в пустом поле под валом и при 16:9, дальние видны только в широком окне.

/** Где лежат вещи: середина и радиус. Складок бархата там нет. */
export const SPOTS: readonly (readonly [x: number, z: number, r: number])[] = [[-10.1, 1.4, 2.9], [-14.8, 1.6, 2.7], [9.7, 0.9, 2.5]]
/** Силуэт тени: голова и плечи с мягким краем. Тот же расчёт есть ниже для самих вещей. */
export const SHADE = `
  float shadeAt(vec2 p) {
    vec2 d = p - uShade.xy;
    float head = 1.0 - smoothstep(0.62, 1.12, length(d / vec2(2.5, 2.9))), back = 1.0 - smoothstep(0.66, 1.12, length((d - vec2(0.7, 5.6)) / vec2(6.0, 4.0)));
    return max(head, back);
  }`
const shadeAt = (x: number, z: number, s: THREE.Vector3) => {
  const soft = (k: number, from: number) => 1 - THREE.MathUtils.smoothstep(k, from, 1.12), dx = x - s.x, dz = z - s.y
  return Math.max(soft(Math.hypot(dx / 2.5, dz / 2.9), 0.62), soft(Math.hypot((dx - 0.7) / 6, (dz - 5.6) / 4), 0.66))
}

const BRASS = '#d9a54a', STEEL = '#c3cbd8', WOOD = '#6b2430', INK = '#20284e'
const shaft = (r0: number, r1: number, long: number, sides = 12) => new THREE.CylinderGeometry(r1, r0, long, sides).rotateZ(-Math.PI / 2).translate(long / 2, 0, 0)
/** Точёная рукоятка вдоль x: пары «радиус, длина». */
const turned = (points: [number, number][], sides = 14) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), sides).rotateZ(-Math.PI / 2)
type Thing = { parts: THREE.BufferGeometry[]; /** Тень под вещью: середина вдоль x, длина и ширина. */ under: [mid: number, long: number, wide: number][] }

const loupe = (): Thing => ({
  parts: [
    solid(new THREE.TorusGeometry(0.78, 0.09, 10, 44).rotateX(Math.PI / 2).translate(0, 0.11, 0), BRASS, 0.9, 0.3),
    solid(new THREE.CylinderGeometry(0.74, 0.74, 0.04, 40).translate(0, 0.09, 0), '#31427f', 0.2, 0.1),
    // Нарисованный блик: стекло без него читается тарелкой.
    solid(new THREE.RingGeometry(0.46, 0.58, 24, 1, 1.9, 1.15).rotateX(-Math.PI / 2).translate(0, 0.125, 0), '#8ea6e6', 0, 0.6, 0.3),
    solid(new THREE.RingGeometry(0.5, 0.56, 10, 1, 5.2, 0.45).rotateX(-Math.PI / 2).translate(0, 0.125, 0), '#8ea6e6', 0, 0.6, 0.2),
    solid(shaft(0.1, 0.085, 0.34).translate(0.84, 0.13, 0), BRASS, 0.9, 0.3),
    solid(turned([[0.1, 0], [0.15, 0.06], [0.11, 0.3], [0.15, 0.85], [0.17, 1.25], [0.13, 1.5], [0, 1.58]]).translate(1.16, 0.17, 0), WOOD, 0, 0.45),
  ],
  under: [[0, 2.5, 2.4], [1.9, 2.3, 0.75]],
})
const screwdriver = (): Thing => ({
  parts: [
    solid(new THREE.BoxGeometry(0.22, 0.035, 0.12).translate(0.05, 0.15, 0), STEEL, 0.9, 0.35),
    solid(shaft(0.045, 0.045, 1.3).translate(0.12, 0.15, 0), STEEL, 0.9, 0.3),
    solid(turned([[0.05, 0], [0.11, 0.05], [0.12, 0.2], [0.09, 0.26]]).translate(1.4, 0.15, 0), BRASS, 0.9, 0.3),
    // Гранёная рукоятка не катится.
    solid(turned([[0.1, 0], [0.17, 0.12], [0.18, 0.95], [0.14, 1.1], [0, 1.12]], 7).translate(1.62, 0.16, 0), '#8c5228', 0, 0.42),
    solid(turned([[0.09, 0], [0.09, 0.05], [0, 0.07]]).translate(2.72, 0.16, 0), BRASS, 0.9, 0.3),
  ],
  under: [[0.7, 1.7, 0.42], [2.15, 1.7, 0.8]],
})
/** Винтик: стоит на шляпке или лежит на боку. */
const screw = (stands: boolean): Thing => {
  const parts = [solid(new THREE.CylinderGeometry(0.115, 0.1, 0.06, 16), STEEL, 0.9, 0.32), solid(new THREE.BoxGeometry(0.2, 0.02, 0.032).translate(0, 0.026, 0), INK), solid(new THREE.CylinderGeometry(0.045, 0.03, 0.26, 8).translate(0, -0.16, 0), STEEL, 0.85, 0.42)]
  for (const g of parts) if (stands) g.rotateX(Math.PI).translate(0, 0.03, 0); else g.rotateZ(-1.25).translate(0, 0.11, 0)
  return { parts, under: [[stands ? 0 : -0.1, stands ? 0.42 : 0.6, 0.4]] }
}
const coil = new THREE.CatmullRomCurve3(Array.from({ length: 97 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return new THREE.Vector3((i / 96) * 1.15, 0.17 + Math.sin(a) * 0.15, Math.cos(a) * 0.15) }))
const spring = (): Thing => ({ parts: [solid(new THREE.TubeGeometry(coil, 130, 0.024, 5), STEEL, 0.9, 0.35)], under: [[0.57, 1.5, 0.55]] })
const tweezers = (): Thing => ({
  parts: [-1, 1].map((s) => solid(new THREE.CylinderGeometry(0.026, 0.12, 2.3, 4, 1).rotateY(Math.PI / 4).scale(0.42, 1, 1).rotateZ(-Math.PI / 2).translate(1.15, 0, 0).rotateY(s * 0.06).translate(0, 0.08 + s * 0.015, 0), STEEL, 0.9, 0.3)),
  under: [[1.1, 2.6, 0.55]],
})
const gear = (teeth: number, r: number): Thing => ({ parts: [solid(gearShape(teeth, r, 4).rotateX(-Math.PI / 2).translate(0, 0.02, 0), BRASS, 0.9, 0.4)], under: [[0, r * 2.9, r * 2.7]] })

const small = ({ parts, under }: Thing, k: number): Thing => ({ parts: parts.map((g) => g.scale(k, k, k)), under: under.map(([mid, long, wide]) => [mid * k, long * k, wide * k]) })

type Lay = [thing: Thing, x: number, z: number, turn: number]
const LEFT = (): Lay[] => [
  [loupe(), -10.75, -0.1, -0.58], [screwdriver(), -11.55, 3.05, 0.2], [gear(12, 0.3), -9.2, -0.95, 0.4],
  [screw(true), -11.75, 1.35, 0], [screw(false), -11.2, 1.85, 0.9], [screw(false), -10.55, 1.6, -0.7], [screw(true), -10.1, 2.15, 0], [screw(false), -9.35, 1.95, 2.3], [screw(true), -9.0, 3.35, 0], [screw(false), -10.05, 3.5, 1.7],
  [small(screwdriver(), 0.78), -16.3, 1.0, -0.4], [gear(16, 0.42), -13.7, 2.9, 0.2], [gear(22, 0.6), -15.5, 2.9, 0.1], [screw(true), -14.3, 0.4, 0], [screw(false), -13.4, 1.3, 1.2], [screw(false), -16.2, 0.1, 2.6],
]
const RIGHT = (): Lay[] => [
  [tweezers(), 8.75, 2.1, 0.75], [spring(), 9.7, -0.9, -0.4], [gear(14, 0.36), 10.75, 0.9, 0.1], [screw(false), 9.4, 2.35, 0.6], [screw(true), 10.3, 2.0, 0], [screw(false), 8.95, -0.2, 2.1],
]

const PASS = 13
export class Table {
  readonly root = new THREE.Group()
  /** Тень часовщика: где она на сукне и насколько видна. */
  readonly shade = new THREE.Vector3(0, 0, 0)
  private readonly sides: { mesh: THREE.Mesh; color: THREE.Color; x: number; z: number; lay: Lay[]; from: number }[]
  /** Насколько он сейчас заслоняет лампу над часами. */
  dusk = 0
  private walk = -1

  constructor() {
    this.root.name = 'table'
    this.sides = ([[LEFT(), SPOTS[0]!, 1.55], [RIGHT(), SPOTS[2]!, 2.3]] as const).map(([lay, [x, z], from]) => {
      const { material } = skin(), parts = lay.flatMap(([thing, px, pz, turn]) => thing.parts.map((g) => g.rotateY(turn).translate(px, FLOOR + 0.03, pz)))
      const mesh = new THREE.Mesh(mergeGeometries(parts)!, material)
      // Вещи спокойнее часов: тот же металл, но вполсилы.
      material.color.setRGB(0.5, 0.52, 0.62)
      this.root.add(mesh)
      return { mesh, color: material.color, x, z, lay, from }
    })
  }
  /** На узком экране вещей нет, правые появляются, когда им есть место между часами и витриной. */
  fit(aspect: number) { for (const s of this.sides) s.mesh.visible = aspect >= s.from }

  /** Часовщик прошёл мимо. */
  pass() { if (this.walk < 0 && !settings.calm) this.walk = 0 }
  update(dt: number): boolean {
    if (this.walk < 0) return false
    this.walk = settings.calm ? PASS : this.walk + dt
    const k = Math.min(1, this.walk / PASS)
    this.shade.set(19 - 38 * k, -3.2 + Math.sin(k * Math.PI) * 1.4, Math.min(1, k * 7, (1 - k) * 7))
    this.dusk = Math.exp(-((this.shade.x / 6) ** 2)) * this.shade.z
    for (const s of this.sides) { const light = 1 - 0.6 * shadeAt(s.x, s.z, this.shade) * this.shade.z; s.color.setRGB(0.5 * light, 0.52 * light, 0.62 * light) }
    if (k >= 1) { this.walk = -1; this.dusk = 0 }
    return true
  }
  /** Мягкие тени под вещами: лежат в общей пачке значков, отдельного вызова не нужно. */
  draw(fx: Fx) {
    const p = new THREE.Vector3()
    for (const s of this.sides) if (s.mesh.visible) for (const [thing, x, z, turn] of s.lay) for (const [mid, long, wide] of thing.under) {
      p.set(x + Math.cos(turn) * mid + 0.09, FLOOR + 0.02, z - Math.sin(turn) * mid + 0.07)
      fx.icon('shade', p, { size: wide, wide: long, spin: turn, flat: true, alpha: 0.9 })
    }
  }
}
