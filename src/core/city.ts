// Город во время расчёта: события, отклики, очередь запусков и путь стрелки. Порядок описан в GDD, раздел 6.
// Прогноз, примерка и настоящий оборот считаются здесь одним кодом. Разница только в ленте tape: с ней пишется журнал.
//
// Место на пути (pos) считается по ходу стрелки: 0 первое, sectors - 1 последнее. Стрелка идёт по местам обода, они стоят, а город мог быть повёрнут:
// сектор города, место на ободе и место на пути это три разных номера. У обратного хода путь идёт навстречу ободу.
// В событии hand двенадцать часов это -1 перед первым местом и sectors после последнего.
import { goods as goodDefs, pace, sectorsUnderArch } from '../content/index.ts'
import { heirs, litOf } from './arch.ts'
import { at, bonusDef, buildingDef, cents, type Draft, gearDef, goodIds, goodIndex, goodNext, goodSet, handDef, isGarden, ruleDef, signDef, towerDef, wound } from './defs.ts'
import { rand } from './rng.ts'
import { rules } from './rules.ts'
import { eighths, type Moment, type Tape } from './tape.ts'
import type {
  Basket, Building, BuildingDef, Cell, Count, Effect, Goods, HandDef, Kind, Level, Num, RngState, Rules, RunState, Select, Source, Test, When, Yield,
} from './types.ts'

/** Рабочая копия здания: меняется по месту, исходное состояние остаётся целым. */
export interface Work {
  uid: number
  def: BuildingDef
  level: Level
  growth: number
  hidden: boolean
  ring: number
  pos: number
  runs: number
  coins: number
  chime: number
  /** Для чисел над крышей, см. Yield: что положило, сколько подходящего товара застало и забрало, витки и запуски. */
  made: number[] | null
  came: number | null
  took: number
  coils: number
  launched: number
  /** Кого запустило за оборот. */
  targets: Work[]
  own: Hook[]
  near: Work[] | null
  was: Building | null
}
/** Чей эффект: здание, знак (pos его сектора), шестерня, стрелка или особый час. */
interface Owner { b: Work | null; pos: number; source: Source; gone?: boolean }
/** twin: тот же бонус в соседнем узком секторе. Что случается при входе под арку, случается один раз на двоих. */
interface Hook { owner: Owner; e: Effect; busy: boolean; seen: number; used: number; twin?: Hook }
interface Happening { when: When; b: Work | null; pos: number; by?: 'hand' | 'launch'; good: number; sold?: readonly number[]; size: number; paid: number }
interface Order { move: 'stay' | 'back' | 'jump' | 'leap'; sectors: number; source: Source; b: Work | null }
type Hooks = Partial<Record<When, Hook[]>>
export interface Step { uid: number; by: 'hand' | 'launch'; coins: number; chime: number }

/** События без здания: на них откликаются все, кто их ждёт. */
const broad = new Set<When>(['start', 'sector', 'twelve', 'noon', 'hour', 'short'])
const isOwn = (e: Effect) => !broad.has(e.when) && (!e.from || e.from.area === 'self')
const nothing: readonly Hook[] = []

/** Какой товар цех или лавка пускают в дело, когда срабатывают. null: товар им не нужен. */
function needs({ kind, effects }: BuildingDef, level: Level): readonly boolean[] | null {
  if (kind !== 'workshop' && kind !== 'shop') return null
  const sets = effects.flatMap((e) => (e.when !== 'activate' || e.from || (e.master && level < 3) ? [] : e.pay ? [goodSet(e.pay.goods)] : e.do.type === 'convert' || e.do.type === 'sell' ? [goodSet(e.do.goods)] : []))
  return sets.length ? goodIds.map((_, i) => sets.some((set) => set[i])) : null
}
const size = (list: readonly number[]) => list.reduce((a, n) => a + n, 0)

export class City {
  readonly rules: Rules
  coins = 0
  chime: number
  coils: number
  prices: Partial<Record<string, number>>
  steps: Step[] = []
  launches = 0
  /** Кто встанет на месте снесённого здания. */
  haunted: { id: string; source: Source } | null = null
  /** Башня согласилась подождать ещё оборот. */
  delayed = false
  kept: number[]
  carried = 0
  wasted: Basket = {}
  list: Work[] = []

  private s: RunState | Draft
  private tape: Tape | null
  private hand: HandDef
  private N: number
  private K: number
  private back: boolean
  /** На сколько мест город повёрнут по ходу стрелки. */
  private turned: number
  private grid: (Work | null)[] = []
  private heard: Hooks = {}
  private outer: Hooks = {}
  private signs: Hook[] = []
  private basket = goodIds.map(() => 0)
  /** Номера товаров от дорогого к дешёвому и наоборот; при равной цене порядок goods.ts. */
  private dear: number[] = []
  private cheap: number[] = []
  private sold = goodIds.map(() => false)
  private queue: { b: Work; source: Source; from: Work | null }[] = []
  private orders: Order[][] = []
  private fired = 0
  private firedKind: Partial<Record<Kind, number>> = {}
  private last: Work | null = null
  /** Сектор, в котором стоит стрелка. -1 до первого и после двенадцати: там команды стрелке пропадают. */
  private stop = -1
  private passing = false
  private over = 0
  private again = 0
  /** Срабатывания днём и ночью. */
  private readonly firedTime = { day: 0, night: 0 }
  private here = -1
  private rush = 0
  private waiting: Owner | null = null
  private rng: RngState
  private uid: number
  private brokenGears = new Set<number>()
  private erased = new Set<number>()
  /** Во сколько раз дороже монеты сектора: бонус арки. */
  private rich: number[] = []

