import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Aim, View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import { bonuses } from '../content/bonuses.ts'
import { sectorsUnderArch } from '../content/rules.ts'
import type { BonusId, GameEvent, RunState, Side } from '../core/types.ts'
import { num } from '../ui/dom.ts'
import type { Fx } from './fx.ts'
import { FIRST, LANE, polar, RAIL, slotOf, TRAY, type Box, type Layout } from './layout.ts'
import { ease } from './motion.ts'
import { highOf, tag, widthOf, type Mark } from './tag.ts'

// Арка на двенадцати. Она стоит на месте, а город ездит под ней. По бокам висят два бонуса.
// Край каждого сектора окрашен в цвет бонуса, который ему достанется: левая половина в цвет левого, правая в цвет правого.

const defs = new Map(bonuses.map((b) => [b.id, b]))
/** Цвет бонуса: медальон, край секторов, которые его возьмут, и сектор, который его держит. */
export const TINT = Object.fromEntries(bonuses.map((b) => [b.id, b.tint])) as Record<BonusId, string>
/** Тот же цвет гуще: на светлой эмали обода нежный не виден. */
const DEEP: Record<BonusId, string> = { coins: '#ffb300', again: '#ff6a2b', chime: '#2f9dff', star: '#9a4dff' }
const SIDES = ['left', 'right'] as const
/** Концы арки: угол от двенадцати, радиус и высота медальона над ободом. Медальон в пикселях макета. */
const HALF = THREE.MathUtils.degToRad(19), FAR = 5.93, HOOK = 0.42, MEDAL = 74
/** Тот же медальон на краю своего сектора. */
const TOKEN = 54
/** Сколько секунд бонус летит с арки на сектор: город за это время успевает подъехать. */
export const LAND = 0.5
/** Как ярко светится сектор, который держит бонус. */
const LIT = 0.8

/** Дуга арки вдоль обода. */
class Bow extends THREE.Curve<THREE.Vector3> {
  private readonly high: number
  private readonly half: number
  constructor(high: number, half: number) { super(); this.high = high; this.half = half }
  override getPoint(t: number, out = new THREE.Vector3()) { const a = Math.PI * (1 - t), p = polar(FAR, Math.cos(a) * this.half); return out.set(p.x, 0.1 + Math.sin(a) * this.high, p.z) }
}
function gate(): THREE.Mesh {
  const top = new Bow(0.6, HALF), low = new Bow(0.3, HALF * 0.9), parts: THREE.BufferGeometry[] = [new THREE.TubeGeometry(top, 56, 0.105, 12), new THREE.TubeGeometry(low, 48, 0.05, 8)]
  for (const k of [-1, 1]) { const p = polar(FAR, k * HALF); parts.push(new THREE.CylinderGeometry(0.17, 0.2, 0.22, 20).translate(p.x, 0.18, p.z), new THREE.CylinderGeometry(0.25, 0.27, 0.06, 20).translate(p.x, 0.11, p.z)) }
  // Перемычки между двумя дугами.
  for (let i = 2; i < 11; i++) { const a = top.getPoint(i / 12), b = low.getPoint(i / 12), bar = new THREE.CylinderGeometry(0.035, 0.035, a.distanceTo(b), 6); bar.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); parts.push(bar) }
  // Арка стоит у дальнего края, где света мало: своя латунь светлее, чем у обода.
  const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ color: '#e6b352', metalness: 0.9, roughness: 0.3, emissive: '#8a5a18', emissiveIntensity: 0.45 }))
  m.castShadow = true; m.renderOrder = FIRST.models
  return m
}

