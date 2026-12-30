import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import { bonuses } from '../content/bonuses.ts'
import { sectorsUnderArch } from '../content/rules.ts'
import type { BonusId, Gate, RunState } from '../core/types.ts'
import { num } from '../ui/dom.ts'
import type { Fx } from './fx.ts'
import { FIRST, LANE, polar, RAIL, slotOf, TRAY, turnSpot, TWIST, type Box, type Layout } from './layout.ts'
import { ease } from './motion.ts'
import { highOf, tag, widthOf, type Mark } from './tag.ts'

// Арки на ободе. Они стоят, а город крутится под ними. Каждая светит на своё место цветом бонуса: кто стоит в свете, когда завели ключ, держит бонус до конца раунда.

const defs = new Map(bonuses.map((b) => [b.id, b]))
/** Цвет бонуса: медальон, свет арки и сектор, который бонус держит. */
export const TINT = Object.fromEntries(bonuses.map((b) => [b.id, b.tint])) as Record<BonusId, string>
/** Ноги арки: угол от её середины и радиус. Высота свода. Медальон в пикселях макета. */
const HALF = THREE.MathUtils.degToRad(13), FAR = 5.93, HIGH = 1.75, MEDAL = 74
/** Вверху арка ниже: над ней полоса раундов. angle от двенадцати. */
const tall = (angle: number) => 0.78 - 0.22 * Math.cos(angle)
/** Тот же медальон на краю сектора, который держит бонус. */
const TOKEN = 54
/** Сколько секунд бонус летит с арки на сектор. */
export const LAND = 0.5
/** Как ярко горит свет арки: над зданиями и над пустым местом. И сектор, который держит бонус. */
const FULL = 1, IDLE = 0.5, LIT = 0.55

/** Свод вдоль обода. */
class Bow extends THREE.Curve<THREE.Vector3> {
  private readonly high: number
  private readonly half: number
  constructor(high: number, half: number) { super(); this.high = high; this.half = half }
  override getPoint(t: number, out = new THREE.Vector3()) { const a = Math.PI * (1 - t), p = polar(FAR, Math.cos(a) * this.half); return out.set(p.x, 0.1 + Math.sin(a) * this.high, p.z) }
}
let brass: { shape: THREE.BufferGeometry; metal: THREE.Material } | null = null
/** Арка у двенадцати. На своё место её поворачивает группа. */
function gate(): THREE.Mesh {
  if (!brass) {
    const top = new Bow(HIGH, HALF), low = new Bow(HIGH * 0.72, HALF * 0.86), parts: THREE.BufferGeometry[] = [new THREE.TubeGeometry(top, 48, 0.1, 12), new THREE.TubeGeometry(low, 40, 0.05, 8)]
    for (const k of [-1, 1]) { const p = polar(FAR, k * HALF); parts.push(new THREE.CylinderGeometry(0.17, 0.2, 0.22, 20).translate(p.x, 0.18, p.z), new THREE.CylinderGeometry(0.25, 0.27, 0.06, 20).translate(p.x, 0.11, p.z)) }
    // Перемычки между двумя сводами.
    for (let i = 2; i < 11; i++) { const a = top.getPoint(i / 12), b = low.getPoint(i / 12), bar = new THREE.CylinderGeometry(0.035, 0.035, a.distanceTo(b), 6); bar.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); parts.push(bar) }
    // У дальнего края света мало: своя латунь светлее, чем у обода.
    brass = { shape: mergeGeometries(parts), metal: new THREE.MeshStandardMaterial({ color: '#e6b352', metalness: 0.9, roughness: 0.3, emissive: '#8a5a18', emissiveIntensity: 0.45 }) }
    brass.shape.userData.shared = true
  }
  const m = new THREE.Mesh(brass.shape, brass.metal)
  m.castShadow = true; m.renderOrder = FIRST.models
  return m
}

/** Светящийся сектор: свет арки или сектор, который держит бонус. */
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

/** Арка на своём месте. gone: ход кончился, она уходит, а новая встаёт в другом месте. */
interface Stand { place: number; bonus: BonusId; node: THREE.Group; beam: Wedge; age: number; show: number; gone: boolean }
interface Lit { sector: number; bonus: BonusId; wedge: Wedge }
/** Бонус летит с арки на сектор. */
interface Flight { bonus: BonusId; place: number; sector: number; t: number }

