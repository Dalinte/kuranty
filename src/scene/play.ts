import * as THREE from 'three'
import { settings } from '../app/settings.ts'
import { num } from '../ui/dom.ts'
import { pace } from '../content/rules.ts'
import type { Basket, Cell, GameEvent, GoodId, Source } from '../core/types.ts'
import { LAND, TINT, type Arch } from './arch.ts'
import { goodColor } from './atlas.ts'
import type { Load } from './basket.ts'
import { kindOf, lightOf, type City, type House } from './city.ts'
import type { Dish } from './dish.ts'
import type { Fx } from './fx.ts'
import type { Hand } from './hand.ts'
import type { Labels } from './labels.ts'
import { angleOf, LANE, polar, RAIL, type Layout } from './layout.ts'
import { ease } from './motion.ts'
import type { Signs } from './signs.ts'
import { highOf, into, listOf as list, marksOf, tag, type Mark } from './tag.ts'

/** Всё, что участвует в показе. */
export interface Cast { l: Layout; dish: Dish; arch: Arch; city: City; hand: Hand; load: Load; fx: Fx; signs: Signs; tower: Tower }
/** Башня в центре: size это обычный масштаб модели, height её высота в сцене. */
export interface Tower { node: THREE.Object3D; size: number; height: number }

const GOLD = '#ffc766', CHIME = '#8fd3ff', GREEN = '#b7f06a'
const UP = new THREE.Vector3(0, 1, 0)
/** У кого самая высокая точка модели это труба. */
const SMOKY = new Set(['bakery', 'house', 'tavern', 'apprentice', 'foundry', 'oven', 'burrow', 'gallery'])
/** Высота цифр рассказа. Короче этого времени рассказ не прочесть, и здание работает как на быстрой скорости. */
const SAY = 22, SHORT = 0.34
/** Сколько висит число интерфейса: src/ui/fly.ts. */
const POP = 0.8

/** Журнал в движение. Правил не знает: кто, куда и сколько, всё написано в событии. */
export class Play {
  private readonly c: Cast
  private lastWave = -1
  private now = 0
  private readonly kick: (k: number) => void
  private readonly labels: Labels
  constructor(cast: Cast, labels: Labels, kick: (k: number) => void) { this.c = cast; this.labels = labels; this.kick = kick }
  tick(dt: number) { this.now += dt }