/** Светящийся сектор: держит бонус до конца раунда или возьмёт его, если щёлкнуть. */
class Wedge {
  readonly mesh: THREE.Mesh
  private readonly light: THREE.ShaderMaterial
  power = 0; to = 0
  constructor(shape: THREE.BufferGeometry, l: Layout, wide: number) {
    this.light = new THREE.ShaderMaterial({
      uniforms: { uHalf: { value: (wide * l.step) / 2 }, uPower: { value: 0 }, uFill: { value: 0.1 }, uColor: { value: new THREE.Color() }, uEdge: { value: new THREE.Vector2(l.inner, l.outer) } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: 'varying vec2 vAt; void main() { vAt = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vAt; uniform float uHalf, uPower, uFill; uniform vec3 uColor; uniform vec2 uEdge;
        void main() {
          float r = length(vAt), rim = min((uHalf - abs(atan(vAt.x, vAt.y))) * r, min(r - uEdge.x, uEdge.y - r)), inside = smoothstep(0.0, 0.05, rim);
          float a = inside * (uFill * (0.35 + 0.65 * smoothstep(uEdge.x, uEdge.y, r)) + 0.85 * (1.0 - smoothstep(0.04, 0.17, rim)) + 0.16 * (1.0 - smoothstep(0.1, 0.55, rim))) * uPower;
          if (a < 0.003) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
          #include <colorspace_fragment>
        }`,
    })
    this.mesh = new THREE.Mesh(shape, this.light)
    this.mesh.position.y = 0.094; this.mesh.renderOrder = 4; this.mesh.visible = false
  }
  aim(l: Layout, sector: number, wide: number, color: string, fill: number) { this.mesh.rotation.y = -(slotOf(l, sector) + ((wide - 1) / 2) * l.step); (this.light.uniforms.uColor!.value as THREE.Color).set(color); this.light.uniforms.uFill!.value = fill }
  update(k: number): boolean {
    const busy = Math.abs(this.to - this.power) > 0.004
    this.power = busy ? this.power + (this.to - this.power) * k : this.to
    this.light.uniforms.uPower!.value = this.power
    this.mesh.visible = this.power > 0.01
    return busy
  }
}

interface Lit { bonus: BonusId; wedge: Wedge }
/** Бонус летит с арки на сектор. */
interface Flight { bonus: BonusId; side: Side; sector: number; t: number }

export class Arch {
  /** Стоит вместе с корпусом часов. */
  readonly root = new THREE.Group()
  /** Лежит на циферблате и едет вместе с городом: цвет края и светящиеся секторы. */
  readonly floor = new THREE.Group()
  private readonly l: Layout
  private readonly wide: number
  private readonly shape: THREE.BufferGeometry
  /** Кому из секторов достался знак: значок бонуса встаёт рядом с ним. */
  private readonly signed: (sector: number) => boolean
  private have: Record<Side, BonusId | null> = { left: null, right: null }
  /** Новый бонус вырастает на своём крючке. */
  private readonly age: Record<Side, number> = { left: 9, right: 9 }
  private readonly lit = new Map<number, Lit>()
  private flight: Flight | null = null
  private readonly glow: Wedge
  private stops: View['stops'] = []
  private aim: Aim | null = null
  /** Можно ли сейчас крутить город: иначе бонусы тускнеют. */
  private ready = false; private bright = 0
  private on = false; private show = 0
  /** Обучение ещё не рассказало об арке: её не видно, хотя она уже в правилах. */
  private hidden = false
  /** Город тянут рукой: число поворота идёт рядом с ней, второе такое же у края не нужно. */
  pulled = false
  private tags = 0; private tagsTo = 0
  /** Поворот ещё не начался: от сектора к арке стоят стрелки. */
  private road = false
  /** Цвет края по секторам, у каждого две половины: у нижнего они разные. */
  private readonly arcs: THREE.Vector4[]
  private readonly arcsTo: THREE.Vector4[]

  constructor(l: Layout, signed: (sector: number) => boolean) {
    this.l = l; this.signed = signed
    const wide = (this.wide = sectorsUnderArch(l.sectors)), n = l.sectors / wide, step = l.step * wide
    this.root.add(gate()); this.root.visible = false
    this.shape = new THREE.RingGeometry(l.inner, l.outer, 32, 1, Math.PI / 2 - step / 2, step).rotateX(-Math.PI / 2)
    this.glow = new Wedge(this.shape, l, wide)
    this.arcs = Array.from({ length: n * 2 }, () => new THREE.Vector4()); this.arcsTo = this.arcs.map((v) => v.clone())
    const rim = new THREE.Mesh(new THREE.RingGeometry(5.0, 5.72, 128, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: { uArcs: { value: this.arcs } }, transparent: true, depthWrite: false, toneMapped: false,
      vertexShader: 'varying vec2 vAt; void main() { vAt = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vAt; uniform vec4 uArcs[${n * 2}];
        void main() {
          float turn = mod(atan(vAt.x, vAt.y) + 6.28318531, 6.28318531) / ${step.toFixed(8)}, spot = min(floor(turn), ${(n - 1).toFixed(1)}), part = turn - spot, r = length(vAt);
          vec4 c = uArcs[int(spot) * 2 + (part < 0.5 ? 0 : 1)];
          float edge = min(min(part, 1.0 - part) * ${step.toFixed(8)} * r - 0.06, min(r - 5.03, 5.69 - r));
          float a = c.a * smoothstep(0.0, 0.03, edge) * mix(1.0, 0.62, smoothstep(0.03, 0.12, edge));
          if (a < 0.004) discard;
          gl_FragColor = vec4(c.rgb, a);
          #include <colorspace_fragment>
        }`,
    }))
    rim.position.y = 0.1; rim.renderOrder = 3
    this.floor.add(rim, this.glow.mesh)
  }