export class Arch {
  /** Стоят вместе с часами: арки и их свет. */
  readonly root = new THREE.Group()
  /** Лежат на блюде и едут вместе с городом: секторы, которые держат бонус. */
  readonly floor = new THREE.Group()
  private readonly l: Layout
  private readonly wide: number
  private readonly shape: THREE.BufferGeometry
  /** Кому из секторов достался знак: медальон бонуса встаёт рядом с ним. */
  private readonly signed: (sector: number) => boolean
  private stands: Stand[] = []
  private readonly lit = new Map<string, Lit>()
  private flights: Flight[] = []
  /** Город повёрнут так, как игрок видит его сейчас: место, на котором стоит сектор 0. */
  private at = 0
  /** Сколько монет прибавляет ходу каждая арка. Пусто в тумане и на показе. */
  private gifts: readonly number[] = []
  private tags = 0
  /** Обучение ещё не рассказало об арке: её не видно, хотя она уже в правилах. */
  private hidden = false

  constructor(l: Layout, signed: (sector: number) => boolean) {
    this.l = l; this.signed = signed
    this.wide = sectorsUnderArch(l.sectors)
    const step = l.step * this.wide
    this.shape = new THREE.RingGeometry(l.inner, l.outer, 32, 1, Math.PI / 2 - step / 2, step).rotateX(-Math.PI / 2)
  }

  /** Середина арки: угол от двенадцати. */
  private angle(place: number) { return slotOf(this.l, place) + ((this.wide - 1) / 2) * this.l.step }
  /** Первый из секторов города, которые стоят на этом месте. */
  private sector(place: number, at = this.at) { return (place - at + this.l.sectors) % this.l.sectors }

  // ── состояние ──

  private stand({ place, bonus }: Gate, age: number): Stand {
    const node = new THREE.Group(), beam = new Wedge(this.shape, this.l, this.wide)
    node.add(gate()); node.rotation.y = -this.angle(place)
    beam.aim(this.l, place, this.wide, TINT[bonus], 0.16)
    this.root.add(node, beam.mesh)
    return { place, bonus, node, beam, age, show: age ? 1 : 0, gone: false }
  }
  /** Привести к состоянию забега сразу. */
  set(run: RunState) {
    for (const s of this.stands) { s.node.removeFromParent(); s.beam.mesh.removeFromParent() }
    this.flights = []; this.at = run.turned ?? 0
    this.stands = this.hidden ? [] : (run.arch?.gates ?? []).map((g) => this.stand(g, 9))
    this.hold(run)
    for (const x of this.lit.values()) x.wedge.power = x.wedge.to
  }
  /** Какие секторы держат бонус с прошлого хода. */
  private hold({ arch }: RunState) {
    const now = new Map((arch?.lit ?? []).filter((x) => x.sector % this.wide === 0).map((x) => [`${x.sector} ${x.bonus}`, x]))
    for (const [key, x] of this.lit) if (!now.has(key)) x.wedge.to = 0
    for (const x of now.values()) this.light(x.sector, x.bonus)
  }
  private light(sector: number, bonus: BonusId, landed = true) {
    const key = `${sector} ${bonus}`
    let x = this.lit.get(key)
    if (!x) { x = { sector, bonus, wedge: new Wedge(this.shape, this.l, this.wide) }; this.lit.set(key, x); x.wedge.aim(this.l, sector, this.wide, TINT[bonus], 0.1); this.floor.add(x.wedge.mesh) }
    if (landed) x.wedge.to = LIT
  }
  /** Новый вид: кто сейчас стоит под арками и что это даёт. */
  sync(view: View) {
    const { run, tool, playing } = view
    if (!run) return
    this.at = tool?.type === 'city' ? tool.to : run.turned ?? 0
    if (this.hidden) return
    if (!playing) {
      const gates = run.arch?.gates ?? [], same = gates.length === this.stands.filter((s) => !s.gone).length && gates.every((g) => this.stands.some((s) => !s.gone && s.place === g.place && s.bonus === g.bonus))
      if (!same) this.raise(gates)
      this.hold(run)
    }
    const f = view.preview?.ok ? view.preview.forecast : view.forecast, home = new Set(run.rings.flatMap((r) => r.flatMap((b, sector) => (b ? [sector] : []))))
    this.gifts = playing || !f || f.hidden || view.chain ? [] : f.parts.gates
    for (const s of this.stands) if (!s.gone) s.beam.to = Array.from({ length: this.wide }, (_, i) => this.sector(s.place + i)).some((x) => home.has(x)) ? FULL : IDLE
  }
  veil(hidden: boolean) { this.hidden = hidden; if (hidden) for (const s of this.stands) s.gone = true }
  /** Арки встают в новых местах, прежние уходят. */
  raise(gates: readonly Gate[]) {
    if (this.hidden) return
    for (const s of this.stands) s.gone = true
    const calm = settings.calm ? 9 : 0
    for (const g of gates) { const s = this.stand(g, calm); s.beam.to = IDLE; this.stands.push(s) }
  }
  /** Завели ключ: кто стоит в свете, берёт бонус. Уровень достаётся одному зданию, о нём скажет своё событие. */
  take() {
    for (const s of this.stands) if (!s.gone && !defs.get(s.bonus)!.level) this.send(s, this.sector(s.place))
  }
  /** Арка подняла уровень зданию в этом секторе. */
  grant(sector: number) { const first = sector - (sector % this.wide), s = this.stands.find((x) => !x.gone && defs.get(x.bonus)!.level && this.sector(x.place) === first); if (s) this.flights.push({ bonus: s.bonus, place: s.place, sector: first, t: settings.calm ? LAND : 0 }) }
  private send({ bonus, place }: Stand, sector: number) {
    this.light(sector, bonus, settings.calm || this.lit.has(`${sector} ${bonus}`))
    if (!settings.calm) this.flights.push({ bonus, place, sector, t: 0 })
  }
  /** Раунд кончился: бонусы гаснут. */
  dim() { this.flights = []; for (const x of this.lit.values()) x.wedge.to = 0 }

