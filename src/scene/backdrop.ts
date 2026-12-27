import * as THREE from 'three'
import { FIRST } from './layout.ts'

/**
 * Сукно картинкой. Складки требуют мелкой сетки, и в буфере с четырьмя выборками её внутренние рёбра стоили дороже самой ткани,
 * а занимает она половину экрана. Поэтому сукно рисуется отдельно и заново, только когда сдвинулась камера или по столу идёт тень.
 * В сцену картинка ложится одним треугольником позади всего, точка в точку.
 */
export class Backdrop {
  readonly mesh: THREE.Mesh
  private readonly scene = new THREE.Scene()
  private readonly picture = new THREE.WebGLRenderTarget(1, 1, { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false })
  private readonly shade: THREE.Vector3
  /** Для какой камеры и тени картинка нарисована. */
  private was: number[] = []

  constructor(cloth: THREE.Mesh, shade: THREE.Vector3) {
    this.shade = shade
    this.scene.add(cloth)
    const whole = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    this.mesh = new THREE.Mesh(whole, new THREE.ShaderMaterial({
      uniforms: { map: { value: this.picture.texture } }, depthWrite: false,
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: 'uniform sampler2D map; void main() { gl_FragColor = texelFetch(map, ivec2(gl_FragCoord.xy), 0); }',
    }))
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = FIRST.velvet
  }

  /** Зовётся перед кадром, когда камера уже на месте. Размер берёт у буфера, в который сейчас рисуется сцена. */
  draw(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
    const into = renderer.getRenderTarget()
    if (!into) return
    const { x, y, z } = this.shade, now = [into.width, into.height, ...camera.matrixWorldInverse.elements, ...camera.projectionMatrix.elements, ...(z ? [x, y, z] : [0, 0, 0])]
    if (now.every((v, i) => v === this.was[i])) return
    this.was = now
    if (this.picture.width !== into.width || this.picture.height !== into.height) this.picture.setSize(into.width, into.height)
    this.scene.background = scene.background
    renderer.setRenderTarget(this.picture); renderer.render(this.scene, camera); renderer.setRenderTarget(into)
  }
  /** Видеопамять потеряна, картинку надо нарисовать заново. */
  forget() { this.was = [] }
}