  private first(sector: number) { return sector - (sector % this.wide) }
  /** Середина секторов, которые встают под арку вместе: угол от двенадцати с учётом поворота. */
  private angle(sector: number) { return slotOf(this.l, this.first(sector)) + ((this.wide - 1) / 2) * this.l.step + this.l.spin }

  // ── состояние ──

  /** Привести к состоянию забега сразу. */
  set(run: RunState) {
    const { arch } = run
    this.flight = null
    this.on = !!arch && !this.hidden
    this.show = this.on ? 1 : 0
    this.have = { left: arch?.left ?? null, right: arch?.right ?? null }
    this.age.left = this.age.right = 9
    this.hold(run)
    for (const x of this.lit.values()) x.wedge.power = x.wedge.to
  }
  /** Какие секторы держат бонус. Тот, к которому бонус ещё летит, загорится, когда он долетит. */
  private hold({ arch }: RunState) {
    const now = new Map((arch?.lit ?? []).filter((x) => x.sector % this.wide === 0).map((x) => [x.sector, x.bonus]))
    for (const [sector, x] of this.lit) if (now.get(sector) !== x.bonus) x.wedge.to = 0
    for (const [sector, bonus] of now) {
      let x = this.lit.get(sector)
      if (!x) { x = { bonus, wedge: new Wedge(this.shape, this.l, this.wide) }; this.lit.set(sector, x); this.floor.add(x.wedge.mesh) }
      x.bonus = bonus
      x.wedge.aim(this.l, sector, this.wide, TINT[bonus], 0.13)
      x.wedge.to = this.flight?.sector === sector ? 0 : LIT
    }
  }
  /** Новый вид: кого можно повернуть, на кого смотрит мышь. */
  sync(view: View) {
    const { run, tool, playing, stops } = view, free = !tool || tool.type === 'city'
    if (!run) return
    this.on = !!run.arch && !this.hidden
    this.ready = !playing && stops.length > 0
    this.aim = view.aim
    this.road = !tool
    if (this.ready) this.stops = stops
    this.tagsTo = this.ready && free && !view.chain ? 1 : 0
    const n = this.arcs.length / 2, c = new THREE.Color()
    for (const v of this.arcsTo) v.w = 0
    if (this.ready) for (const { sector, side } of stops) {
      const id = this.have[side], k = sector / this.wide, both = stops.some((s) => s.sector === sector && s.side !== side), hot = this.aim?.sector === sector && this.aim.side === side
      if (!id || k >= n) continue
      c.set(DEEP[id])
      // Углы растут по ходу стрелки, поэтому у нижнего сектора первая половина правая.
      for (const half of both ? [side === 'right' ? 0 : 1] : [0, 1]) this.arcsTo[k * 2 + half]!.set(c.r, c.g, c.b, (free ? 0.78 : 0.4) * (this.aim && !hot ? 0.55 : 1))
    }
    const target = this.aim && this.have[this.aim.side]
    if (target) this.glow.aim(this.l, this.first(this.aim!.sector), this.wide, TINT[target], 0.2)
    this.glow.to = target && !playing ? 1 : 0
    if (!playing) this.hold(run)
  }
  veil(hidden: boolean) { this.hidden = hidden }
  /** Поворот засчитан: бонус летит на сектор. */
  spun(e: Extract<GameEvent, { type: 'spun' }>) {
    this.have[e.side] = null
    this.flight = settings.calm ? null : { bonus: e.bonus, side: e.side, sector: e.sector, t: 0 }
    this.glow.to = 0
  }
  /** На пустой крючок пришёл новый бонус. */
  refill(e: Extract<GameEvent, { type: 'bonuses' }>) {
    for (const side of SIDES) if (e[side] !== this.have[side]) { this.have[side] = e[side]; this.age[side] = settings.calm ? 9 : 0 }
  }
  /** Раунд кончился: бонусы гаснут. */
  dim() { for (const x of this.lit.values()) x.wedge.to = 0 }