  // ── рассказ: здание, о котором просит журнал, показывает всю свою историю и укладывается в отведённое время ──
  /** Доля рассказа: столько слышно отклик соседа. */
  private beat = 0.3
  /** Кто сейчас рассказывает, с какого мига и сколько у него времени. */
  private hero: { uid: number; since: number; span: number } | null = null
  /** Сколько времени у этого события. Отклик соседа приходит после чужого рассказа и говорит короче. 0: рассказа не будет. */
  private room(h: House | undefined): number {
    const { hero } = this
    if (!hero || hero.span < SHORT) return 0
    return h?.uid === hero.uid && this.now - hero.since < hero.span * 0.6 ? hero.span : this.beat * 2
  }
  /** Что уже висит над каждой крышей: до какого мига и на каком этаже. Число интерфейса и вторая табличка не ложатся друг на друга. */
  private readonly hung = new Map<number, { from: number; to: number; row: number }[]>()
  private hang(uid: number, from: number, to: number): number {
    const all = (this.hung.get(uid) ?? []).filter((x) => x.to > this.now), taken = new Set(all.filter((x) => x.from < this.now + to - 0.02 && x.to > this.now + from + 0.02).map((x) => x.row))
    let row = 0
    while (taken.has(row)) row++
    this.hung.set(uid, [...all, { from: this.now + from, to: this.now + to, row }])
    return row
  }
  /** Этаж последнего числа интерфейса над домом. */
  private readonly rows = new Map<number, number>()
  private count(h: House | undefined) { if (h) this.rows.set(h.uid, this.hang(h.uid, 0, POP)) }
  /** На сколько пикселей макета поднять число интерфейса, чтобы оно не легло на таблички дома. */
  lift(uid: number) { return (this.rows.get(uid) ?? 0) * 48 }
  /** Табличка над крышей: вырастает, держится и гаснет. Под полосу раундов не заходит. */
  private say(h: House, marks: Mark[], from: number, to: number) {
    const { fx, city } = this.c, life = to - from, high = highOf(SAY), up = this.hang(h.uid, from, to) * high
    fx.play(life, (_, t) => {
      const p = city.point(h, 0.06 + h.height * h.size), grow = settings.calm ? 1 : ease.back(Math.min(1, t / 0.15))
      tag(fx, p, marks, { y: Math.min(6 + high / 2 + up, -LANE.low - high / 2 - fx.at(p).y), size: SAY * grow, alpha: Math.min(1, t * 14, (life - t) * 9) })
    }, from)
  }
  /** Откуда вылетает товар: из таблички над крышей. */
  private crown = (h: House) => () => this.c.city.point(h, 0.32 + h.height * h.size)
  private put(h: House, good: GoodId, n: number, room: number) {
    this.say(h, [{ text: '+' + n, icon: good }], 0, room * 0.66)
    this.fly(good, n, this.crown(h), this.toBasket, { delay: room * 0.36, life: room * 0.36, gap: room * 0.035, land: (k) => this.c.load.land(good, k) })
  }
  /** Товар уходит из корзины в дом, над домом видно сколько. */
  private take(h: House, goods: Basket, room: number, until: number) {
    this.say(h, marksOf(goods), room * 0.06, room * until)
    for (const [id, n] of list(goods)) this.fly(id, n, this.toBasket, this.toHouse(h), { life: room * 0.28, gap: room * 0.03 })
  }
  private convert(h: House, from: Basket, made: Basket, room: number) {
    const { city, fx, load } = this.c
    // Касание стрелки отмечает маленький прыжок, большой достаётся работе.
    city.jump(h, 0.12, 0.2)
    this.take(h, from, room, 0.4)
    fx.after(room * 0.4, () => { city.jump(h, 0.42, 0.34); city.light(h, 0.9, 1.2); city.stir(h); this.puff(h); this.halo(h, lightOf(h.id)) })
    this.say(h, [...marksOf(from).slice(0, 2), into, ...marksOf(made).slice(0, 2)], room * 0.42, room * 0.99)
    for (const [id, n] of list(made)) this.fly(id, n, this.crown(h), this.toBasket, { delay: room * 0.66, life: room * 0.25, gap: room * 0.025, land: (k) => load.land(id, k) })
  }

  // ── откуда идёт событие ──
  private house(s: Source | undefined): House | undefined { return s && 'building' in s ? this.c.city.houses.get(s.building) : undefined }
  /** Точка на ободе у сектора: там лежит его знак и горит бонус арки. */
  private medal(sector: number) { const p = polar(RAIL, angleOf(this.c.l, sector)); return new THREE.Vector3(p.x, 0.2, p.z) }
  private top() { return new THREE.Vector3(0, this.c.tower.height * 0.8, 0) }
  /** Крыша здания, знак на ободе или башня: у шестерён и правил часа места в сцене нет. */
  private from(s: Source): THREE.Vector3 { const h = this.house(s); return h ? this.c.city.over(h, 0.75) : 'sign' in s ? this.medal(s.sign) : 'bonus' in s ? this.medal(s.bonus) : this.top() }