  constructor(s: RunState | Draft, tape: Tape | null) {
    this.s = s
    this.tape = tape
    this.rules = rules(s)
    this.hand = handDef(s.setup.hand)
    this.N = towerDef(s.setup.tower).sectors
    this.K = s.rings.length
    this.back = this.hand.path === 'swing' && s.revolution % 2 === 0
    this.turned = s.turned ?? 0
    this.chime = cents(this.rules.chimeStart + s.carried)
    this.coils = s.coils
    this.prices = { ...s.prices }
    this.kept = goodIds.map(() => 0)
    this.rng = [...s.rng.hour]
    this.uid = s.nextUid
    this.sortGoods()

    this.grid = new Array(this.N * this.K).fill(null)
    for (let ring = 0; ring < this.K; ring++) for (let sector = 0; sector < this.N; sector++) {
      const b = s.rings[ring]![sector]
      if (b) this.place(b, ring, this.way(sector), b)
    }
    this.index()
    for (const b of this.list) this.listen({ b, pos: b.pos, source: { building: b.uid } }, b.def.effects, this.heard, b.own)
    s.signs.forEach((id, sector) => { if (id) this.listen({ b: null, pos: this.way(sector), source: { sign: sector } }, signDef(id).effects, null, this.signs) })
    // Бонус арки откликается сразу за знаком того же сектора.
    const wide = sectorsUnderArch(this.N), doors = new Map<string, Hook>()
    for (const { sector, bonus } of litOf(s)) {
      const def = bonusDef(bonus), pos = this.way(sector), pair = `${bonus} ${Math.floor(sector / wide)}`, was = this.signs.length
      if (def.coins) this.rich[pos] = def.coins
      this.listen({ b: null, pos, source: { bonus: sector } }, def.effects, null, this.signs)
      for (const h of this.signs.slice(was)) if (h.e.when === 'sector') { const twin = doors.get(pair); if (twin) { h.twin = twin; twin.twin = h } else doors.set(pair, h) }
    }
    this.listen({ b: null, pos: -1, source: { hand: true } }, this.hand.effects, this.outer)
    this.listen({ b: null, pos: -1, source: { hand: true } }, towerDef(s.setup.tower).effects, this.outer)
    s.shaft.forEach((g, i) => {
      const def = gearDef(g.id), real = def.copies ? (i > 0 ? gearDef(s.shaft[i - 1]!.id) : null) : def
      this.listen({ b: null, pos: -1, source: { gear: g.uid } }, real?.effects, this.outer)
    })
    for (const id of s.plan.rules) this.listen({ b: null, pos: -1, source: { hourRule: id } }, ruleDef(id).effects, this.outer)
  }

  // ── устройство города ──

  /** Место на ободе в место на пути и обратно. */
  private flip(place: number) { return this.back ? this.N - 1 - place : place }
  /** Сектор города в место на пути. */
  private way(sector: number) { return this.flip((sector + this.turned) % this.N) }
  /** Место на пути в сектор города. */
  private sector(pos: number) { return (this.flip(pos) - this.turned + this.N) % this.N }
  private cell(b: Work): Cell { return { ring: b.ring, sector: this.sector(b.pos) } }
  private plot(ring: number, pos: number): Work | null {
    return ring < 0 || ring >= this.K ? null : this.grid[((pos + this.N) % this.N) * this.K + ring]!
  }
  private place(b: Building, ring: number, pos: number, was: Building | null): Work {
    const w: Work = { uid: b.uid, def: buildingDef(b.id), level: b.level, growth: b.growth, hidden: !!b.hidden, ring, pos, runs: 0, coins: 0, chime: 0, made: null, came: null, took: 0, coils: 0, launched: 0, targets: [], own: [], near: null, was }
    this.grid[pos * this.K + ring] = w
    return w
  }
  /** Участки лежат в порядке пути, поэтому список зданий получается сразу по ходу стрелки. */
  private index() {
    this.list = []
    for (let i = 0; i < this.grid.length; i++) {
      const b = this.grid[i]
      if (b) { b.near = null; this.list.push(b) }
    }
  }
  private near(b: Work): Work[] {
    if (b.near) return b.near
    const out: Work[] = [], { ring, pos } = b, side = [this.plot(ring, pos - 1), this.plot(ring - 1, pos), this.plot(ring + 1, pos), this.plot(ring, pos + 1)]
    for (const x of side) if (x) out.push(x)
    // На двенадцати круг замыкается: сосед справа оказывается раньше по пути.
    if (pos === 0 || pos === this.N - 1) out.sort((x, y) => x.pos - y.pos || x.ring - y.ring)
    return (b.near = out)
  }
  private listen(owner: Owner, effects: readonly Effect[] | undefined, by: Hooks | null, own?: Hook[]) {
    if (!effects) return
    for (const e of effects) {
      const hook: Hook = { owner, e, busy: false, seen: 0, used: 0 }
      if (own && (!by || isOwn(e))) own.push(hook)
      else (by![e.when] ??= []).push(hook)
    }
  }

