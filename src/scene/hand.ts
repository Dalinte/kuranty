import * as THREE from 'three'
import { settings } from '../app/settings.ts'
import type { GameEvent, HandId } from '../core/types.ts'
import type { Fx } from './fx.ts'
import { brass } from './ground.ts'
import { polar, RAIL, slotOf, type Layout } from './layout.ts'
import { skin, type Models } from './models.ts'
import { ease } from './motion.ts'

const TAU = Math.PI * 2
/** Во сколько раз увеличена корзина: её должно быть видно с первого взгляда. */
const BASKET = 3.1
type Move = Extract<GameEvent, { type: 'hand' }>

/**
 * Верх руки плоский. Нормали, наклонённые от середины к краям, делают из него выпуклый полированный металл.
 * tail: во сколько раз укоротить хвост за втулкой. Рука длиннее, чем шире, и круглый противовес растянулся бы в овал.
 */
function swell(o: THREE.Object3D, tail: number) {
  const v = new THREE.Vector3()
  o.traverse((m) => {
    if (!(m instanceof THREE.Mesh)) return
    const g = m.geometry.clone() as THREE.BufferGeometry, p = g.attributes.position!, n = g.attributes.normal!
    for (let i = 0; i < p.count; i++) if (p.getZ(i) < -0.15) p.setZ(i, -0.15 + (p.getZ(i) + 0.15) * tail)
    for (let i = 0; i < p.count; i++) if (n.getY(i) > 0.8) { v.set(THREE.MathUtils.clamp(p.getX(i) * 9, -1, 1) * 0.85, 1, 0.12).normalize(); n.setXYZ(i, v.x, v.y, v.z) }
    g.userData = {}
    m.geometry = g
  })
}

/** Стрелка с корзиной. Лежит на земле, дома стоят над ней, поэтому она никого не закрывает. */
export class Hand {
  readonly root = new THREE.Group()
  /** Угол по ходу стрелки, 0 это начало круга. Стрелка лежит на циферблате и крутится вместе с городом. */
  angle = 0
  /** Светящийся сектор под стрелкой: сила и цвет. */
  readonly beam: THREE.Mesh
  glow = 0
  private glowNow = 0
  private readonly light: THREE.ShaderMaterial
  private readonly metal = skin()
  private readonly arm = new THREE.Group()
  private readonly cart = new THREE.Group()
  private readonly l: Layout
  private go: { from: number; to: number; t: number; time: number; how: Move['how'] } | null = null
  /** Корзина отстаёт на разгоне и качается. */
  private sway = 0; private swing = 0; private bump = 0