  update(dt: number): boolean {
    const soon = 1 - Math.exp(-dt * 12)
    let busy = false
    const glide = (now: number, to: number) => { if (Math.abs(to - now) < 0.004) return to; busy = true; return now + (to - now) * (settings.calm ? 1 : soon) }
    this.show = glide(this.show, this.on ? 1 : 0); this.tags = glide(this.tags, this.tagsTo); this.bright = glide(this.bright, this.ready ? 1 : 0)
    this.root.visible = this.show > 0.01
    this.root.scale.y = Math.max(0.01, this.show); this.root.position.y = (this.show - 1) * 0.2
    for (const side of SIDES) if (this.age[side] < 1) { this.age[side] += dt; busy = true }
    if (this.flight && (this.flight.t += dt) >= LAND) { const x = this.lit.get(this.flight.sector); this.flight = null; if (x) { x.wedge.power = 1.6; x.wedge.to = LIT } }
    if (this.flight) busy = true
    this.arcsTo.forEach((to, i) => { const v = this.arcs[i]!; if (to.w > 0) { v.x = to.x; v.y = to.y; v.z = to.z } v.w = glide(v.w, to.w) })
    if (this.glow.update(soon)) busy = true
    for (const [sector, x] of this.lit) { if (x.wedge.update(soon)) busy = true; else if (!x.wedge.to && this.flight?.sector !== sector) { x.wedge.mesh.removeFromParent(); this.lit.delete(sector) } }
    return busy
  }

  // ── рисунок ──

