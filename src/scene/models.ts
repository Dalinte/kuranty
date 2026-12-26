import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { splitDay } from './night.ts'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

/** Поверхности из Blender: металличность, шероховатость, свечение. Лежат в вершинах, поэтому модель рисуется одним вызовом. */
const SURFACE: Record<string, [number, number, number]> = { matte: [0, 0.82, 0], metal: [0.62, 0.34, 0], glass: [0.1, 0.12, 0], glow: [0, 0.8, 1] }

/** Что сцена меняет у отдельного здания, не трогая остальные. */
export interface Skin {
  material: THREE.MeshStandardMaterial
  /** Вспышка поверх всей модели: цвет и сила. */
  flash: THREE.Vector4
  /** Яркость окон и цвет, в который их увести: w это доля. */
  lamp: { value: number }
  tint: THREE.Vector4
}

/** Материал игрушечного города: цвет, металл и свечение берёт из вершин, край силуэта чуть подсвечен. */
export function skin(o: THREE.MeshStandardMaterialParameters = {}): Skin {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
  const flash = new THREE.Vector4(1, 0.8, 0.4, 0), tint = new THREE.Vector4(1, 0.8, 0.4, 0), lamp = { value: 1 }
  material.onBeforeCompile = (s) => {
    s.uniforms.uFlash = { value: flash }; s.uniforms.uTint = { value: tint }; s.uniforms.uLamp = lamp
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 surface;\nvarying vec3 vSurface;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurface = surface;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSurface;\nuniform vec4 uFlash;\nuniform vec4 uTint;\nuniform float uLamp;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 lampColor = mix(diffuseColor.rgb, uTint.rgb, uTint.a);\ndiffuseColor.rgb *= 1.0 - 0.75 * vSurface.z;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurface.y;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurface.x;')
      .replace('#include <emissivemap_fragment>', `
        float edge = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
        totalEmissiveRadiance += lampColor * vSurface.z * uLamp + uFlash.rgb * uFlash.a * (0.35 + edge) * (diffuseColor.rgb + 0.25);`)
    splitDay(s)
  }
  material.customProgramCacheKey = () => 'toy'
  return { material, flash, lamp, tint }
}
/** Общий материал всего, что не вспыхивает само по себе: деревья, фонари, башня, витрина. */
export const toy = skin()

/** Подвижная часть здания: крылья, колокол, колесо. spin крутится, swing качается на amount градусов. */
export interface Part { part: string; at: [number, number, number]; axis: 'x' | 'y' | 'z'; move: 'spin' | 'swing'; amount: number }

/** Все сетки узла одной геометрией. */
function weld(node: THREE.Object3D): THREE.BufferGeometry {
  const meshes: THREE.Mesh[] = []
  node.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o) })
  const total = meshes.reduce((n, m) => n + m.geometry.attributes.position!.count, 0)
  const pos = new Float32Array(total * 3), nor = new Int8Array(total * 4), col = new Uint8Array(total * 4), sur = new Uint8Array(total * 4), index: number[] = []
  let at = 0
  for (const m of meshes) {
    const g = m.geometry as THREE.BufferGeometry, { position: p, normal: n, color: c } = g.attributes as Record<string, THREE.BufferAttribute>, s = SURFACE[(m.material as THREE.Material).name] ?? SURFACE.matte!
    for (let i = 0; i < p!.count; i++) {
      const k = at + i
      pos[k * 3] = p!.getX(i); pos[k * 3 + 1] = p!.getY(i); pos[k * 3 + 2] = p!.getZ(i)
      nor[k * 4] = n!.getX(i) * 127; nor[k * 4 + 1] = n!.getY(i) * 127; nor[k * 4 + 2] = n!.getZ(i) * 127
      col[k * 4] = c!.getX(i) * 255; col[k * 4 + 1] = c!.getY(i) * 255; col[k * 4 + 2] = c!.getZ(i) * 255; col[k * 4 + 3] = 255
      sur[k * 4] = s[0] * 255; sur[k * 4 + 1] = s[1] * 255; sur[k * 4 + 2] = s[2] * 255
    }
    for (let i = 0; i < g.index!.count; i++) index.push(at + g.index!.getX(i))
    at += p!.count
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true))
  out.setAttribute('color', new THREE.BufferAttribute(col, 4, true))
  out.setAttribute('surface', new THREE.BufferAttribute(sur, 4, true))
  out.setIndex(index)
  return out
}