  update(dt: number): boolean {
    const soon = 1 - Math.exp(-dt * 12), want = this.gifts.length ? 1 : 0
    let busy = false
    if (this.tags !== want) { this.tags = Math.abs(want - this.tags) < 0.02 || settings.calm ? want : this.tags + (want - this.tags) * soon; busy = true }
    for (const s of this.stands) {
      if (s.age < 1) { s.age += dt; busy = true }
      const to = s.gone ? 0 : 1
      if (s.show !== to) { s.show = Math.abs(to - s.show) < 0.01 || settings.calm ? to : s.show + (to - s.show) * soon; busy = true }
      if (s.gone) s.beam.to = 0
      if (s.beam.update(soon)) busy = true
      s.node.scale.y = Math.max(0.01, s.show * tall(this.angle(s.place))); s.node.position.y = (s.show - 1) * 0.2
    }
    this.stands = this.stands.filter((s) => { const over = s.gone && s.show < 0.01; if (over) { s.node.removeFromParent(); s.beam.mesh.removeFromParent() } return !over })
    for (const f of this.flights) { f.t += dt; busy = true; if (f.t >= LAND) { const x = this.lit.get(`${f.sector} ${f.bonus}`); if (x) { x.wedge.power = 1.6; x.wedge.to = LIT } } }
    this.flights = this.flights.filter((f) => f.t < LAND)
    for (const [key, x] of this.lit) { if (x.wedge.update(soon)) busy = true; else if (!x.wedge.to && !this.flights.some((f) => `${f.sector} ${f.bonus}` === key)) { x.wedge.mesh.removeFromParent(); this.lit.delete(key) } }
    return busy
  }

  // ── рисунок ──

  /** Где висит медальон: под сводом, но не под полосой раундов и не за подносом. */
  private hook(fx: Fx, place: number) {
    const a = this.angle(place), q = polar(FAR, a), p = new THREE.Vector3(q.x, 0.1 + HIGH * tall(a) * 0.74, q.z), { x, y } = fx.at(p), far = Math.abs(x - fx.wide / 2)
    const shift = Math.min(0, -LANE.low - MEDAL / 2 - 3 - y) + (far < TRAY.half ? Math.max(0, -TRAY.top + MEDAL / 2 + 4 - y) : 0)
    return { p, x, y: y + shift, shift }
  }
  /** Середина медальона арки на этом месте, в пикселях макета, y растёт вверх. Карточка новинки летит сюда раньше, чем арка вырастет. */
  spot(fx: Fx, place: number) { const { x, y } = this.hook(fx, place); return { x, y } }
  /** Какой бонус под точкой экрана: на арке или на краю своего сектора. */
  under(fx: Fx, x: number, y: number): { id: BonusId; key: string; x: number; y: number } | null {
    for (const s of this.stands) if (!s.gone) { const at = this.hook(fx, s.place); if (Math.hypot(at.x - x, at.y - y) < MEDAL / 2) return { id: s.bonus, key: 'gate' + s.place, x: at.x, y: at.y } }
    for (const [key, { sector, bonus, wedge }] of this.lit) if (wedge.to) { const at = this.token(fx, sector, bonus); if (Math.hypot(at.x - x, at.y - y) < 30) return { id: bonus, key: 'lit' + key, x: at.x, y: at.y } }
    return null
  }
  /** Медальон на краю своего сектора: если место занято знаком или другим бонусом, рядом с ним. */
  private token(fx: Fx, sector: number, bonus: BonusId) {
    const row = [...this.lit.values()].filter((x) => x.sector === sector).findIndex((x) => x.bonus === bonus), side = (this.wide === 1 && this.signed(sector) ? 0.92 : 0) + Math.max(0, row) * 0.76
    const q = polar(RAIL, this.angle(sector) + this.l.spin + side / RAIL), p = new THREE.Vector3(q.x, 0.2, q.z), { x, y } = fx.at(p)
    const up = Math.abs(x - fx.wide / 2) < TRAY.half ? Math.max(0, -TRAY.top + TOKEN / 2 + 4 - y) : 0
    return { p, up, x, y: y + up }
  }
  private medal(fx: Fx, p: THREE.Vector3, id: BonusId, o: { x?: number; y?: number; size: number; alpha: number; power?: number }) {
    const { icon, badge } = defs.get(id)!, { x = 0, y = 0, size, alpha, power } = o, look = { alpha, power, top: true }
    fx.icon('medal', p, { ...look, x, y, size, color: TINT[id] })
    fx.icon(icon, p, { ...look, x, y: y + size * 0.1, size: size * 0.55 })
    fx.text(badge, p, { ...look, x, y: y - size * 0.25, size: size * 0.24 })
  }