  /** Где висит бонус: точка на конце арки и сдвиг, чтобы медальон не заходил под полосу раундов. */
  private hook(fx: Fx, side: Side) { const q = polar(FAR, side === 'left' ? -HALF : HALF), p = new THREE.Vector3(q.x, HOOK, q.z), { x, y } = fx.at(p), down = Math.min(0, -LANE.low - MEDAL / 2 - 3 - y); return { p, x, y: y + down, down } }
  /** Середина медальона на экране в пикселях макета, y растёт вверх. */
  spot(fx: Fx, side: Side) { const { x, y } = this.hook(fx, side); return { x, y } }
  /** Какой бонус под точкой экрана: на арке или на краю своего сектора. */
  under(fx: Fx, x: number, y: number): { id: BonusId; key: string; x: number; y: number } | null {
    if (!this.on) return null
    for (const side of SIDES) { const id = this.have[side], at = this.spot(fx, side); if (id && Math.hypot(at.x - x, at.y - y) < MEDAL / 2) return { id, key: side, ...at } }
    for (const [sector, { bonus, wedge }] of this.lit) if (wedge.to) { const at = this.token(fx, sector); if (Math.hypot(at.x - x, at.y - y) < 30) return { id: bonus, key: 'lit' + sector, x: at.x, y: at.y } }
    return null
  }
  /** Медальон на краю своего сектора: если место занято знаком, рядом с ним. up: сдвиг вверх, чтобы внизу его не закрывали часы подноса. */
  token(fx: Fx, sector: number) {
    const q = polar(RAIL, this.angle(sector) + (this.wide === 1 && this.signed(sector) ? 0.92 / RAIL : 0)), p = new THREE.Vector3(q.x, 0.2, q.z), { x, y } = fx.at(p)
    const up = Math.abs(x - fx.wide / 2) < TRAY.half ? Math.max(0, -TRAY.top + TOKEN / 2 + 4 - y) : 0
    return { p, up, x, y: y + up }
  }

  /** power меньше единицы: сейчас бонус не взять. */
  private medal(fx: Fx, p: THREE.Vector3, id: BonusId, o: { x?: number; y?: number; size: number; alpha: number; power?: number }) {
    const { icon, badge } = defs.get(id)!, { x = 0, y = 0, size, alpha, power } = o, look = { alpha, power, top: true }
    fx.icon('medal', p, { ...look, x, y, size, color: TINT[id] })
    fx.icon(icon, p, { ...look, x, y: y + size * 0.1, size: size * 0.55 })
    fx.text(badge, p, { ...look, x, y: y - size * 0.25, size: size * 0.24 })
  }

