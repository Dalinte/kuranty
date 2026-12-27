import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FIRST } from './layout.ts'
import { splitDay } from './night.ts'

const loader = new GLTFLoader()

/** Сборка кладёт модели сжатыми втрое: GitHub Pages сжимает только текст, поэтому распаковывает их браузер. */
async function unpack(url: string): Promise<ArrayBuffer> {
  const r = await fetch(`${url}.gz`)
  if (!r.ok) throw new Error(`Не загрузились модели: ${url}`)
  const raw = await r.arrayBuffer(), [a, b] = new Uint8Array(raw, 0, 2)
  // Иной сервер распаковывает такие файлы сам, тогда модель уже готова.
  return a === 0x1f && b === 0x8b ? new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw
}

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
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 surface;
      varying vec3 vSurface;
      varying vec3 vShape;
      #ifdef CROWD
        uniform highp sampler2D uCrowd;
        flat varying vec4 vFlash;
        flat varying vec4 vWindow;
        flat varying float vLamp;
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vSurface = surface; vShape = position;
      #ifdef CROWD
        int row = int(getIndirectIndex(gl_DrawID));
        vFlash = texelFetch(uCrowd, ivec2(0, row), 0); vWindow = texelFetch(uCrowd, ivec2(1, row), 0); vLamp = texelFetch(uCrowd, ivec2(2, row), 0).x;
      #endif`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vSurface;
        varying vec3 vShape;
        // В пачке у каждого дома свои числа, а материал один на всех.
        #ifdef CROWD
          flat varying vec4 vFlash;
          flat varying vec4 vWindow;
          flat varying float vLamp;
          #define uFlash vFlash
          #define uTint vWindow
          #define uLamp vLamp
        #else
          uniform vec4 uFlash;
          uniform vec4 uTint;
          uniform float uLamp;
        #endif`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 lampColor = mix(diffuseColor.rgb, uTint.rgb, uTint.a);\ndiffuseColor.rgb *= 1.0 - 0.75 * vSurface.z;')
      .replace('#include <roughnessmap_fragment>', `
        // Металл потёртый: пятна чуть темнее и глаже, иначе большие плоскости стрелки выглядят крашеным картоном.
        float wear = 0.0;
        if (vSurface.x > 0.0) wear = sin(vShape.x * 47.0 + sin(vShape.z * 21.0) * 2.4) * sin(vShape.z * 33.0 + sin(vShape.x * 17.0 + vShape.y * 29.0) * 2.0) * vSurface.x;
        diffuseColor.rgb *= 1.0 + 0.16 * wear;
        float roughnessFactor = clamp(vSurface.y + 0.14 * wear, 0.05, 1.0);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurface.x;')
      .replace('#include <emissivemap_fragment>', `
        float edge = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
        edge *= edge * edge;
        totalEmissiveRadiance += lampColor * vSurface.z * uLamp + uFlash.rgb * uFlash.a * (0.35 + edge) * (diffuseColor.rgb + 0.25);`)
    splitDay(s)
  }
  material.customProgramCacheKey = () => 'toy'
  return { material, flash, lamp, tint }
}
/** Общий материал всего, что не вспыхивает само по себе: деревья, фонари, башня, витрина. */
export const toy = skin()

/** Форма живёт до конца игры: при смене башни её не выбрасывают. */
export function shared<T extends THREE.BufferGeometry>(g: T): T { g.userData.shared = true; return g }
/** Освободить видеопамять всего, что собрано под прошлую башню. */
export function discard(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    if (!o.geometry.userData.shared) o.geometry.dispose()
    if (o instanceof THREE.InstancedMesh) o.dispose()
    const { map } = o.material as THREE.MeshStandardMaterial
    if (map?.userData.own) map.dispose()
  })
}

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

/** Форма из кода в том же сжатом виде, что модели из Blender: иначе в общую пачку её не положить. */
export function dense(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry(), n = g.attributes.position!.count
  out.setAttribute('position', g.attributes.position!)
  for (const [name, to, most] of [['normal', new Int8Array(n * 4), 127], ['color', new Uint8Array(n * 4), 255], ['surface', new Uint8Array(n * 4), 255]] as const) {
    const from = g.attributes[name]!
    for (let i = 0; i < n; i++) for (let k = 0; k < from.itemSize; k++) to[i * 4 + k] = Math.round(from.getComponent(i, k) * most)
    out.setAttribute(name, new THREE.BufferAttribute(to, 4, true))
  }
  return out.setIndex(g.index)
}

/** Наборы моделей: один .glb содержит много именованных узлов, каждый узел это модель. */
export class Models {
  private readonly shapes = new Map<string, THREE.BufferGeometry>()
  private parts: Record<string, Part[]> = {}

  async load(urls: string[], onProgress?: (done: number, total: number) => void) {
    let done = 0
    const table = urls[0] ? fetch(urls[0].replace(/[^/]+$/, 'parts.json')).then((r) => (r.ok ? r.json() : {})) : {}
    await Promise.all(urls.map(async (url) => {
      const { scene } = await loader.parseAsync(await unpack(url), '')
      for (const node of scene.children) this.shapes.set(node.name, shared(weld(node)))
      onProgress?.(++done, urls.length)
    }))
    this.parts = (await table) as Record<string, Part[]>
    return this
  }

  has(name: string) { return this.shapes.has(name) }
  /** Подвижные части сами по себе не модели, их показывает здание. */
  names() { const inner = new Set(Object.values(this.parts).flat().map((p) => p.part)); return [...this.shapes.keys()].filter((n) => !inner.has(n)) }
  /** Сколько света давать окнам модели: 0 если их нет, 1 для обычных окон, меньше для больших светящихся поверхностей. */
  lit(name: string): number {
    const g = this.shapes.get(name), s = g?.attributes.surface, p = g?.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
    if (!g?.index || !s || !p) return 0
    let area = 0
    for (let i = 0; i < g.index.count; i += 3) {
      const [x, y, z] = [g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2)]
      if (s.getZ(x) > 0.5) area += b.fromBufferAttribute(p, y).sub(a.fromBufferAttribute(p, x)).cross(c.fromBufferAttribute(p, z).sub(a)).length() / 2
    }
    return area ? 1 / (1 + Math.max(0, area - 0.12) * 2.6) : 0
  }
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
    const add = (n: string) => { const m = new THREE.Mesh(this.shapes.get(n), material); m.name = n; m.castShadow = m.receiveShadow = true; m.renderOrder = FIRST.models; return m }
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
