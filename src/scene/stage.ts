import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface StageOptions {
  background?: THREE.ColorRepresentation | null
  /** Сила мягкого отражённого света от окружения. */
  ambient?: number
  sun?: { color?: THREE.ColorRepresentation; intensity?: number; position?: [number, number, number]; area?: number; mapSize?: number }
  exposure?: number
  fov?: number
}

/**
 * Рендер, свет, размер окна и цикл кадров.
 * Кадр рисуется, только когда что-то меняется: вызови invalidate() после разовой правки
 * или держи движение через animate(). В покое процессор и видеокарта отдыхают.
 */
export class Stage {
  readonly canvas: HTMLCanvasElement
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  readonly sun: THREE.DirectionalLight
  /** Множитель времени для всех анимаций сцены. */
  speed = 1
  maxPixelRatio = 2
  private readonly tasks = new Set<(dt: number, time: number) => boolean | void>()
  private readonly resizeHooks = new Set<(w: number, h: number) => void>()
  private dirty = true
  private last = 0
  private time = 0

  constructor(canvas: HTMLCanvasElement, o: StageOptions = {}) {
    this.canvas = canvas
    // Прозрачный холст нужен только витрине. Остальные кадры копят яркость больше единицы: из неё получается ореол.
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: o.background === null, powerPreference: 'high-performance', outputBufferType: o.background === null ? THREE.UnsignedByteType : THREE.HalfFloatType })
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.toneMappingExposure = o.exposure ?? 1
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    if (o.background !== null) this.scene.background = new THREE.Color(o.background ?? '#101218')

    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environmentIntensity = o.ambient ?? 0.55
    pmrem.dispose()

    const s = o.sun ?? {}
    this.sun = new THREE.DirectionalLight(s.color ?? '#ffe2b8', s.intensity ?? 3)
    this.sun.position.set(...(s.position ?? [6, 12, 8]))
    this.sun.castShadow = true
    this.sun.shadow.mapSize.setScalar(s.mapSize ?? 2048)
    this.sun.shadow.bias = -0.0004
    this.sun.shadow.normalBias = 0.03
    this.sun.shadow.radius = 4
    const a = s.area ?? 10, cam = this.sun.shadow.camera
    cam.left = cam.bottom = -a; cam.right = cam.top = a; cam.near = 0.5; cam.far = 60
    this.scene.add(this.sun, this.sun.target)

    this.camera = new THREE.PerspectiveCamera(o.fov ?? 32, 1, 0.1, 200)
    new ResizeObserver(() => this.resize()).observe(canvas)
    this.resize()
    requestAnimationFrame(this.frame)
  }

  invalidate() { this.dirty = true }

  /** Функция вызывается каждый кадр, пока не вернёт false. Возвращает отмену. */
  animate(task: (dt: number, time: number) => boolean | void): () => void {
    this.tasks.add(task)
    return () => { this.tasks.delete(task); this.dirty = true }
  }

  onResize(hook: (w: number, h: number) => void) { this.resizeHooks.add(hook); hook(this.canvas.clientWidth, this.canvas.clientHeight) }

  /** Точка сцены в пикселях окна: сюда ставятся подписи интерфейса. */
  project(point: THREE.Vector3): { x: number; y: number; visible: boolean } {
    const v = point.clone().project(this.camera)
    return { x: ((v.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - v.y) / 2) * this.canvas.clientHeight, visible: v.z < 1 }
  }

  renderNow() { this.renderer.render(this.scene, this.camera); this.dirty = false }

  private resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.maxPixelRatio))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    for (const hook of this.resizeHooks) hook(w, h)
    this.dirty = true
  }

  private frame = (now: number) => {
    requestAnimationFrame(this.frame)
    const dt = Math.min(0.05, (now - this.last) / 1000) * this.speed
    this.last = now
    if (!document.hidden) this.step(dt)
  }
  /** Один шаг времени. Проверки ставят speed = 0 и шагают сами, поэтому снимок не зависит от скорости машины. */
  step(dt: number) {
    if (this.tasks.size) {
      this.time += dt
      for (const task of [...this.tasks]) if (task(dt, this.time) === false) this.tasks.delete(task)
      this.dirty = true
    }
    if (this.dirty) this.renderNow()
  }
}

/** Луч из мыши в сцену: ближайший объект из списка или null. */
export class Picker {
  private readonly ray = new THREE.Raycaster()
  private readonly point = new THREE.Vector2()
  private readonly stage: Stage
  constructor(stage: Stage) { this.stage = stage }
  at(e: { clientX: number; clientY: number }, targets: THREE.Object3D[]): THREE.Intersection | null {
    const r = this.stage.canvas.getBoundingClientRect()
    this.point.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    this.ray.setFromCamera(this.point, this.stage.camera)
    return this.ray.intersectObjects(targets, true)[0] ?? null
  }
}