  constructor(l: Layout, models: Models, id: HandId) {
    this.l = l
    const arm = models.make(models.has('hand-' + id) ? 'hand-' + id : 'hand-hour', this.metal.material)
    // Рука светится и сама: золото в тени иначе читается коричневым.
    this.metal.flash.set(1, 0.72, 0.3, 0.05)
    swell(arm, id === 'heavy' ? 0.5 : 1)
    // Длина под циферблат, ширина меньше: рука тонкая, узор узнаётся.
    arm.scale.set(2.35, 2.4, l.outer - 0.02)
    this.arm.add(arm)
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.36, 0.07, 28), brass)
    plate.castShadow = plate.receiveShadow = true
    const basket = models.make('basket')
    basket.scale.setScalar(BASKET); basket.position.y = 0.05
    this.cart.position.set(0, 0.02, RAIL)
    this.cart.add(plate, basket)
    this.arm.add(this.cart)
    this.root.add(this.arm)
    this.root.position.y = 0.09

    this.light = new THREE.ShaderMaterial({
      uniforms: { uAngle: { value: 0 }, uHalf: { value: l.step / 2 }, uTrail: { value: 0 }, uPower: { value: 0 }, uColor: { value: new THREE.Color('#ffc766') }, uEdge: { value: new THREE.Vector2(l.inner, l.outer) } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: 'varying vec2 vAt; void main() { vAt = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vAt; uniform float uAngle, uHalf, uTrail, uPower; uniform vec3 uColor; uniform vec2 uEdge;
        void main() {
          float r = length(vAt), d = mod(atan(vAt.x, vAt.y) - uAngle + 9.42477796, 6.28318531) - 3.14159265;
          float side = (uHalf - abs(d)) * r, inside = smoothstep(0.0, 0.05, side);
          float rim = min(side, min(r - uEdge.x, uEdge.y - r));
          float line = inside * (1.0 - smoothstep(0.03, 0.16, rim));
          float far = -d * sign(uTrail) / max(abs(uTrail), 0.0001), back = step(0.001, abs(uTrail)) * step(0.0, far) * step(far, 1.0) * (1.0 - far);
          float a = (inside * (0.16 + 0.10 * smoothstep(uEdge.x, uEdge.y, r)) + line * 0.75 + back * 0.22) * uPower;
          if (a < 0.003) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
          #include <colorspace_fragment>
        }`,
    })
    this.beam = new THREE.Mesh(new THREE.RingGeometry(l.inner, l.outer, 96, 1).rotateX(-Math.PI / 2), this.light)
    this.beam.position.y = 0.092; this.beam.renderOrder = 4; this.beam.visible = false
    this.aim(0)
  }

  aim(a: number) { this.angle = a; this.root.rotation.y = Math.PI - a; this.cart.rotation.y = a - Math.PI + this.l.spin; this.light.uniforms.uAngle!.value = a }
  /** Где стрелка сейчас, если считать от арки, а не от начала круга. */
  get facing() { return this.angle + this.l.spin }
  /** Город повернули под аркой: корзина по-прежнему смотрит на игрока. */
  spun() { this.aim(this.angle) }
  /** Поставить сразу, без движения. */
  rest(a = 0) { this.go = null; this.sway = this.swing = this.bump = this.glow = this.glowNow = 0; this.light.uniforms.uTrail!.value = 0; this.aim(a); this.pose() }

  /** -1 и число секторов это двенадцать с двух сторон круга. */
  private mark(m: number) { return m < 0 ? 0 : m >= this.l.sectors ? TAU : slotOf(this.l, m) }
  move(e: Move) {
    const to = this.mark(e.to)
    let from = this.mark(e.from)
    // Новый круг и возврат на двенадцать идут коротким путём, через границу круга.
    if ((e.how === 'rim' || e.how === 'over') && Math.abs(to - from) > Math.PI) from += to > from ? TAU : -TAU
    // Рука могла не доехать: начинаем с того места, где она на самом деле.
    const lag = ((this.angle - from + Math.PI) % TAU + TAU) % TAU - Math.PI
    if (Math.abs(lag) < 1) from += lag
    this.go = { from, to, t: 0, time: Math.max(0.05, e.duration * (e.how === 'step' ? 1.15 : 1)), how: e.how }
  }
  /** Полный круг без остановок. */
  sweep(time: number) { this.go = { from: 0, to: TAU, t: 0, time, how: 'rim' }; this.glow = 0.7 }
  /** Товар упал в корзину: она вздрагивает. */
  catch() { this.bump = 1 }
  /** Точка над корзиной. */
  basket(out = new THREE.Vector3(), y = 0.55) { const p = polar(RAIL, this.facing); return out.set(p.x, y + this.arm.position.y, p.z) }

  /** На показе остриё горит: взгляд сразу находит, где стрелка. */
  draw(fx: Fx) {
    if (this.glowNow < 0.05) return
    const a = this.facing, p = polar(this.l.outer - 0.12, a), at = new THREE.Vector3(p.x, 0.2 + this.arm.position.y, p.z), k = Math.min(1, this.glowNow)
    fx.icon('glow', at, { size: 150, color: '#ffc766', light: 1, alpha: 0.55 * k })
    fx.icon('spark', at, { size: 46, color: '#fff0c0', light: 1, alpha: 0.8 * k, spin: a })
  }

  update(dt: number): boolean {
    this.glowNow += (this.glow - this.glowNow) * (1 - Math.exp(-dt * 9))
    const g = this.go
    let pull = 0
    if (g) {
      g.t += dt
      const k = Math.min(1, g.t / g.time), was = this.angle, d = g.to - g.from
      if (settings.calm) this.aim(g.from + d * ease.inOut(k))
      else if (g.how === 'stay') this.aim(g.from + d - Math.sin(k * Math.PI) * Math.cos(k * 5) * this.l.step * 0.42)
      else if (g.how === 'back') this.aim(g.from + d * back(k))
      else this.aim(g.from + d * (g.how === 'step' || g.how === 'pass' ? tick(k) : ease.inOut(k)))
      this.arm.position.y = g.how === 'jump' && !settings.calm ? Math.sin(k * Math.PI) * 0.9 : 0
      this.arm.rotation.x = g.how === 'jump' && !settings.calm ? -Math.sin(k * Math.PI) * 0.1 : 0
      pull = THREE.MathUtils.clamp((this.angle - was) / Math.max(dt, 0.001) * -0.05, -0.45, 0.45)
      this.light.uniforms.uTrail!.value = (1 - k) * Math.sign(d) * Math.min(Math.abs(d), Math.abs(this.angle - g.from) + 0.001)
      if (k >= 1) { this.go = null; this.light.uniforms.uTrail!.value = 0 }
    }
    // Пружина корзины: мелкими шагами, чтобы не разнесло на скорости ×4.
    for (let left = dt; left > 0; left -= 0.02) { const d = Math.min(left, 0.02); this.swing += ((pull - this.sway) * 170 - this.swing * 10) * d; this.sway += this.swing * d }
    this.bump = this.bump < 0.01 ? 0 : this.bump * Math.exp(-dt * 11)
    this.pose()
    const calm = !g && Math.abs(this.sway) < 0.002 && Math.abs(this.swing) < 0.02 && !this.bump && Math.abs(this.glow - this.glowNow) < 0.004
    if (calm) { this.sway = this.swing = 0; this.glowNow = this.glow }
    return !calm
  }
  private pose() {
    const s = this.cart.children[1]!, k = settings.calm ? 0 : 1
    s.rotation.z = THREE.MathUtils.clamp(this.sway, -0.5, 0.5) * k
    s.scale.set(BASKET * (1 + this.bump * 0.12 * k), BASKET * (1 - this.bump * 0.16 * k), BASKET * (1 + this.bump * 0.12 * k))
    this.light.uniforms.uPower!.value = this.glowNow
    this.beam.visible = this.glowNow > 0.01
    this.metal.flash.w = 0.05 + this.glowNow * 0.2
  }
  tint(color: THREE.ColorRepresentation) { (this.light.uniforms.uColor!.value as THREE.Color).set(color) }
}
/** Шаг часов: быстро, с маленьким перелётом. */
const tick = (k: number) => 1 - Math.exp(-6 * k) * Math.cos(k * 7.5) * (1 - k)
/** Отдача пружины: сначала чуть вперёд, потом резко назад. */
const back = (k: number) => (k < 0.28 ? -0.18 * Math.sin((k / 0.28) * Math.PI) : ease.back((k - 0.28) / 0.72))