  draw(fx: Fx) {
    for (const { sector, bonus, wedge } of this.lit.values()) if (wedge.power > 0.02) { const { p, up } = this.token(fx, sector, bonus); this.medal(fx, p, bonus, { y: up, size: TOKEN, alpha: Math.min(1, wedge.power / LIT) }) }
    for (const s of this.stands) {
      const { p, shift } = this.hook(fx, s.place), born = Math.min(1, s.age / 0.34), size = MEDAL * s.show * ease.back(born), warm = Math.max(0, (s.beam.power - IDLE) / (FULL - IDLE))
      fx.icon('glow', p, { y: shift, size: size * 2.1, color: TINT[s.bonus], light: 1, alpha: s.show * Math.max(1 - born, 0.18 + 0.42 * warm), top: true })
      this.medal(fx, p, s.bonus, { y: shift, size, alpha: s.show })
    }
    if (this.tags > 0.02) for (const { x, y, p, at, marks, size, id } of this.seats(fx)) tag(fx, p, marks, { x: x - at.x, y: y - at.y, size, alpha: this.tags, kind: 'boon', color: TINT[id] })
    for (const f of this.flights) {
      const from = this.hook(fx, f.place), k = Math.min(1, f.t / LAND), u = ease.inOut(k), a = fx.at(from.p), b = this.token(fx, f.sector, f.bonus), lift = Math.sin(k * Math.PI) * 26, x = (b.x - a.x) * u, y = from.shift + (b.y - a.y - from.shift) * u + lift
      fx.icon('glow', from.p, { x, y, size: MEDAL * 2, color: TINT[f.bonus], light: 1, alpha: 0.8, top: true })
      this.medal(fx, from.p, f.bonus, { x, y, size: MEDAL + (TOKEN - MEDAL) * u + Math.sin(k * Math.PI) * 16, alpha: 1 })
    }
  }
  /** Что закрывать нельзя: медальоны арок и секторов, прибавки арок. Таблички домов обходят эти места. */
  boxes(fx: Fx): Box[] {
    return [
      ...this.stands.filter((s) => !s.gone).map((s) => { const { x, y } = this.hook(fx, s.place); return { x, y, w: MEDAL, h: MEDAL } }),
      ...[...this.lit.values()].filter((x) => x.wedge.to).map(({ sector, bonus }) => { const { x, y } = this.token(fx, sector, bonus); return { x, y, w: TOKEN, h: TOKEN } }),
      ...this.seats(fx).map(({ x, y, w, h }) => ({ x, y, w, h })),
    ]
  }
  /** Прибавка каждой арки: табличка сбоку от медальона, с наружной стороны. Арка над пустым местом молчит. */
  private seats(fx: Fx) {
    return this.stands.filter((s) => !s.gone).flatMap((s, i) => {
      const gift = this.gifts[i]
      if (!gift) return []
      const size = 19, marks: Mark[] = [{ text: (gift > 0 ? '+' : '−') + num(Math.abs(gift)), icon: 'coin' }], w = widthOf(fx, marks, size), h = highOf(size), { p, x, y } = this.hook(fx, s.place), side = x < fx.wide / 2 ? -1 : 1
      // На высоте кнопки поворота сбоку места нет: прибавка встаёт под медальон.
      const low = Math.abs(y - fx.at(new THREE.Vector3().copy(turnSpot(side))).y) < (TWIST + h) / 2
      return [{ x: low ? x : x + side * ((MEDAL + w) / 2 - 2), y: low ? y - (MEDAL + h) / 2 + 5 : y, w, h, p, at: fx.at(p), marks, size, id: s.bonus }]
    })
  }
}