  // ── журнал ──

  private log(e: Moment) {
    this.flushReact()
    this.tape!.push(e)
  }
  /** Отклик показываем, только когда он что-то сделал. */
  private flushReact() {
    if (!this.waiting || !this.tape) return
    const { source } = this.waiting
    this.waiting = null
    this.tape.echo()
    this.tape.push({ type: 'react', source })
  }
  private bag(b: readonly number[] = this.basket): Basket {
    const out: Basket = {}
    for (let i = 0; i < b.length; i++) if (b[i]) out[goodIds[i]!] = b[i]!
    return out
  }

  // ── товар ──

  private price(i: number) { return goodDefs[i]!.price + (this.prices[goodIds[i]!] ?? 0) }
  private sortGoods() {
    this.dear = goodIds.map((_, i) => i).sort((a, b) => this.price(b) - this.price(a) || a - b)
    this.cheap = goodIds.map((_, i) => i).sort((a, b) => this.price(a) - this.price(b) || a - b)
  }
  private total(goods?: Goods) { return this.held(goodSet(goods)) }
  private held(set: readonly boolean[]) {
    let n = 0
    for (let i = 0; i < set.length; i++) if (set[i]) n += this.basket[i]!
    return n
  }
  /** Вынуть до limit штук в данном порядке. Возвращает, сколько чего вынули, или null. */
  private pull(goods: Goods | undefined, order: readonly number[], limit: number, each = false): number[] | null {
    const set = goodSet(goods)
    let out: number[] | null = null, left = limit
    for (const i of order) {
      if (!set[i] || !this.basket[i]) continue
      const n = Math.min(left, this.basket[i]!)
      if (n <= 0) break
      this.basket[i]! -= n
      ;(out ??= goodIds.map(() => 0))[i] = n
      if (!each) left -= n
    }
    return out
  }
  private addGoods(i: number, amount: number): number {
    const n = Math.min(amount, this.rules.basketMax - this.total())
    if (n > 0) this.basket[i]! += n
    return Math.max(0, n)
  }

  private make(b: Work | null, good: number, n: number) {
    if (b) { b.made ??= goodIds.map(() => 0); b.made[good]! += n }
  }
  /** Что здание дало за ход. */
  yield(b: Work): Yield {
    return {
      runs: b.runs, coins: b.coins, chime: b.chime, ...(b.coils && { coils: b.coils }), ...(b.made && { made: this.bag(b.made) }),
      ...(b.came !== null && { came: b.came, took: b.took }), ...(b.launched && { launched: b.launched }),
    }
  }

  // ── отбор и счёт ──