  // ── кирпичики показа ──
  private burst(p: THREE.Vector3, color: string, n: number, reach = 46, size = 22, life = 0.5) {
    const { fx } = this.c
    if (settings.calm) return
    fx.play(life, (k) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.399 + n, far = (0.45 + ((i * 7) % 10) / 18) * reach * ease.out(k)
        fx.icon('spark', p, { x: Math.cos(a) * far, y: Math.sin(a) * far + k * 14, size: size * (1 - k) * (0.7 + ((i * 3) % 5) / 8), spin: a + k * 2, color, power: 1.15, light: 1, alpha: 1 - k, top: true })
      }
    })
  }
  private halo(at: Cell, color: string, k = 1) {
    const { fx, city } = this.c, p = city.point(at), r = 0.55 * (city.at(at)?.size ?? 1)
    fx.play(0.46, (t) => fx.ring(city.point(at, 0.06, p), r * (0.7 + ease.out(t) * 0.95), { color, power: 1.15, alpha: (1 - t) * k, band: 0.16 - t * 0.1, fill: (1 - t) * 0.35 }))
  }
  /** Товар летит дугой. from и to живые: стрелка едет, кольцо крутится. */
  private fly(id: GoodId, n: number, from: () => THREE.Vector3, to: () => THREE.Vector3, o: { delay?: number; life?: number; gap?: number; land?: (share: number) => void } = {}) {
    const { fx } = this.c, items = Math.min(6, n > 3 && !o.gap ? 2 + Math.ceil(n / 3) : n), life = o.life ?? 0.46, big = o.gap ? 50 : 41, a = new THREE.Vector3()
    let left = n
    if (settings.calm) {
      // Без движения: значок проявляется над местом, а число в корзине просто меняется. В рассказе всё уже сказала табличка.
      fx.play(life, (k) => { if (!o.gap) fx.icon(id, from(), { y: 26, size: 40, alpha: Math.min(1, (1 - k) * 2.5), top: true }) }, o.delay, () => o.land?.(n))
      return
    }
    for (let i = 0; i < items; i++) {
      const share = i === items - 1 ? left : Math.max(1, Math.floor(n / items)), side = ((i * 5) % 7) / 7 - 0.43, high = 0.85 + ((i * 3) % 5) * 0.13
      left -= share
      fx.play(life, (k) => {
        const p = from(), q = to(), u = ease.inOut(k) * 0.55 + k * 0.45, h = high + p.distanceTo(q) * 0.16
        p.x += side * 0.5 * (1 - u); q.x += side * 0.16
        a.lerpVectors(p, q, u).addScaledVector(UP, h * 4 * u * (1 - u))
        fx.arc(p, q, { height: h, width: 10, tail: Math.max(0, u - 0.3), head: u, color: goodColor[id], alpha: 0.4 * Math.min(1, (1 - k) * 5) })
        fx.icon('glow', a, { size: 62, color: goodColor[id], light: 1, alpha: 0.26, top: true })
        fx.icon(id, a, { size: big * (k < 0.18 ? 0.5 + k * 2.8 : 1 - Math.max(0, k - 0.8) * 1.1), spin: side * (1 - k) * 1.6, top: true })
      }, (o.delay ?? 0) + i * (o.gap ?? 0.035), () => o.land?.(share))
    }
  }
  private toBasket = () => this.c.hand.basket()
  private toHouse = (h: House) => () => this.c.city.over(h, 0.55)

  /** Волна звона: кольцо от колокола по всему городу, окна вспыхивают, когда она до них дошла. */
  private ringOut(at: THREE.Vector3, k: number, color = CHIME) {
    const { fx, city } = this.c, reach = 11, life = 0.75
    if (settings.calm) { for (const h of city.houses.values()) city.light(h, 0, 0.5 * k); return }
    if (this.now - this.lastWave < 0.13 && k < 1.2) { fx.play(0.4, (t) => fx.ring(at, 0.4 + ease.out(t) * 1.4, { color, power: 1.3, alpha: (1 - t) * 0.8, band: 0.1, y: 0.13 })); return }
    this.lastWave = this.now
    fx.play(life, (t) => {
      const r = 0.3 + ease.out(t) * reach
      fx.ring(at, r, { color, alpha: (1 - t) ** 1.4 * 0.42 * Math.min(1.4, k), band: 0.34 / (r + 0.5), y: 0.13 })
      if (t > 0.08) fx.ring(at, r * 0.82, { color, alpha: (1 - t) ** 2 * 0.16, band: 0.2 / (r + 0.5), y: 0.13 })
    })
    for (const h of city.houses.values()) {
      const d = city.point(h).distanceTo(at), t = 1 - Math.cbrt(Math.max(0, 1 - Math.min(1, d / reach)))
      fx.after(t * life, () => city.light(h, 0.12, 0.8 * k))
    }
  }

  /** Начало забега: стрелка обегает круг, и город поднимается следом за ней. */
  open() {
    const { city, hand, fx } = this.c, time = 0.8
    if (settings.calm) return
    hand.sweep(time)
    for (const h of city.houses.values()) city.grow(h, 0, 1, 0.34, undefined, (time * h.sector) / this.c.l.sectors + h.ring * 0.05)
    fx.after(time, () => { hand.glow = 0 })
  }

  // ── события ──
  event(e: GameEvent) {
    const { city, hand, load, fx, l } = this.c, soft = settings.calm
    switch (e.type) {
      case 'start':
        this.hero = null; this.hung.clear(); this.rows.clear()
        load.set(e.basket); load.open = true; hand.tint(GOLD); this.lamps(e.chime)
        fx.play(0.6, (t) => fx.ring(new THREE.Vector3(), l.inner * (0.8 + ease.out(t) * 0.5), { power: 1.4, alpha: (1 - t) * 0.8, band: 0.1 }))
        break
      case 'hand': {
        hand.move(e)
        // На двенадцати сектора нет, поэтому и свет под стрелкой гаснет.
        hand.glow = e.to < 0 || e.to >= l.sectors ? 0 : e.how === 'pass' ? 0.18 : e.how === 'step' ? 0.8 : 1.25
        hand.tint(e.how === 'step' || e.how === 'pass' ? GOLD : e.how === 'rim' || e.how === 'over' ? '#ffe9a8' : '#5fe6da')
        if (e.how === 'stay' || e.how === 'back' || e.how === 'jump') {
          // Кто заставил стрелку сменить ход: от него к ней бьёт искра.
          const h = this.house(e.source)
          if (h) { city.light(h, 0.9, 1); fx.play(0.36, (k) => fx.arc(city.over(h, 0.8), hand.basket(), { height: 1, width: 15, head: Math.min(1, k * 4), tail: Math.max(0, k * 1.6 - 0.6), color: '#7ff0e4', power: 1.5, alpha: 1 - k * k })) }
          if (e.how === 'jump') fx.play(0.4, (k) => fx.ring(this.medal(e.to >= l.sectors || e.to < 0 ? 0 : e.to), 0.3 + ease.out(k) * 1.2, { color: '#7ff0e4', power: 1.4, alpha: 1 - k, band: 0.14, y: 0.13 }), e.duration * 0.9)
        }
        break
      }
      case 'activate': {
        const h = city.houses.get(e.uid)
        if (!h) break
        const launched = e.by === 'launch', color = lightOf(h.id), by = this.house(e.source)
        this.hero = e.told ? { uid: h.uid, since: this.now, span: e.span } : null
        if (e.told) this.beat = e.span / pace.slow[launched ? 'launch' : 'touch']
        city.color(h); city.light(h, launched ? 0.5 : 0.65, 1); city.stir(h)
        city.jump(h, launched ? 0.24 : 0.42, launched ? 0.27 : 0.34)
        this.halo(e.at, color, launched ? 0.8 : 1)
        this.puff(h)
        if (launched && e.source) {
          const p = this.from(e.source), dist = p.distanceTo(city.point(e.at)), self = by === h
          fx.play(0.34, (k) => {
            const q = city.over(h, 0.85), high = self ? 1.1 : 0.55 + dist * 0.16
            fx.arc(p, self ? q.clone().add(new THREE.Vector3(0.35, 0, 0)) : q, { height: high, width: 15 * (1 - k * 0.5), tail: soft ? 0 : Math.max(0, k * 1.7 - 0.7), head: soft ? 1 : Math.min(1, k * 5), color: '#ffdf8a', power: 1.25, alpha: 1 - k ** 3 })
          })
          this.burst(city.over(h, 0.9), '#ffe49a', 6, 34, 18, 0.36)
        }
        break
      }
      case 'blocked': {
        // Пружина на пределе: глухой толчок без света.
        const h = city.houses.get(e.uid)
        if (!h || e.why === 'hidden') break
        city.jump(h, 0.06, 0.12)
        fx.play(0.4, (k) => fx.ring(city.point(e.at), 0.5 * h.size, { color: '#8c93b8', alpha: (1 - k) * 0.6, band: 0.1 }))
        break
      }
      case 'react': {
        const h = this.house(e.source)
        if (h) { city.color(h, '#ffe3a0'); city.light(h, 0.55, 0.8); fx.play(0.4, (k) => fx.ring(city.point(h), 0.5 * h.size * (1 + k * 0.25), { color: '#ffe3a0', alpha: (1 - k) * 0.75, band: 0.1 })) }
        else if ('sign' in e.source || 'bonus' in e.source) { const p = this.medal('sign' in e.source ? e.source.sign : e.source.bonus); fx.play(0.45, (k) => { fx.ring(p, 0.34 + ease.out(k) * 0.4, { color: '#ffe3a0', power: 1.5, alpha: 1 - k, band: 0.14, fill: (1 - k) * 0.6, y: 0.13 }); fx.icon('glow', p, { size: 120, light: 1, color: GOLD, alpha: (1 - k) * 0.7 }) }) }
        break
      }
      case 'put': {
        const h = this.house(e.source), p = this.from(e.source), room = this.room(h)
        load.change(e.basket, { [e.good]: e.amount })
        if (h && room) this.put(h, e.good, e.amount, room)
        else this.fly(e.good, e.amount, h ? () => city.over(h, 0.75) : () => p.clone(), this.toBasket, { land: (n) => load.land(e.good, n) })
        break
      }
      case 'convert': {
        // Цех забирает товар из корзины и возвращает другим.
        const h = this.house(e.source), there = h ? this.toHouse(h) : () => this.top(), room = this.room(h)
        load.change(e.basket, e.into)
        if (h && room) { this.convert(h, e.from, e.into, room); break }
        for (const [id, n] of list(e.from)) this.fly(id, n, this.toBasket, there, { life: 0.24 })
        for (const [id, n] of list(e.into)) this.fly(id, n, there, this.toBasket, { delay: 0.22, life: 0.36, land: (s) => load.land(id, s) })
        break
      }
      case 'sell': {
        const h = this.house(e.source), there = h ? this.toHouse(h) : () => this.top(), room = this.room(h)
        load.change(e.basket)
        // Монеты придут своим событием, когда товар уже в лавке.
        if (h && room) {
          city.jump(h, 0.12, 0.2); this.take(h, e.goods, room, pace.slow.sold - 0.02)
          if (this.labels.short(h.uid)) fx.after(room * 0.3, () => load.remind())
          break
        }
        for (const [id, n] of list(e.goods)) this.fly(id, n, this.toBasket, there, { life: 0.36 })
        fx.after(0.3, () => { this.burst(there(), '#ffc83d', 14, 70, 30, 0.6); if (h) { city.color(h, '#ffc83d'); city.light(h, 1, 1.2); this.halo(h, '#ffc83d') } })
        break
      }
      case 'take': {
        load.change(e.basket)
        const h = this.house(e.source), room = this.room(h)
        if (e.why === 'lose') this.spill(e.goods)
        else if (h && room) this.take(h, e.goods, room, 0.6)
        else for (const [id, n] of list(e.goods)) this.fly(id, n, this.toBasket, h ? this.toHouse(h) : () => this.top(), { life: 0.36 })
        break
      }
      case 'coins': {
        // Сами монеты и число рисует интерфейс, здесь только блеск у здания.
        const h = this.house(e.source)
        this.count(h)
        const room = this.room(h)
        // Почему монет так много: цена товара и звон, который её умножил.
        if (h && room && this.labels.receipts && e.chime >= 1.5 && this.hero?.uid === h.uid) this.say(h, [{ icon: 'coin', text: num(e.base) }, { icon: 'chime', text: '×' + e.chime.toLocaleString('ru-RU') }], 0, room * 0.62)
        if (h && room && kindOf(h.id) === 'shop') { city.jump(h, 0.36, 0.32); city.color(h, '#ffc83d'); city.light(h, 1, 1.2); this.halo(h, '#ffc83d') }
        if (h) this.burst(city.over(h, 1), '#ffc83d', Math.min(12, 4 + Math.round(Math.log2(e.amount + 1))), 40, 20)
        break
      }
      case 'chime': {
        const gain = e.after - e.before, h = this.house(e.source)
        this.count(h)
        const at = h ? city.point(h, 0.12) : 'sign' in e.source ? this.medal(e.source.sign) : 'bonus' in e.source ? this.medal(e.source.bonus) : new THREE.Vector3(0, 0.12, 0)
        this.lamps(e.after)
        this.ringOut(at, (h && kindOf(h.id) === 'bell' ? 1 : 0.7) * Math.min(1.5, 0.6 + gain * 0.5))
        break
      }
      case 'coils': this.count(this.house(e.source)); break
      case 'grow': {
        const h = city.houses.get(e.uid)
        if (!h) break
        h.growth = e.growth
        this.count(h)
        city.color(h, GREEN); city.light(h, 0.7, 0)
        if (!soft) city.jump(h, 0.12, 0.2)
        this.burst(city.over(h, 0.6), GREEN, 5, 40, 20)
        break
      }
      case 'price': {
        const p = this.top()
        fx.play(0.8, (k) => { fx.icon('glow', p, { y: 40 + k * 26, size: 120, color: GOLD, light: 1, alpha: 0.7 * (1 - k), top: true }); fx.icon(e.good, p, { y: 40 + k * 26, size: 52, alpha: Math.min(1, (1 - k) * 3), top: true }) })
        break
      }
      case 'hidden': {
        const h = city.houses.get(e.uid)
        if (!h) break
        h.hidden = e.hidden
        this.smoke(e.at); city.veil(h); city.grow(h, 0.7)
        break
      }
      case 'built': {
        const h = city.put(e.building, e.at)
        city.grow(h, 0); city.color(h, '#ffe3a0'); city.light(h, 0.7, 1)
        this.halo(e.at, '#ffe3a0'); this.smoke(e.at)
        break
      }
      case 'leveled': {
        const h = city.houses.get(e.uid)
        if (!h) break
        const rise = () => { h.level = e.level; city.place(h, e.at); city.grow(h, 0.6); city.color(h, GOLD); city.light(h, 1, 1.4); this.halo(e.at, GOLD); this.burst(city.over(h, 0.8), '#ffe49a', 12, 64, 28, 0.6) }
        // Уровень с арки приходит, когда бонус долетел до дома.
        if ('bonus' in e.source && !soft) fx.after(LAND, rise)
        else rise()
        break
      }
      case 'demolished': {
        const h = city.houses.get(e.uid)
        if (!h) break
        this.smoke(e.at)
        city.grow(h, 1, 0, 0.2, () => city.remove(e.uid))
        break
      }
      case 'rotated': city.shift(e.ring, e.by); break
      case 'spun': {
        // Бонус долетел: у арки искры, дома под ней вспыхивают его цветом.
        const color = TINT[e.bonus]
        fx.after(soft ? 0 : LAND, () => {
          const { p } = this.c.arch.token(fx, e.sector)
          this.burst(p, color, 12, 70, 28, 0.6)
          fx.play(0.5, (k) => fx.ring(p, 0.4 + ease.out(k) * 0.9, { color, power: 1.4, alpha: 1 - k, band: 0.14, y: 0.13 }))
          for (const h of city.houses.values()) if (this.c.dish.first(h.sector) === e.sector && !h.hidden) { city.color(h, color); city.light(h, 0.8, 1); city.jump(h, 0.16, 0.26); this.halo(h, color) }
        })
        break
      }
      case 'signPlaced': this.c.signs.place(e.sector, e.sign); if (e.sign) this.burst(this.medal(e.sector), '#ffe49a', 10, 60, 26, 0.6); break
      case 'won': {
        for (let i = 0; i < 14; i++) fx.after(i * 0.17, () => { const a = i * 2.4, p = polar(1.2 + (i % 4) * 1.2, a); this.burst(new THREE.Vector3(p.x, 1.6 + (i % 3) * 0.7, p.z), ['#ffd45c', '#8fd3ff', '#ff8aa0', '#b7f06a'][i % 4]!, 16, 120, 34, 0.9) })
        city.lamps = 3.6
        break
      }
      case 'lost': city.lamps = 0.12; break
      case 'twelve': this.strike(0.5); break
      case 'noon': {
        // Башня бьёт, остаток товара высыпается, корзина пуста.
        this.strike(1)
        this.spill(e.wasted); load.drop(e.wasted)
        hand.glow = 0; this.lamps(1)
        break
      }
      case 'paid': this.c.arch.dim(); this.strike(1); this.burst(this.top(), '#ffc83d', 18, 130, 34, 0.9); break
    }
  }
  smokes(h: House) { return SMOKY.has(h.id) && !h.hidden }
  /** Дым из трубы, если она у дома есть. */
  puff(h: House) {
    const { fx, city } = this.c, top = this.smokes(h) ? city.vent(h) : null
    if (!top || settings.calm) return
    for (let i = 0; i < 3; i++) fx.play(1.5, (k) => {
      const p = city.over(h, 0), out = Math.min(1, k * 5)
      p.x += top.x * h.size; p.y += (top.y + ease.out(k) * 0.75) * h.size; p.z += top.z * h.size
      fx.icon('puff', p, { x: k * k * 26 + Math.sin(k * 5 + i * 2) * 4, size: 15 + k * 34, spin: i + k, color: '#d9d6e2', alpha: out * (1 - k) * 0.5 })
    }, i * 0.26)
  }
  /** Чем выше звон, тем ярче окна: каждое удвоение звона добавляет света. */
  private lamps(chime: number) { this.c.city.lamps = 2 + 0.5 * Math.log2(Math.max(1, chime)) }
  private smoke(at: Cell) {
    const { fx, city } = this.c, s = city.at(at)?.size ?? 1
    if (settings.calm) return
    fx.play(0.5, (k) => { const p = city.point(at, 0.2); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = (22 + ease.out(k) * 34) * s; fx.icon('puff', p, { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.55 + k * 10, size: (30 + k * 30) * s, spin: a, color: '#e8dcc0', alpha: (1 - k) * 0.6 }) } })
  }
  /** Товар падает мимо корзины и гаснет. */
  private spill(b: Basket) {
    const { fx, hand } = this.c, p = hand.basket()
    if (settings.calm) return
    list(b).flatMap(([id, n]) => Array<GoodId>(Math.min(4, n)).fill(id)).slice(0, 12).forEach((id, i) => {
      const side = ((i * 5) % 9) - 4
      fx.play(0.7, (k) => fx.icon(id, p, { x: side * 13 * k * 1.6, y: 60 * k - 150 * k * k, size: 34, spin: side * k, color: '#b9b4c4', alpha: Math.min(1, (1 - k) * 2.2), top: true }), i * 0.03)
    })
  }
  /** Башня бьёт: золотая волна по всему городу. */
  private strike(k: number) {
    const { fx, tower: { node, size } } = this.c
    this.ringOut(new THREE.Vector3(0, 0.12, 0), 0.6 + k, GOLD)
    this.kick(0.35 * k)
    if (!settings.calm) fx.play(0.45, (t) => { node.scale.y = size * (1 + Math.sin(t * Math.PI * 3) * (1 - t) * 0.07 * k) }, 0, () => { node.scale.y = size })
  }
}
