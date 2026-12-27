import * as THREE from 'three'
import { atlas, cell, has, text as line } from './atlas.ts'
import { BEZEL } from './layout.ts'
import type { Stage } from './stage.ts'

// Плоские и светящиеся фигуры сцены. Каждый кадр они собираются заново: эффект это функция времени, хранить нечего.
// Всё рисуется тремя вызовами: значки, дуги, круги на земле. Размеры в пикселях макета высотой 1080.

/** Пачка одинаковых фигур: числа каждой пишутся подряд, шейдер читает их как атрибуты. */
class Batch {
  readonly mesh: THREE.Mesh
  private readonly data: Float32Array
  private readonly buffer: THREE.InstancedInterleavedBuffer
  private readonly shape: THREE.InstancedBufferGeometry
  private readonly stride: number
  private n = 0
  constructor(shape: THREE.BufferGeometry, fields: [name: string, size: number][], max: number, uniforms: Record<string, THREE.IUniform>, vertex: string, fragment: string) {
    this.stride = fields.reduce((n, f) => n + f[1], 0)
    this.data = new Float32Array(max * this.stride)
    this.buffer = new THREE.InstancedInterleavedBuffer(this.data, this.stride)
    this.buffer.setUsage(THREE.DynamicDrawUsage)
    this.shape = new THREE.InstancedBufferGeometry()
    this.shape.index = shape.index
    this.shape.setAttribute('position', shape.attributes.position!)
    let at = 0, head = ''
    for (const [name, size] of fields) { this.shape.setAttribute(name, new THREE.InterleavedBufferAttribute(this.buffer, size, at)); head += `attribute ${size > 1 ? 'vec' + size : 'float'} ${name};\n`; at += size }
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader: head + vertex, fragmentShader: fragment, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    })
    this.mesh = new THREE.Mesh(this.shape, material)
    this.mesh.frustumCulled = false
  }
  clear() { this.n = 0 }
  push(v: readonly number[]) { const at = this.n * this.stride; if (at < this.data.length) { this.data.set(v, at); this.n++ } }
  done() {
    this.shape.instanceCount = this.n
    this.mesh.visible = this.n > 0
    this.buffer.clearUpdateRanges(); this.buffer.addUpdateRange(0, this.n * this.stride); this.buffer.needsUpdate = true
  }
}

const c0 = new THREE.Color()
const rgb = new Map<THREE.ColorRepresentation, [number, number, number]>()
/** Цвет один раз переводится в числа шейдера. */
function paint(color: THREE.ColorRepresentation): [number, number, number] {
  let v = rgb.get(color)
  if (!v) { c0.set(color); rgb.set(color, (v = [c0.r, c0.g, c0.b])) }
  return v
}

export interface Look {
  /** Сдвиг от точки сцены: вправо и вверх. */
  x?: number; y?: number
  size: number
  /** Ширина, если картинку надо растянуть. */
  wide?: number
  spin?: number
  color?: THREE.ColorRepresentation
  alpha?: number
  /** Сила света: больше единицы даёт ореол. */
  power?: number
  /** 1 складывается со сценой как свет, 0 закрывает её как наклейка. */
  light?: number
  /** Рисовать поверх домов. */
  top?: boolean
  /** Лежит на земле: размер и сдвиг тогда в единицах сцены. */
  flat?: boolean
}
interface Live { t: number; life: number; draw: (k: number, t: number) => void; end?: () => void }

export class Fx {
  readonly group = new THREE.Group()
  private readonly unit = new THREE.Vector2()
  private readonly icons: Batch
  private readonly arcs: Batch
  private readonly rings: Batch
  private readonly stage: Stage
  private live: Live[] = []
  /** Постоянные надписи: рисуются под эффектами, пока их владелец этого хочет. */
  readonly still: (() => void)[] = []