  private fits(b: Work, f: Select) {
    if (b.hidden) return false
    if (f.kind && (typeof f.kind === 'string' ? f.kind !== b.def.kind : !f.kind.includes(b.def.kind))) return false
    if (f.guild && b.def.guild !== f.guild) return false
    if (f.id && b.def.id !== f.id) return false
    if (f.minLevel && b.level < f.minLevel) return false
    // У побега уровней нет.
    if (f.maxLevel && (b.level > f.maxLevel || b.def.token)) return false
    return !(f.idle && b.runs > 0)
  }
  private select(o: Owner, f: Select, ev: Happening, level: number): Work[] {
    const { b } = o, out: Work[] = []
    const add = (x: Work | null) => { if (x && this.fits(x, f)) out.push(x) }
    switch (f.area) {
      case 'self': add(b); break
      case 'near': if (b) this.near(b).forEach(add); break
      case 'left': if (b) add(this.plot(b.ring, b.pos - 1)); break
      case 'right': if (b) add(this.plot(b.ring, b.pos + 1)); break
      case 'inner': if (b) add(this.plot(b.ring - 1, b.pos)); break
      case 'outer': if (b) add(this.plot(b.ring + 1, b.pos)); break
      case 'sector': {
        const pos = o.pos >= 0 ? o.pos : ev.pos
        for (let r = 0; r < this.K; r++) { const x = this.plot(r, pos); if (x !== b) add(x) }
        break
      }
      case 'ring': for (const x of this.list) if (b && x.ring === b.ring && x !== b) add(x); break
      case 'opposite': { const x = b ?? ev.b; if (x) add(this.plot(x.ring, x.pos + this.N / 2)); break }
      case 'across': if (b) for (let r = 0; r < this.K; r++) if (r !== b.ring) add(this.plot(r, b.pos + this.N / 2)); break
      case 'next': if (b) for (const x of this.list) if (x.pos > b.pos || (x.pos === b.pos && x.ring > b.ring)) add(x); break
      case 'prev': if (this.last !== b) add(this.last); break
      case 'source': add(ev.b); break
      case 'last': for (let i = this.list.length - 1; i >= 0; i--) add(this.list[i]!); break
      case 'first': case 'all': for (const x of this.list) if (x !== b) add(x); break
    }
    if (f.order === 'level') out.sort((x, y) => y.level - x.level)
    else if (f.order === 'random') for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand(this.rng) * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!] }
    const take = f.take !== undefined ? at(f.take, level) : f.area === 'next' || f.area === 'first' || f.area === 'last' ? 1 : out.length
    if (out.length > take) out.length = take
    return out
  }
  private count(o: Owner, c: Count, ev: Happening, level: number): number {
    switch (c.of) {
      case 'buildings': return this.select(o, c.in, ev, level).length
      case 'kinds': return new Set(this.select(o, c.in, ev, level).map((b) => b.def.kind)).size
      case 'growth': return c.in.area === 'self' ? o.b?.growth ?? 0 : this.select(o, c.in, ev, level).reduce((n, b) => n + b.growth, 0)
      case 'levels': return this.select(o, c.in, ev, level).reduce((n, b) => n + b.level, 0)
      case 'demolished': return this.s.demolished ?? 0
      case 'empty': {
        if (c.in === 'all') return this.grid.length - this.list.length
        if (c.in === 'near') return o.b ? 2 + +(o.b.ring > 0) + +(o.b.ring + 1 < this.K) - this.near(o.b).length : 0
        const pos = o.pos >= 0 ? o.pos : ev.pos
        let n = 0
        for (let r = 0; r < this.K; r++) if (!this.plot(r, pos)) n++
        return n
      }
      case 'goods': return this.total(c.goods)
      case 'goodKinds': return this.basket.filter((n) => n > 0).length
      case 'chime': return Math.floor(this.chime + 1e-9)
      case 'coils': return this.coils
      case 'runs': return (o.b ?? ev.b)?.runs ?? 0
      case 'fired': return c.time ? this.firedTime[c.time] : c.kind ? this.firedKind[c.kind] ?? 0 : this.fired
      case 'emptySectors': { let n = 0; for (let p = 0; p < this.N; p++) if (this.bare(p)) n++; return n }
      case 'event': return ev.size
      case 'paid': return ev.paid
      case 'rotations': return this.s.rotations
      case 'built': return this.s.built
      case 'revolution': return this.s.revolution
    }
  }
  private num(o: Owner, n: Num, ev: Happening, level: number): number {
    if (typeof n === 'number' || Array.isArray(n)) return at(n as number, level)
    const a = n as Exclude<Num, number | readonly [number, number, number]>
    let v = a.base === undefined ? 0 : at(a.base, level)
    if (a.count) v += at(a.per ?? 1, level) * Math.floor(this.count(o, a.count, ev, level) / (a.step === undefined ? 1 : at(a.step, level)))
    return a.max === undefined ? v : Math.min(v, at(a.max, level))
  }
  private holds(o: Owner, t: Test, ev: Happening, level: number): boolean {
    if ('time' in t) return t.time === this.time(ev.b ? ev.b.pos : o.pos >= 0 ? o.pos : ev.pos)
    const n = this.count(o, t.count, ev, level)
    return !(t.min !== undefined && n < at(t.min, level)) && !(t.max !== undefined && n > at(t.max, level)) && !(t.multiple !== undefined && n % at(t.multiple, level) !== 0)
  }

  // ── события и отклики ──

  /** Само здание, знак сектора, другие здания по пути, стрелка, шестерни слева направо, особый час. */
  emit(when: When, b: Work | null = null, more: Partial<Happening> = {}) {
    const ev: Happening = { when, b, pos: b ? b.pos : this.stop, good: -1, size: 0, paid: 0, ...more }
    if (b) for (const h of b.own) if (h.e.when === when) this.hear(h, ev)
    for (const h of this.signs) if (h.e.when === when) this.hear(h, ev)
    for (const h of this.heard[when] ?? nothing) this.hear(h, ev)
    for (const h of this.outer[when] ?? nothing) this.hear(h, ev)
  }
  private concerns(o: Owner, e: Effect, ev: Happening): boolean {
    if (broad.has(ev.when)) return ev.when !== 'sector' || !!o.b || o.pos < 0 || ev.pos === o.pos
    if (!e.from) return o.b ? ev.b === o.b : o.pos < 0 || ev.b?.pos === o.pos
    if (!ev.b || !this.fits(ev.b, e.from)) return false
    switch (e.from.area) {
      case 'self': return ev.b === o.b
      case 'all': return ev.b !== o.b
      case 'near': return !!o.b && this.near(o.b).includes(ev.b)
      default: return this.select(o, { ...e.from, take: this.list.length }, ev, 1).includes(ev.b)
    }
  }
  private hear(h: Hook, ev: Happening) {
    const { owner: o, e } = h
    // Эффект не откликается на то, что вызвал сам или по цепочке.
    if (h.busy || h.twin?.used || o.gone || o.b?.hidden || (e.master && o.b!.level < 3)) return
    if (e.by && e.by !== ev.by) return
    if (!this.concerns(o, e, ev)) return
    if (e.goods) { const set = goodSet(e.goods); if (ev.sold ? !ev.sold.some((n, i) => n && set[i]) : !set[ev.good]) return }
    const level = o.b ? o.b.level : 1
    if (e.every && ++h.seen % at(e.every, level) !== 0) return
    if (e.limit !== undefined && h.used >= at(e.limit, level)) return
    if (e.if) for (const t of e.if) if (!this.holds(o, t, ev, level)) return
    if (e.do.type === 'delay' && this.delayed) return
    const outerWaiting = this.waiting
    this.waiting = ev.b && ev.b === o.b ? null : o
    let now = ev
    if (e.pay) {
      const { by = 1, goods } = e.pay, have = Math.min(at(e.pay.amount, level), this.total(goods))
      const eaten = this.pull(goods, this.cheap, have - (have % by))
      if (!eaten) { this.waiting = outerWaiting; return }
      now = { ...ev, paid: size(eaten) }
      if (o.b) o.b.took += now.paid
      if (this.tape) this.log({ type: 'take', goods: this.bag(eaten), basket: this.bag(), source: o.source, why: 'pay' })
    }
    h.used++
    h.busy = true
    this.act(o, e, now, level)
    h.busy = false
    this.waiting = outerWaiting
    if (e.once) this.spend(o)
  }
  /** Одноразовое сработало: шестерня ломается, знак стирается. */
  private spend(o: Owner) {
    o.gone = true
    if ('gear' in o.source) this.brokenGears.add(o.source.gear)
    if ('sign' in o.source) { this.erased.add(o.source.sign); this.tape?.push({ type: 'signPlaced', sector: o.source.sign, sign: null }) }
  }

  private earn(o: Owner, worth: number) {
    const base = worth * (o.b ? this.rich[o.b.pos] ?? 1 : 1)
    const amount = Math.floor(base * this.chime + 1e-6)
    if (amount <= 0) return
    this.coins += amount
    if (o.b) o.b.coins += amount
    if (this.tape) this.log({ type: 'coins', base, chime: this.chime, amount, total: this.coins, source: o.source })
  }
  private ring(o: Owner, gain: number) {
    const before = this.chime
    this.chime = cents(before + gain * this.rules.chimeGain)
    if (this.chime === before) return
    if (o.b) o.b.chime = cents(o.b.chime + this.chime - before)
    if (this.tape) this.log({ type: 'chime', before, after: this.chime, source: o.source })
  }
  private grow(b: Work, amount: number, source: Source) {
    b.growth += amount
    if (this.tape) this.log({ type: 'grow', uid: b.uid, at: this.cell(b), amount, growth: b.growth, source })
  }

  private act(o: Owner, e: Effect, ev: Happening, level: number) {
    const a = e.do, { source } = o
    const to = () => this.select(o, e.to ?? { area: o.b ? 'self' : 'source' }, ev, level)
    const maker = o.b ?? ev.b
    switch (a.type) {
      case 'coins': this.earn(o, this.num(o, a.amount, ev, level)); break
      case 'put': {
        const good = a.good === 'same' ? ev.good : a.good === 'dearest' ? this.dear.find((i) => this.basket[i]) ?? -1 : goodIndex[a.good]
        const n = good < 0 ? 0 : this.addGoods(good, this.num(o, a.amount, ev, level))
        if (!n) break
        this.make(o.b, good, n)
        if (this.tape) this.log({ type: 'put', good: goodIds[good]!, amount: n, basket: this.bag(), source })
        this.emit('put', maker, { pos: ev.pos, good, size: n })
        break
      }
      case 'convert': {
        const set = goodSet(a.goods), made: [number, number][] = [], from = goodIds.map(() => 0)
        let left = this.num(o, a.amount, ev, level)
        const top = this.dear.find((i) => this.basket[i]! > 0) ?? -1
        for (const i of a.into === 'dearest' ? [...this.dear].reverse() : this.dear) {
          const into = a.into === 'next' ? goodNext[i]! : a.into === 'dearest' ? (i === top ? -1 : top) : goodIndex[a.into], n = Math.min(left, this.basket[i]!)
          if (!set[i] || into < 0 || n <= 0) continue
          from[i] = n
          left -= n
          const same = made.find((m) => m[0] === into)
          if (same) same[1] += n; else made.push([into, n])
        }
        if (!made.length) break
        from.forEach((n, i) => { this.basket[i]! -= n })
        for (const [i, n] of made) { this.basket[i]! += n; this.make(o.b, i, n) }
        if (o.b) o.b.took += size(from)
        if (this.tape) this.log({ type: 'convert', from: this.bag(from), into: Object.fromEntries(made.map(([i, n]) => [goodIds[i], n])), basket: this.bag(), source })
        for (const [good, size] of made) this.emit('convert', maker, { pos: ev.pos, good, size })
        break
      }
      case 'sell': {
        const sold = this.pull(a.goods, this.dear, a.amount === undefined ? Infinity : this.num(o, a.amount, ev, level), a.each)
        if (!sold) break
        const extra = a.extra === undefined ? 0 : this.num(o, a.extra, ev, level)
        let sum = 0
        sold.forEach((n, i) => { if (n) { sum += n * (this.price(i) + extra); this.sold[i] = true } })
        if (o.b) o.b.took += size(sold)
        if (this.tape) this.log({ type: 'sell', goods: this.bag(sold), basket: this.bag(), source })
        this.earn(o, a.times === undefined ? sum : sum * this.num(o, a.times, ev, level))
        this.emit('sell', maker, { pos: ev.pos, sold, size: size(sold) })
        break
      }
      case 'chime': this.ring(o, this.num(o, a.amount, ev, level)); break
      case 'chimeTimes': this.ring(o, this.chime * (at(a.amount, level) - 1)); break
      case 'coils': { const gain = this.wind(this.num(o, a.amount, ev, level), source); if (o.b) o.b.coils += gain; break }
      case 'launch': {
        const times = a.times === undefined ? 1 : this.num(o, a.times, ev, level), list = to()
        if (list.length) this.flushReact()
        for (const b of list) for (let i = 0; i < times; i++) this.queue.push({ b, source, from: o.b })
        break
      }
      case 'grow': {
        const n = this.num(o, a.amount, ev, level)
        if (n > 0) for (const b of to()) this.grow(b, n, source)
        break
      }
      case 'hand': {
        const n = a.sectors === undefined ? 0 : at(a.sectors, level)
        if (a.move === 'over') this.over += n
        else if (a.move === 'again') this.again += n
        else if (this.stop < 0) break
        else if (a.move === 'pass') {
          this.passing = true
          const place = this.flip(this.stop)
          if (this.tape) this.log({ type: 'hand', from: place, to: place, duration: 0, how: 'pass', source })
        } else (this.orders[this.stop] ??= []).push({ move: a.move, sectors: n, source, b: o.b })
        break
      }
      case 'keep': {
        const taken = this.pull(a.goods, this.dear, this.num(o, a.amount, ev, level))
        if (!taken) break
        taken.forEach((n, i) => { this.kept[i]! += n * (a.times ?? 1) })
        if (this.tape) this.log({ type: 'take', goods: this.bag(taken), basket: this.bag(), source, why: 'keep' })
        break
      }
      case 'price': {
        const i = a.good === 'dearestSold' ? this.dear.find((x) => this.sold[x]) ?? -1 : goodIndex[a.good]
        if (i < 0) break
        const good = goodIds[i]!
        this.prices[good] = (this.prices[good] ?? 0) + this.num(o, a.amount, ev, level)
        this.sortGoods()
        if (this.tape) this.log({ type: 'price', good, price: this.price(i), source })
        break
      }
      case 'sprout': {
        const { b } = o
        if (!b) break
        const free = [[b.ring, b.pos + 1], [b.ring + 1, b.pos], [b.ring, b.pos - 1], [b.ring - 1, b.pos]].find(([r, p]) => r! >= 0 && r! < this.K && !this.plot(r!, p!))
        if (!free) break
        const building: Building = { uid: this.uid++, id: a.building, level: 1, growth: isGarden(buildingDef(a.building)) ? 1 : 0 }
        const w = this.place(building, free[0]!, (free[1]! + this.N) % this.N, null)
        this.index()
        if (this.tape) this.log({ type: 'built', building, at: this.cell(w), source })
        break
      }
      case 'haunt': this.haunted = { id: a.building, source }; break
      case 'level': for (const b of to()) this.raise(b, source); break
      case 'hide':
        for (const b of to()) {
          b.hidden = true
          if (this.tape) this.log({ type: 'hidden', uid: b.uid, at: this.cell(b), hidden: true, source })
        }
        break
      case 'rotate': {
        const old = this.grid, by = this.back ? -a.by : a.by
        const turned = (i: number) => a.ring === undefined || i % this.K === a.ring
        this.grid = old.map((b, i) => (turned(i) ? old[(i - by * this.K + old.length) % old.length]! : b))
        this.grid.forEach((b, i) => { if (b) b.pos = Math.floor(i / this.K) })
        this.index()
        if (this.tape) for (let ring = 0; ring < this.K; ring++) if (turned(ring)) this.log({ type: 'rotated', ring, by: a.by, source })
        break
      }
      case 'lose': {
        const lost = this.pull('any', this.cheap, this.num(o, a.amount, ev, level))
        if (lost && this.tape) this.log({ type: 'take', goods: this.bag(lost), basket: this.bag(), source, why: 'lose' })
        break
      }
      case 'delay': this.delayed = true; this.flushReact(); break
    }
  }

  wind(gain: number, source: Source): number {
    const total = wound(this.coils, gain, this.rules.coilsMax), amount = total - this.coils
    this.coils = total
    if (amount && this.tape) this.log({ type: 'coils', amount, total, source })
    return amount
  }
  raise(b: Work, source: Source) {
    if (b.level >= 3) return
    b.level = (b.level + 1) as Level
    if (this.tape) this.log({ type: 'leveled', uid: b.uid, at: this.cell(b), level: b.level, source })
    this.emit('level', b)
  }
  find(uid: number): Work { return this.list.find((b) => b.uid === uid)! }

  // ── оборот ──

  private fire(b: Work, by: 'hand' | 'launch', from?: { source: Source; from: Work | null }) {
    if (b.hidden || b.runs >= this.rules.runsMax) {
      if (this.tape) this.log({ type: 'blocked', uid: b.uid, at: this.cell(b), why: b.hidden ? 'hidden' : 'worn' })
      return
    }
    if (!b.runs++) { const set = needs(b.def, b.level); if (set) b.came = this.held(set) }
    if (from?.from && from.from !== b) from.from.launched++
    if (from) { this.launches++; if (from.from && !from.from.targets.includes(b)) from.from.targets.push(b) }
    const before = this.coins
    let span = 0
    if (this.tape) {
      this.tape.settle()
      const told = this.tape.told
      span = this.tape.take(b.uid, by, from && 'building' in from.source ? from.source.building : undefined, by === 'launch' && ++this.rush > pace.slow.rushAfter)
      this.log({ type: 'activate', uid: b.uid, at: this.cell(b), order: this.fired + 1, runs: b.runs, by, span, told: this.tape.told > told, ...(from && { source: from.source }) })
    }
    this.emit('activate', b, { by })
    this.fired++
    this.firedTime[this.time(b.pos)]++
    this.firedKind[b.def.kind] = (this.firedKind[b.def.kind] ?? 0) + 1
    this.last = b
    this.steps.push({ uid: b.uid, by, coins: this.coins - before, chime: this.chime })
    this.tape?.wait(span)
  }
  /** Запуски идут по одному, их собственные запуски встают в конец. */
  private drain() {
    for (let i = 0; i < this.queue.length; i++) { const q = this.queue[i]!; this.fire(q.b, 'launch', q) }
    this.queue.length = 0
    this.rush = 0
  }

  private mark(pos: number) { return pos >= 0 && pos < this.N ? this.flip(pos) : (pos < 0) !== this.back ? -1 : this.N }
  private travel(to: number, how: 'step' | 'stay' | 'back' | 'jump' | 'pass' | 'rim' | 'over', source?: Source) {
    if (this.tape) {
      this.tape.settle()
      // Мимо знакомых стрелка идёт быстро, к новости подходит обычным шагом. Манёвр виден всегда.
      const plain = how === 'step' || how === 'pass', news = !plain || this.grid.some((b) => !!b && b.pos === to && this.tape!.awaits(b.uid)), step = this.tape.step(this.N, news), duration = plain ? step : step * 2
      this.log({ type: 'hand', from: this.mark(this.here), to: this.mark(to), duration, how, ...(source && { source }) })
    }
    this.here = to
  }
  private arrive() {
    const e = this.tape?.events.at(-1)
    if (e?.type === 'hand') this.tape!.wait(e.duration)
  }

  private time(pos: number): 'day' | 'night' { return this.flip(pos) < this.N / 2 ? 'day' : 'night' }
  private bare(pos: number) { for (let r = 0; r < this.K; r++) if (this.plot(r, pos)) return false; return true }

  /** Пройти секторы пути от start до end, касаясь колец с номера ring. */
  private lap(start: number, end: number, ring: number, first: 'step' | 'rim' | 'over') {
    const { path } = this.hand, odd = this.s.revolution % 2, { skipEvery } = this.rules
    let p = start, how = first
    while (p < end) {
      if (path === 'lame' && (this.flip(p) + 1) % 2 !== odd) { p++; continue }
      this.passing = (skipEvery > 0 && (this.flip(p) + 1) % skipEvery === 0) || p >= this.N - this.rules.cutoff
      if (this.here !== p) { this.travel(p, how === 'step' && this.passing ? 'pass' : how); this.arrive() }
      how = 'step'
      this.stop = p
      if (!this.passing) { this.emit('sector'); this.drain() }
      if (!this.passing) this.touch(p, ring)
      const order = this.orders[p]?.shift()
      if (!order) { p++; continue }
      let far = order.sectors
      if (order.move === 'leap') { far = 0; while (p + far + 1 < end && this.bare(p + far + 1)) far++; if (!far) { p++; continue } }
      const jump = order.move === 'jump' || order.move === 'leap', skipped = jump ? Math.min(far, end - 1 - p) : 0
      const to = jump ? p + far + 1 : order.move === 'back' ? Math.max(0, p - far) : p
      this.travel(to < end ? to : this.N, order.move === 'leap' ? 'jump' : order.move, order.source)
      const move = this.tape?.events.at(-1)
      this.emit('hand', order.b, { pos: p, size: skipped * (this.K - ring) })
      if (move?.type === 'hand') this.tape!.wait(move.duration)
      this.drain()
      p = to
    }
    this.stop = -1
  }
  private touch(pos: number, ring: number) {
    if (this.hand.path === 'tall') {
      let top: Work | null = null
      for (let r = ring; r < this.K; r++) { const b = this.plot(r, pos); if (b && !b.hidden && (!top || b.level > top.level)) top = b }
      if (top) { this.fire(top, 'hand'); this.drain() }
      return
    }
    for (let r = ring; r < this.K; r++) { const b = this.plot(r, pos); if (b) { this.fire(b, 'hand'); this.drain() } }
  }

  revolve(): this {
    const { s, tape, rules: r } = this, { path } = this.hand
    if (!s.built) this.wind(r.idleCoils, { player: true })
    // Спрятанный товар мог удвоиться, но корзина больше предела не бывает.
    for (const i of this.dear) this.addGoods(i, s.kept[goodIds[i]!] ?? 0)
    if (tape) this.log({ type: 'start', revolution: s.revolution, chime: this.chime, basket: this.bag() })
    // Уровень от арки приходит вместе с ключом: город крутят сколько угодно, а получает его тот, кто остался под ней.
    for (const { uid, sector } of heirs(s)) this.raise(this.find(uid), { bonus: sector })
    this.stop = 0
    this.emit('start')
    this.drain()
    tape?.wait(eighths(pace.before))

    this.lap(0, this.N, 0, 'step')
    if (path === 'rim') this.lap(0, this.N, this.K - 1, 'rim')
    if (path === 'moon') this.lap(this.N / 2, this.N, 0, 'rim')
    if (this.here !== this.N) { this.travel(this.N, 'step'); this.arrive() }
    if (tape) this.log({ type: 'twelve' })
    this.emit('twelve', null, { pos: this.N - 1 })
    this.drain()
    if (this.again) {
      this.lap(Math.max(0, this.N - this.again), this.N, 0, 'over')
      if (this.here !== this.N) { this.travel(this.N, 'over'); this.arrive() }
    }
    if (this.over) {
      this.lap(0, Math.min(this.N, this.over), 0, 'over')
      if (this.here !== this.N) { this.travel(this.N, 'over'); this.arrive() }
    }

    tape?.wait(eighths(pace.after) / 2)
    this.emit('noon', null, { pos: this.N - 1 })
    this.queue.length = 0
    tape?.settle()
    if (r.growth) for (const b of this.list) if (isGarden(b.def)) this.grow(b, r.growth, { building: b.uid })
    this.carried = cents((this.chime - 1) * r.chimeCarry)
    if (path === 'swing' && !this.back) {
      this.carried = cents(this.chime - 1)
      this.basket.forEach((n, i) => { this.kept[i]! += n })
    } else this.wasted = this.bag()
    tape?.wait(eighths(pace.after) / 2)
    if (tape) this.log({ type: 'noon', coins: this.coins, wasted: this.wasted, total: s.coins + this.coins })
    return this
  }

  /** Записать город обратно в состояние: здания, витки, одноразовое, случайность часа. */
  save(d: Draft) {
    d.rings = Array.from({ length: this.K }, () => Array(this.N).fill(null))
    for (const b of this.list) {
      const same = b.was && b.was.level === b.level && b.was.growth === b.growth && !!b.was.hidden === b.hidden
      d.rings[b.ring]![this.sector(b.pos)] = same ? b.was : { uid: b.uid, id: b.def.id, level: b.level, growth: b.growth, ...(b.hidden && { hidden: true as const }) }
    }
    d.coils = this.coils
    d.nextUid = this.uid
    d.rng.hour = this.rng
    for (const sector of this.erased) d.signs[sector] = null
    for (const uid of this.brokenGears) {
      const slot = d.shaft.findIndex((g) => g.uid === uid)
      this.tape?.push({ type: 'gearRemoved', gear: d.shaft[slot]!, slot, broken: true })
      d.shaft.splice(slot, 1)
    }
  }
  /** Что оборот оставляет следующему ходу. */
  saveRevolution(d: Draft) {
    this.save(d)
    d.coins += this.coins
    d.kept = this.bag(this.kept)
    d.carried = this.carried
    d.prices = this.prices
    d.revolution++
    const best = this.list.reduce<Work | null>((a, b) => (!a || b.coins > a.coins ? b : a), null)
    d.stats.earned += this.coins
    d.stats.launches += this.launches
    d.stats.bestRevolution = Math.max(d.stats.bestRevolution, this.coins)
    d.stats.bestChime = Math.max(d.stats.bestChime, this.chime)
    if (best && best.coins > (d.stats.bestBuilding?.coins ?? 0)) d.stats.bestBuilding = { id: best.def.id, coins: best.coins }
  }
}
