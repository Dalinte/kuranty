import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

/** Окна, фонари и огни: горят своим цветом без освещения. Яркость на всю игру меняется через glow.color. */
export const glow = new THREE.MeshBasicMaterial({ name: 'glow', vertexColors: true })

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

/** Наборы моделей: один .glb содержит много именованных узлов, каждый узел это модель. */
export class Models {
  private readonly nodes = new Map<string, THREE.Object3D>()

  async load(urls: string[], onProgress?: (done: number, total: number) => void) {
    let done = 0
    await Promise.all(urls.map(async (url) => {
      const { scene } = await loader.loadAsync(url)
      for (const node of [...scene.children]) {
        node.position.set(0, 0, 0)
        node.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return
          o.castShadow = o.receiveShadow = true
          // В glTF свечение не умеет брать цвет из вершин, поэтому материал подменяется здесь.
          if ((o.material as THREE.Material).name === 'glow') o.material = glow
        })
        this.nodes.set(node.name, node)
      }
      onProgress?.(++done, urls.length)
    }))
    return this
  }

  has(name: string) { return this.nodes.has(name) }
  names() { return [...this.nodes.keys()] }

  /** Копия модели. Геометрия и материалы общие, поэтому копии дешёвые. */
  make(name: string): THREE.Object3D {
    const node = this.nodes.get(name)
    if (node) return node.clone()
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
