import * as THREE from 'three'
import type { House } from './city.ts'
import { FIRST } from './layout.ts'
import { skin, toy, type Skin } from './models.ts'

/** Сколько деталей помещается в пачку: дом, его подвижные части и кант уровня это три или четыре. Лишние рисуют себя сами. */
const MOST = 256

/**
 * Весь город одним вызовом вместо полусотни: на позднем вокзале подготовка вызовов стоила дороже самих домов.
 * Узлы домов остаются как были, их двигают город и показ, но сами они не рисуются.
 * Перед каждым кадром пачка переписывает себе их места, вспышки и свет окон.
 */
export class Crowd {
  readonly mesh: THREE.BatchedMesh
  /** Строка на деталь: вспышка, цвет окон, их яркость. */
  private readonly look = new THREE.DataTexture(new Float32Array(MOST * 12), 3, MOST, THREE.RGBAFormat, THREE.FloatType)
  private readonly known = new Map<THREE.BufferGeometry, number>()
  private readonly shown: THREE.BufferGeometry[] = []
  private corners = 60_000; private sides = 90_000
  private usedCorners = 0; private usedSides = 0
  private n = 0

  constructor() {
    const { material } = skin(), own = material.onBeforeCompile
    material.onBeforeCompile = (s, renderer) => { own.call(material, s, renderer); s.uniforms.uCrowd = { value: this.look } }
    // Свой признак: three.js говорит о пачке только вершинной половине шейдера, а числа домов нужны обеим.
    material.defines = { ...material.defines, CROWD: '' }
    this.mesh = new THREE.BatchedMesh(MOST, this.corners, this.sides, material)
    this.mesh.sortObjects = this.mesh.perObjectFrustumCulled = this.mesh.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.renderOrder = FIRST.models
  }

  /** Форма попадает в общие буферы, когда её дом впервые встал на циферблат. */
  private shape(g: THREE.BufferGeometry): number {
    let id = this.known.get(g)
    if (id !== undefined) return id
    this.usedCorners += g.attributes.position!.count; this.usedSides += g.index!.count
    if (this.usedCorners > this.corners || this.usedSides > this.sides) {
      while (this.usedCorners > this.corners) this.corners *= 2
      while (this.usedSides > this.sides) this.sides *= 2
      this.mesh.setGeometrySize(this.corners, this.sides)
    }
    this.known.set(g, (id = this.mesh.addGeometry(g)))
    return id
  }

  private add(node: THREE.Object3D | null, look: Skin) {
    if (!(node instanceof THREE.Mesh)) return
    // Просвечивающий дом рисуется отдельно, после непрозрачных.
    const alone = node.material !== look.material || look.material.transparent || this.n >= MOST
    node.layers.mask = alone ? 1 : 0
    if (alone) return
    const i = this.n++, id = this.shape(node.geometry), to = this.look.image.data as Float32Array
    if (i >= this.shown.length) this.mesh.addInstance(id)
    else if (this.shown[i] !== node.geometry) this.mesh.setGeometryIdAt(i, id)
    this.shown[i] = node.geometry
    this.mesh.setVisibleAt(i, true).setMatrixAt(i, node.matrixWorld)
    look.flash.toArray(to, i * 12); look.tint.toArray(to, i * 12 + 4); to[i * 12 + 8] = look.lamp.value
  }

  /** Собрать пачку заново. Зовётся перед кадром, когда места всех узлов уже посчитаны. */
  gather(houses: Iterable<House>, tower: THREE.Object3D) {
    this.n = 0
    for (const h of houses) { this.add(h.body, h.skin); for (const p of h.parts) this.add(p.node, h.skin); this.add(h.trim.node, toy) }
    this.add(tower, toy); for (const part of tower.children) this.add(part, toy)
    for (let i = this.n; i < this.shown.length; i++) this.mesh.setVisibleAt(i, false)
    this.look.needsUpdate = true
  }
}