/** Наборы моделей: один .glb содержит много именованных узлов, каждый узел это модель. */
export class Models {
  private readonly shapes = new Map<string, THREE.BufferGeometry>()
  private parts: Record<string, Part[]> = {}

  async load(urls: string[], onProgress?: (done: number, total: number) => void) {
    let done = 0
    const table = urls[0] ? fetch(urls[0].replace(/[^/]+$/, 'parts.json')).then((r) => (r.ok ? r.json() : {})) : {}
    await Promise.all(urls.map(async (url) => {
      const { scene } = await loader.loadAsync(url)
      for (const node of scene.children) this.shapes.set(node.name, weld(node))
      onProgress?.(++done, urls.length)
    }))
    this.parts = (await table) as Record<string, Part[]>
    return this
  }

  has(name: string) { return this.shapes.has(name) }
  /** Подвижные части сами по себе не модели, их показывает здание. */
  names() { const inner = new Set(Object.values(this.parts).flat().map((p) => p.part)); return [...this.shapes.keys()].filter((n) => !inner.has(n)) }
  /** Есть ли у модели светящиеся окна. */
  lit(name: string) { const s = this.shapes.get(name)?.attributes.surface; if (s) for (let i = 0; i < s.count; i++) if (s.getZ(i) > 0.5) return true; return false }
  /** Самая высокая точка модели, у двух одинаковых труб правая: оттуда идёт дым. */
  top(name: string): THREE.Vector3 | null {
    const p = this.shapes.get(name)?.attributes.position
    if (!p) return null
    let high = 0, right = -9
    for (let i = 0; i < p.count; i++) high = Math.max(high, p.getY(i))
    for (let i = 0; i < p.count; i++) if (p.getY(i) > high - 0.03) right = Math.max(right, p.getX(i))
    const sum = new THREE.Vector3(); let n = 0
    for (let i = 0; i < p.count; i++) if (p.getY(i) > high - 0.03 && p.getX(i) > right - 0.14) { sum.x += p.getX(i); sum.y += p.getY(i); sum.z += p.getZ(i); n++ }
    return sum.divideScalar(n)
  }
  /** Форма модели без частей: для инстансов. */
  shape(name: string): THREE.BufferGeometry | undefined { return this.shapes.get(name) }

  /** Модель вместе с подвижными частями. Геометрия общая. Части лежат дочерними узлами, описание в userData.part. */
  make(name: string, material: THREE.Material = toy.material): THREE.Object3D {
    const add = (n: string) => { const m = new THREE.Mesh(this.shapes.get(n), material); m.name = n; m.castShadow = m.receiveShadow = true; return m }
    if (this.shapes.has(name)) {
      const body = add(name)
      for (const p of this.parts[name] ?? []) { const m = add(p.part); m.position.fromArray(p.at); m.userData.part = p; body.add(m) }
      return body
    }
    console.warn(`Нет модели «${name}»`)
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6).translate(0, 0.3, 0), new THREE.MeshStandardMaterial({ color: '#ff3df2' }))
    box.name = name
    return box
  }
}

/** Призрак постройки: одна полупрозрачная окраска поверх формы модели. */
export function ghost(object: THREE.Object3D, color: THREE.ColorRepresentation, opacity = 0.55): THREE.Object3D {
  const material = new THREE.MeshStandardMaterial({ color, transparent: true, opacity, emissive: color, emissiveIntensity: 0.35, depthWrite: false })
  object.traverse((o) => { if (o instanceof THREE.Mesh) { o.material = material; o.castShadow = false } })
  return object
}
