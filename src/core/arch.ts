// Арка на двенадцати: слева и справа висят бонусы, игрок останавливает под ней сектор, и тот держит бонус до конца раунда.
// Город крутится целиком, здания друг относительно друга стоят на месте. Поэтому поворот меняет только arch.under, а не rings.
import { bonuses, sectorsUnderArch } from '../content/index.ts'
import { City } from './city.ts'
import { bonusDef, buildingDef, type Draft, has } from './defs.ts'
import { makeRng, shuffle } from './rng.ts'
import { rules } from './rules.ts'
import type { Tape } from './tape.ts'
import type { BonusId, Building, Refusal, RunState, Side } from './types.ts'

type S = RunState | Draft
const sides = ['left', 'right'] as const

/** Секторы, которые встают под арку вместе с этим: на вокзале они вдвое уже и помещаются по два. */
export function pair(s: S, sector: number): number[] {
  const wide = sectorsUnderArch(s.rings[0]!.length), first = sector - (sector % wide)
  return Array.from({ length: wide }, (_, i) => first + i)
}
/** Сколько шагов по ходу стрелки от арки до сектора и сколько шагов во всём круге. */
function wayTo(s: S, sector: number): { far: number; all: number } {
  const wide = sectorsUnderArch(s.rings[0]!.length), all = s.rings[0]!.length / wide, { under } = s.arch!
  // До первого поворота под аркой начало круга: первый сектор стоит на полшага правее, последний на полшага левее.
  return { all, far: under === null ? Math.floor(sector / wide) + 0.5 : (Math.floor(sector / wide) - Math.floor(under / wide) + all) % all }
}
/** С какой стороны сектор подъезжает к арке: по короткой дороге. Нижний подходит с обеих, тот, что уже под ней, ни с одной. */
export function sidesOf(s: S, sector: number): readonly Side[] {
  const { far, all } = wayTo(s, sector)
  return far === 0 ? [] : far < all / 2 ? ['right'] : far > all / 2 ? ['left'] : sides
}

const housed = (s: S, sector: number) => pair(s, sector).flatMap((i) => s.rings.flatMap((r) => (r[i] && !r[i]!.hidden ? [r[i]!] : [])))
const grows = (b: Building) => b.level < 3 && !buildingDef(b.id).token
/** Уровень получает тот, у кого он ниже, а при равных тот, кто ближе к арке. */
const heir = (s: S, sector: number) => housed(s, sector).filter(grows).sort((a, b) => a.level - b.level).findLast((b, _, l) => b.level === l[0]!.level)

/** Почему бонус этой стороны сектору не взять. null: можно. */
function refusal(s: S, sector: number, side: Side): Refusal | null {
  const { arch } = s, bonus = arch?.[side]
  if (!arch || s.phase !== 'build' || !has(s.setup, 'spin')) return 'notNow'
  if (s.rotations >= rules(s).spins) return 'spun'
  if (!(sector in s.rings[0]!)) return 'badTarget'
  if (!sidesOf(s, sector).includes(side)) return sidesOf(s, sector).length ? 'badTarget' : 'underArch'
  if (!bonus) return 'spun'
  if (arch.used.includes(sector)) return 'hadBonus'
  if (!housed(s, sector).length) return 'emptySector'
  return bonusDef(bonus).level && !heir(s, sector) ? 'topLevel' : null
}
/** Кого сейчас можно остановить под аркой: сначала слева, потом справа, каждый раз от ближнего к дальнему. Нижний сектор есть в обоих списках. */
export const stops = (s: RunState): { sector: number; side: Side }[] => !s.arch ? [] : sides.flatMap((side) =>
  s.rings[0]!.flatMap((_, sector) => (pair(s, sector)[0] === sector && !refusal(s, sector, side) ? [{ sector, side }] : []))
    .sort((a, b) => (wayTo(s, a.sector).far - wayTo(s, b.sector).far) * (side === 'left' ? -1 : 1)))

/** Город поворачивается, сектор встаёт под арку и берёт бонус своей стороны. */
export function spin(d: Draft, sector: number, side: Side, tape: Tape | null): Refusal | null {
  const why = refusal(d, sector, side)
  if (why) return why
  const arch = d.arch!, bonus = arch[side]!, both = pair(d, sector), first = both[0]!, level = bonusDef(bonus).level
  d.arch = { ...arch, [side]: null, under: first, used: [...arch.used, ...both], lit: level ? arch.lit : [...arch.lit, ...both.map((x) => ({ sector: x, bonus }))] }
  d.rotations++
  tape?.push({ type: 'spun', sector: first, side, bonus, from: arch.under })
  if (level) {
    const city = new City(d, tape)
    city.raise(city.find(heir(d, sector)!.uid), { bonus: first })
    city.save(d)
  }
  return null
}

// ── что висит на арке ──

/** Виды, знакомые игроку в этом раунде. */
function known({ setup, hour }: Draft): BonusId[] {
  const { bonuses: first, laterBonuses = [] } = setup.open
  return [...(first ?? bonuses.map((b) => b.id)), ...laterBonuses.filter((l) => l.hour <= hour).map((l) => l.bonus)]
}
/** Уровень некому дать, когда весь город уже третьего уровня. */
const useful = (d: Draft) => { const young = d.rings.some((r) => r.some((b) => b && grows(b))); return (b: BonusId) => young || !bonusDef(b).level }
/** Следующий бонус из мешка. Две стороны обещают выбор, поэтому рядом с other такой же не повиснет, пока знакомых видов хотя бы два. */
function draw(d: Draft, other: BonusId | null): BonusId | null {
  const arch = d.arch!, all = known(d), good = all.filter(useful(d)), fits = (b: BonusId) => good.includes(b) && (b !== other || good.every((x) => x === other))
  if (!good.length) return null
  const rng: typeof arch.rng = [...arch.rng], bag = [...arch.bag]
  while (!bag.some(fits)) bag.push(...shuffle(rng, all))
  const [bonus] = bag.splice(bag.findIndex(fits), 1)
  d.arch = { ...arch, bag, rng }
  return bonus!
}

export function openArch(d: Draft) {
  d.arch = { left: null, right: null, under: null, lit: [], used: [], bag: [], rng: makeRng(d.setup.seed, 'arch') }
}
/** Начало хода: на пустую сторону приходит новый бонус, а незнакомый вид своего раунда сразу висит справа. */
export function refill(d: Draft, tape: Tape | null) {
  if (!d.arch) return
  const was = d.arch, fresh = d.turn === 1 ? d.setup.open.laterBonuses?.find((l) => l.hour === d.hour)?.bonus : undefined, keep = useful(d)
  // Вместе с новым видом мешок набирают заново: иначе он ждал бы, пока кончится старый.
  if (fresh) d.arch = { ...d.arch, right: fresh, bag: [] }
  for (const [side, other] of [sides, [...sides].reverse()] as const) if (!d.arch[side!] || !keep(d.arch[side!]!)) { const bonus = draw(d, d.arch[other!]); d.arch = { ...d.arch, [side!]: bonus } }
  const { left, right } = d.arch
  if (left !== was.left || right !== was.right) tape?.push({ type: 'bonuses', left, right, ...(fresh && { fresh }) })
}
/** Раунд кончился: бонусы гаснут, и каждый сектор снова может взять новый. still: раунд ещё идёт, кто брал бонус, помним. */
export function dim(d: Draft, still = false) {
  if (d.arch) d.arch = { ...d.arch, lit: [], used: still ? d.arch.used : [] }
}