  constructor(stage: Stage) {
    this.stage = stage
    const quad = new THREE.PlaneGeometry(1, 1), uUnit = { value: this.unit }
    this.icons = new Batch(quad, [['aPlace', 4], ['aBox', 4], ['aCell', 4], ['aTint', 4], ['aSpin', 2]], 1400, { uUnit, map: { value: atlas } }, `
      uniform vec2 uUnit; varying vec2 vUv; varying vec4 vTint; varying float vLight;
      void main() {
        float c = cos(aSpin.x), s = sin(aSpin.x), flat_ = step(1.5, aPlace.w);
        vec2 q = mat2(c, s, -s, c) * (position.xy * aBox.zw) + aBox.xy;
        vec4 p = projectionMatrix * viewMatrix * vec4(aPlace.xyz + vec3(q.x, 0.0, -q.y) * flat_, 1.0);
        p.xy += q * uUnit * p.w * (1.0 - flat_);
        if (aPlace.w == 1.0) p.z = -p.w * 0.99;
        vUv = aCell.xy + (position.xy + 0.5) * aCell.zw; vTint = aTint; vLight = aSpin.y;
        gl_Position = p;
      }`, `
      uniform sampler2D map; varying vec2 vUv; varying vec4 vTint; varying float vLight;
      void main() {
        vec4 t = texture2D(map, vUv);
        if (t.a < 0.004) discard;
        float a = t.a * vTint.a;
        gl_FragColor = vec4(sRGBTransferEOTF(vec4(t.rgb / t.a, 1.0)).rgb * vTint.rgb * a, a * (1.0 - vLight));
        #include <colorspace_fragment>
      }`)
    // Лента вдоль дуги: x идёт от хвоста к голове, y поперёк.
    const steps = 28, strip = new THREE.BufferGeometry(), pos: number[] = [], index: number[] = []
    for (let i = 0; i <= steps; i++) { pos.push(i / steps, -1, 0, i / steps, 1, 0); if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3) }
    strip.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); strip.setIndex(index)
    this.arcs = new Batch(strip, [['aFrom', 3], ['aTo', 3], ['aShape', 4], ['aTint', 4], ['aDash', 2]], 320, { uUnit }, `
      uniform vec2 uUnit; varying vec2 vAt; varying vec4 vTint; varying vec2 vDash;
      vec3 curve(float u) { return mix(aFrom, aTo, u) + vec3(0.0, aShape.x * 4.0 * u * (1.0 - u), 0.0); }
      void main() {
        float u = mix(aShape.z, aShape.w, position.x);
        vec4 a = projectionMatrix * viewMatrix * vec4(curve(u), 1.0), b = projectionMatrix * viewMatrix * vec4(curve(u + 0.01), 1.0);
        vec2 d = (b.xy / b.w - a.xy / a.w) / uUnit;
        d = length(d) > 0.0001 ? normalize(d) : vec2(1.0, 0.0);
        a.xy += vec2(-d.y, d.x) * position.y * aShape.y * uUnit * a.w;
        a.z -= 0.02 * a.w;
        vAt = vec2(u, position.y); vTint = aTint; vDash = aDash;
        gl_Position = a;
      }`, `
      varying vec2 vAt; varying vec4 vTint; varying vec2 vDash;
      void main() {
        float r = abs(vAt.y), core = 1.0 - smoothstep(0.16, 0.34, r), halo = pow(max(0.0, 1.0 - r), 2.2) * 0.55;
        float cut = vDash.x > 0.0 ? smoothstep(0.0, 0.12, abs(fract(vAt.x * vDash.x - vDash.y) - 0.5) - 0.18) : 1.0;
        float a = max(core * cut, halo * mix(0.55, 1.0, cut)) * vTint.a;
        gl_FragColor = vec4(vTint.rgb * a * (1.0 + core * cut * 0.8), a * core * cut * 0.35);
        #include <colorspace_fragment>
      }`)
    // Не квадрат: в его углах видеокарта считала бы пустые точки, а кругов под городом больше полусотни.
    const disc = new THREE.CircleGeometry(0.5 / Math.cos(Math.PI / 14), 14)
    this.rings = new Batch(disc, [['aSpot', 4], ['aTint', 4], ['aBand', 3]], 480, {}, `
      varying vec2 vAt; varying vec2 vPlace; varying vec4 vTint; varying vec3 vBand;
      void main() {
        vec4 p = vec4(aSpot.xyz + vec3(position.x, 0.0, -position.y) * 2.0 * aSpot.w, 1.0);
        vAt = position.xy * 2.0; vPlace = p.xz; vTint = aTint; vBand = aBand;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`, `
      varying vec2 vAt; varying vec2 vPlace; varying vec4 vTint; varying vec3 vBand;
      void main() {
        float r = length(vAt); if (r > 1.0 || length(vPlace) > ${BEZEL.toFixed(2)}) discard;
        float ring = vBand.x > 0.0 ? smoothstep(1.0 - vBand.x * 2.0, 1.0 - vBand.x, r) * (1.0 - smoothstep(1.0 - vBand.x, 1.0, r)) : 0.0;
        float a = clamp(ring + vBand.y * (1.0 - r * r), 0.0, 1.0) * vTint.a;
        gl_FragColor = vec4(vTint.rgb * a, a * (1.0 - vBand.z));
        #include <colorspace_fragment>
      }`)
    this.rings.mesh.renderOrder = 5; this.arcs.mesh.renderOrder = 6; this.icons.mesh.renderOrder = 7
    this.group.add(this.rings.mesh, this.arcs.mesh, this.icons.mesh)
    stage.onResize((w, h) => { this.unit.set((2 / 1080) * (h / w), 2 / 1080); this.redraw() })
  }

  // ── фигуры ──

  has(name: string) { return has(name) }

  icon(name: string, p: THREE.Vector3, o: Look) {
    const c = cell(name), [r, g, b] = paint(o.color ?? '#fff'), k = o.power ?? 1
    this.icons.push([p.x, p.y, p.z, o.flat ? 2 : o.top ? 1 : 0, o.x ?? 0, o.y ?? 0, o.wide ?? o.size * c.ratio, o.size, c.u, c.v, c.w, c.h, r * k, g * k, b * k, o.alpha ?? 1, o.spin ?? 0, o.light ?? 0])
  }
  /** Ширина знаков числа. Пробел делит тысячи. */
  private widths(s: string, size: number, kind: string) { return [...s].map((ch) => (/\s/.test(ch) ? size * 0.3 : ((cell(kind + ch).ratio * line.line - line.side * 2) * size) / line.cap)) }
  measure(s: string, size: number, plain = false) { return this.widths(s, size, plain ? '~' : '=').reduce((a, b) => a + b, 0) }
  /** Число: size это высота цифр, plain без обводки. align: 0 от левого края, 0.5 по центру. Возвращает ширину. */
  text(s: string, p: THREE.Vector3, o: Look & { plain?: boolean }, align = 0.5): number {
    const k = o.size / line.cap, h = line.line * k, kind = o.plain ? '~' : '=', widths = this.widths(s, o.size, kind)
    const total = widths.reduce((a, b) => a + b, 0)
    let x = (o.x ?? 0) - total * align
    const y = (o.y ?? 0) + (line.line / 2 - 20 - line.cap / 2) * k
    ;[...s].forEach((ch, i) => { if (!/\s/.test(ch)) this.icon(kind + ch, p, { ...o, x: x + widths[i]! / 2, y, size: h }); x += widths[i]! })
    return total
  }
  /** Табличка любой ширины: два края и середина между ними. */
  plaque(kind: string, p: THREE.Vector3, o: { x: number; y: number; w: number; size: number; alpha: number; color?: THREE.ColorRepresentation }) {
    const { x, y, w, size, alpha, color } = o, cap = size * 0.46, look = { y, size, alpha, color, top: true }
    this.icon(kind + '-mid', p, { ...look, x, wide: Math.max(0, w - cap * 2) + 1.5 })
    this.icon(kind + '-left', p, { ...look, x: x - w / 2 + cap / 2, wide: cap }); this.icon(kind + '-right', p, { ...look, x: x + w / 2 - cap / 2, wide: cap })
  }
  /** Дуга света. tail и head вырезают часть пути. dash: сколько штрихов, shift: сдвиг штрихов. */
  arc(from: THREE.Vector3, to: THREE.Vector3, o: { height?: number; width?: number; tail?: number; head?: number; color?: THREE.ColorRepresentation; alpha?: number; power?: number; dash?: number; shift?: number }) {
    const [r, g, b] = paint(o.color ?? '#ffd27a'), k = o.power ?? 1
    this.arcs.push([from.x, from.y, from.z, to.x, to.y, to.z, o.height ?? 0, o.width ?? 9, o.tail ?? 0, o.head ?? 1, r * k, g * k, b * k, o.alpha ?? 1, o.dash ?? 0, o.shift ?? 0])
  }
  /** Дуга с наконечником. flow: по ней бегут штрихи туда, куда идёт дело, число это их сдвиг. */
  link(a: THREE.Vector3, b: THREE.Vector3, o: { width: number; head: number; color: string; alpha?: number; flow?: number; tip?: boolean }) {
    const { width, head, color, alpha = 1, flow, tip = true } = o, dist = a.distanceTo(b), height = 0.32 + dist * 0.17, cut = Math.max(0.5, 1 - 0.3 / Math.max(0.4, dist))
    const at = (u: number) => new THREE.Vector3().lerpVectors(a, b, u).setY(a.y + (b.y - a.y) * u + height * 4 * u * (1 - u))
    this.arc(a, b, { height, width, head: cut * head, color, alpha, dash: flow === undefined ? 0 : Math.max(2, Math.round(dist * 2.4)), shift: flow })
    if (tip && head > 0.6) { const end = at(cut); this.icon('arrow', end, { size: width * 1.9, spin: this.heading(at(cut - 0.04), end), color, top: true, alpha }) }
  }
  /** Круг на земле: band это толщина ободка в долях радиуса, fill заливка внутри. Вместе с приподнятым кольцом поднимается и круг. */
  ring(p: THREE.Vector3, radius: number, o: { color?: THREE.ColorRepresentation; alpha?: number; power?: number; band?: number; fill?: number; light?: number; y?: number }) {
    const [r, g, b] = paint(o.color ?? '#ffd27a'), k = o.power ?? 1
    this.rings.push([p.x, o.y ?? Math.max(0.1, p.y + 0.04), p.z, radius, r * k, g * k, b * k, o.alpha ?? 1, o.band ?? 0.12, o.fill ?? 0, o.light ?? 1])
  }
  /** Где точка сцены на экране, в пикселях макета. y растёт вверх, как у сдвигов значков. */
  at(p: THREE.Vector3) { const { x, y } = this.stage.project(p), k = 1080 / this.stage.canvas.clientHeight; return { x: x * k, y: -y * k } }
  /** Ширина окна в тех же пикселях. */
  get wide() { const { clientWidth, clientHeight } = this.stage.canvas; return (clientWidth / clientHeight) * 1080 }
  /** Угол наконечника на экране: куда смотрит путь в точке b, если идти из a. */
  heading(a: THREE.Vector3, b: THREE.Vector3): number {
    const p = this.stage.project(a), q = this.stage.project(b)
    return Math.atan2(p.y - q.y, q.x - p.x)
  }

  // ── время ──

  /** Эффект на life секунд. draw получает долю от 0 до 1 и секунды. */
  play(life: number, draw: Live['draw'], delay = 0, end?: () => void) { this.live.push({ t: -delay, life, draw, end }) }
  after(seconds: number, then: () => void) { this.play(0, () => {}, seconds, then) }
  get busy() { return this.live.length > 0 }
  /** Оборвать всё, что летит и светится: картинку приводят к состоянию. */
  stop() { this.live = []; this.redraw() }

  update(dt: number) {
    if (!this.live.length) return
    for (const e of this.live) e.t += dt
    const over = this.live.filter((e) => e.t >= e.life)
    if (over.length) { this.live = this.live.filter((e) => e.t < e.life); for (const e of over) e.end?.() }
  }
  redraw() {
    this.icons.clear(); this.arcs.clear(); this.rings.clear()
    for (const f of this.still) f()
    for (const e of this.live) if (e.t >= 0 && e.life) e.draw(e.t / e.life, e.t)
    this.icons.done(); this.arcs.done(); this.rings.done()
    this.stage.invalidate()
  }
}
