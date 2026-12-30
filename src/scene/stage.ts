import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface StageOptions {
  background?: THREE.ColorRepresentation | null
  /** Сила мягкого отражённого света от окружения. */
  ambient?: number
  sun?: { color?: THREE.ColorRepresentation; intensity?: number; position?: [number, number, number]; area?: number; mapSize?: number }
  exposure?: number
  fov?: number
  /** Сглаживать сам холст. Нужно только без последнего прохода: с ним сцена сглажена в своём буфере, а на холст ложится готовая картинка. */
  antialias?: boolean
}

export type Task = (dt: number, time: number) => boolean | void | 'still'
/** Последний проход кадра: берёт сцену с яркостью больше единицы и рисует её на холст. */
export interface Finish {
  /** Часть прохода осталась от прошлого кадра. */
  readonly late: boolean
  setSize(w: number, h: number): void
  /** hurry: кадр и так тяжёлый, размытое можно взять из прошлого. */
  render(renderer: THREE.WebGLRenderer, from: THREE.WebGLRenderTarget, hurry?: boolean): void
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
  maxPixelRatio = 1.5
  /** Доля от полной чёткости. */
  sharp = 1
  private finish: Finish | null = null
  /** Кадр до последнего прохода. Четыре байта на точку: встроенной видеокарте памяти не хватает раньше, чем вычислений. */
  private readonly buffer = new THREE.WebGLRenderTarget(1, 1, { samples: 4, format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type, resolveDepthBuffer: false })
  private readonly tasks = new Set<Task>()
  private readonly resizeHooks = new Set<(w: number, h: number) => void>()
  private dirty = true
  private last = 0
  private time = 0

  constructor(canvas: HTMLCanvasElement, o: StageOptions = {}) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: o.antialias ?? false, depth: o.antialias ?? false, alpha: o.background === null, powerPreference: 'high-performance' })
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

  /** Функция вызывается каждый кадр, пока не вернёт false. 'still' значит «работаю, но рисовать нечего». Возвращает отмену. */
  animate(task: Task): () => void {
    this.tasks.add(task)
    return () => { this.tasks.delete(task); this.dirty = true }
  }

  onResize(hook: (w: number, h: number) => void) { this.resizeHooks.add(hook); hook(this.canvas.clientWidth, this.canvas.clientHeight) }

  /** Точка сцены в пикселях окна: сюда ставятся подписи интерфейса. */
  project(point: THREE.Vector3): { x: number; y: number; visible: boolean } {
    const v = point.clone().project(this.camera)
    return { x: ((v.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - v.y) / 2) * this.canvas.clientHeight, visible: v.z < 1 }
  }

  /** Рисовать кадр через последний проход: ореол, цвет, виньетка. */
  finishWith(f: Finish) { this.finish = f; this.resize() }
  /** flow: кадры идут подряд. Тогда в кадре, где считается тень, ореол берётся из прошлого: тяжёлая работа делится между кадрами. */
  renderNow(flow = false) {
    const { renderer, finish, buffer } = this, hurry = flow && renderer.shadowMap.needsUpdate
    this.dirty = false
    if (!finish) { renderer.render(this.scene, this.camera); return }
    renderer.setRenderTarget(buffer); renderer.render(this.scene, this.camera); renderer.setRenderTarget(null)
    this.hasten()
    finish.render(renderer, buffer, hurry)
  }

  /** Отдать видеокарте то, что уже готово: она начнёт, пока процессор готовит остальное. */
  hasten() { this.renderer.getContext().flush() }

  private resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.maxPixelRatio) * this.sharp)
    this.renderer.setSize(w, h, false)
    if (this.finish) { const { width, height } = this.canvas; this.buffer.setSize(width, height); this.finish.setSize(width, height) }
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    for (const hook of this.resizeHooks) hook(w, h)
    this.dirty = true
  }

  /** Сколько секунд срезано с длинного кадра. Город под рукой идёт по настоящему времени: на слабой машине он докатывается так же быстро. */
  lost = 0
  private frame = (now: number) => {
    requestAnimationFrame(this.frame)
    const ms = now - this.last, dt = Math.min(0.05, ms / 1000) * this.speed
    this.last = now; this.lost = Math.min(0.6, ms / 1000) * this.speed - dt
    // Проверки в браузере без окна идут на занятой машине: по ним чёткость не меняем.
    if (this.tasks.size && this.speed && ms < 200 && !navigator.webdriver) this.pace(ms)
    if (!document.hidden) this.step(dt)
  }
  /** Среднее время кадра и сколько кадров подряд за ним следим. */
  private slow = 16; private seen = 0
  /** Видеокарта не успевает: картинка становится чуть мельче. Плавность важнее резкости. */
  private pace(ms: number) {
    this.slow += (ms - this.slow) * 0.04
    if (++this.seen < 90 || this.slow < 27 || this.sharp < 0.75) return
    this.sharp *= 0.82; this.seen = 0; this.slow = 16
    this.resize()
  }
  /** Рисовался ли прошлый кадр. */
  private drew = false
  /** Один шаг времени. Проверки ставят speed = 0 и шагают сами, поэтому снимок не зависит от скорости машины. */
  step(dt: number) {
    // На паузе время стоит, и рисовать нечего.
    if (this.tasks.size && dt) {
      this.time += dt
      for (const task of [...this.tasks]) { const r = task(dt, this.time); if (r === false) this.tasks.delete(task); if (r !== 'still') this.dirty = true }
    }
    const flow = this.drew
    this.drew = this.dirty
    if (this.dirty) this.renderNow(flow)
    // Движение кончилось на таком кадре: ореол догоняет сцену.
    else if (this.finish?.late) this.renderNow()
  }
}