  draw(fx: Fx) {
    if (this.show < 0.02) return
    // Секторы, которые держат бонус: медальон остался на краю.
    for (const [sector, { bonus, wedge }] of this.lit) if (wedge.power > 0.02) { const { p, up } = this.token(fx, sector); this.medal(fx, p, bonus, { y: up, size: TOKEN, alpha: Math.min(1, wedge.power / LIT) }) }
    if (this.aim && this.road && this.tags > 0.02) this.arrows(fx, this.aim)
    for (const side of SIDES) {
      const id = this.have[side]
      if (!id) continue
      const { p, down } = this.hook(fx, side), born = Math.min(1, this.age[side] / 0.34), hot = this.aim?.side === side, size = MEDAL * this.show * ease.back(born) * (hot ? 1.1 : 1)
      if (hot || born < 1) fx.icon('glow', p, { y: down, size: size * 2.2, color: TINT[id], light: 1, alpha: 0.75 * (hot ? 1 : 1 - born), top: true })
      this.medal(fx, p, id, { y: down, size, alpha: this.show, power: 0.42 + 0.58 * this.bright })
    }
    if (this.tags > 0.02) this.numbers(fx)
    this.fly(fx)
  }
  /** От сектора к арке по ободу: игрок видит, какой дорогой поедет город. */
  private arrows(fx: Fx, { sector, side }: Aim) {
    const id = this.have[side]
    if (!id) return
    const way = side === 'left' ? 1 : -1, from = Math.abs(((this.angle(sector) + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI), spin = (a: number) => way * a + (way > 0 ? 0 : Math.PI)
    for (let a = from - (this.l.step * this.wide) / 2 - 0.04; a > 0.1; a -= 0.17) { const q = polar(RAIL, -way * a), p = new THREE.Vector3(q.x, 0.12, q.z); for (const [size, color] of [[0.56, '#141b45'], [0.4, TINT[id]]] as const) fx.icon('arrow', p, { size, flat: true, spin: spin(a), color, alpha: this.tags }) }
  }
  /** Что закрывать нельзя: медальоны арки и секторов, прибавки у края. Таблички домов обходят эти места. */
  boxes(fx: Fx): Box[] {
    if (!this.on) return []
    return [
      ...SIDES.filter((s) => this.have[s]).map((s) => ({ ...this.spot(fx, s), w: MEDAL, h: MEDAL })),
      ...[...this.lit].filter(([, x]) => x.wedge.to).map(([sector]) => { const { x, y } = this.token(fx, sector); return { x, y, w: TOKEN, h: TOKEN } }),
      ...(this.tagsTo ? this.seats(fx).map(({ x, y, w, h }) => ({ x, y, w, h })) : []),
    ]
  }
  /** Прибавка каждого поворота: табличка у края своего сектора. */
  private seats(fx: Fx) {
    const size = this.l.sectors > 12 ? 16 : 18, high = highOf(size), { wide } = fx, hooks = SIDES.map((s) => this.spot(fx, s))
    return this.stops.flatMap(({ sector, side, diff }) => {
      const id = this.have[side]
      // Поворот без прибавки молчит: нули у края только закрывают город.
      if (!id || (diff === 0 && !(this.aim?.sector === sector && this.aim.side === side))) return []
      const q = polar(6.12, this.angle(sector)), p = new THREE.Vector3(q.x, 0.1, q.z), at = fx.at(p)
      const marks: Mark[] = [diff === null ? { icon: defs.get(id)!.icon } : { text: (diff > 0 ? '+' : diff < 0 ? '−' : '') + num(Math.abs(diff)), icon: 'coin' }], w = widthOf(fx, marks, size)
      let { x, y } = at
      // У нижнего сектора две дороги, поэтому и таблички две.
      if (this.stops.some((s) => s.sector === sector && s.side !== side)) x += (side === 'left' ? -1 : 1) * (w / 2 + 3)
      const far = Math.abs(x - wide / 2)
      if (far < LANE.half) y = Math.min(y, -LANE.low - high / 2 - 4)
      if (far < TRAY.half) y = Math.max(y, -TRAY.top + high / 2 + 4)
      for (const h of hooks) if (Math.abs(h.x - x) < (MEDAL + w) / 2 && Math.abs(h.y - y) < (MEDAL + high) / 2) y = h.y - (MEDAL + high) / 2 - 1
      return [{ x, y, w, h: high, p, at, marks, size, id, zero: !diff && diff !== null, hot: this.aim?.sector === sector && this.aim.side === side }]
    })
  }
  private numbers(fx: Fx) {
    for (const { x, y, p, at, marks, size, id, zero, hot } of this.seats(fx)) if (!hot || !this.pulled) tag(fx, p, marks, { x: x - at.x, y: y - at.y, size: size * (hot ? 1.2 : 1), alpha: this.tags * (this.aim && !hot ? 0.6 : 1), kind: zero ? 'dull' : 'boon', color: zero ? undefined : TINT[id] })
  }
  private fly(fx: Fx) {
    const f = this.flight
    if (!f) return
    const { p, down } = this.hook(fx, f.side), k = Math.min(1, f.t / LAND), u = ease.inOut(k), a = fx.at(p), b = this.token(fx, f.sector), lift = Math.sin(k * Math.PI) * 26
    fx.icon('glow', p, { x: (b.x - a.x) * u, y: down + (b.y - a.y - down) * u + lift, size: MEDAL * 2, color: TINT[f.bonus], light: 1, alpha: 0.8, top: true })
    this.medal(fx, p, f.bonus, { x: (b.x - a.x) * u, y: down + (b.y - a.y - down) * u + lift, size: MEDAL + (TOKEN - MEDAL) * u + Math.sin(k * Math.PI) * 16, alpha: 1 })
  }
}
