// Арки стоят на ободе, а город крутится под ними. Кто стоит под аркой, когда завели ключ, держит её бонус до конца раунда.
// Стрелка всегда начинает с двенадцати, поэтому поворот меняет и порядок зданий: игрок выбирает между порядком и бонусом.
import { bonuses, hiddenPlace, sectorsUnderArch } from '../content/index.ts'
import { bonusDef, buildingDef, type Draft, has } from './defs.ts'
import { makeRng, pick, shuffle } from './rng.ts'
import { rules } from './rules.ts'
import type { Tape } from './tape.ts'
import type { BonusId, Building, Gate, Refusal, RunState } from './types.ts'

type S = RunState | Draft
const size = (s: S) => s.rings[0]!.length
/** Ширина арки в секторах. Город крутится такими же шагами: на вокзале секторы вдвое уже и ходят парами. */
export const wideOf = (s: S) => sectorsUnderArch(size(s))
/** Место обода, на котором сейчас стоит сектор города. */
export const placeOf = (s: S, sector: number) => (sector + (s.turned ?? 0)) % size(s)
/** Секторы города, которые стоят под аркой. */
export const covered = (s: S, { place }: Gate): number[] => Array.from({ length: wideOf(s) }, (_, i) => (place + i - (s.turned ?? 0) + size(s)) % size(s))

/** Кто держит бонус на этом ходу: взявшие его раньше и те, кто стоит под арками. Один и тот же бонус дважды на сектор не ложится. */
export function litOf(s: S): { sector: number; bonus: BonusId }[] {
  if (!s.arch) return []
  const { lit, gates } = s.arch
  return [...lit, ...gates.flatMap((g) => (bonusDef(g.bonus).level ? [] : covered(s, g).filter((sector) => !lit.some((x) => x.sector === sector && x.bonus === g.bonus)).map((sector) => ({ sector, bonus: g.bonus }))))]
}

const grows = (b: Building) => b.level < 3 && !buildingDef(b.id).token
/** Кому арка поднимет уровень: зданию с самым низким, а при равных тому, что ближе к арке. */
export function heirs(s: S): { uid: number; sector: number }[] {
  return (s.arch?.gates ?? []).flatMap((g) => {
    if (!bonusDef(g.bonus).level) return []
    const homes = covered(s, g).flatMap((sector) => s.rings.flatMap((r) => { const b = r[sector]; return b && !b.hidden && grows(b) ? [{ b, sector }] : [] })), low = Math.min(...homes.map(({ b }) => b.level)), heir = homes.findLast(({ b }) => b.level === low)
    return heir ? [{ uid: heir.b.uid, sector: heir.sector }] : []
  })
}

/** Повернуть город: сектор 0 встаёт на место to. */
export function spin(d: Draft, to: number, tape: Tape | null): Refusal | null {
  const from = d.turned ?? 0
  if (!d.arch || d.phase !== 'build' || !has(d.setup, 'spin')) return 'notNow'
  if (rules(d).frozen) return 'frozen'
  if (!Number.isInteger(to) || to < 0 || to >= size(d) || to % wideOf(d)) return 'badTarget'
  if (to === from) return null
  d.turned = to
  d.rotations = to === (d.stood ?? 0) ? 0 : 1
  tape?.push({ type: 'spun', from, to })
  return null
}

// ── где стоят арки и что на них висит ──

/** Виды, знакомые игроку в этом раунде. */
function known({ setup, hour }: Draft): BonusId[] {
  const { bonuses: first, laterBonuses = [] } = setup.open
  return [...(first ?? bonuses.map((b) => b.id)), ...laterBonuses.filter((l) => l.hour <= hour).map((l) => l.bonus)]
}
/** Уровень некому дать, когда весь город уже третьего уровня. */
const useful = (d: Draft) => { const young = d.rings.some((r) => r.some((b) => b && grows(b))); return (b: BonusId) => young || !bonusDef(b).level }

export function openArch(d: Draft) {
  d.arch = { gates: [], lit: [], caught: false, past: [], bag: [], rng: makeRng(d.setup.seed, 'arch') }
}
/**
 * Начало хода: арки встают в новых местах с новыми бонусами. Незнакомый вид своего раунда приходит сразу.
 * Место самое пустое из тех, что видны: под случайной аркой в половине ходов уже кто-то стоял, и крутить было незачем.
 */
export function hang(d: Draft, tape: Tape | null) {
  if (!d.arch) return
  const fresh = d.turn === 1 ? d.setup.open.laterBonuses?.find((l) => l.hour === d.hour)?.bonus : undefined, all = known(d), good = all.filter(useful(d)), wide = wideOf(d), n = size(d) / wide
  const rng: typeof d.arch.rng = [...d.arch.rng], bag = fresh ? [] : [...d.arch.bag], { past } = d.arch, gates: Gate[] = []
  // Две арки одного вида ни о чём не спрашивают, поэтому пока бонус один, арка тоже одна.
  const count = Math.min(d.hour < (d.setup.open.secondGate ?? 0) ? 1 : 2, new Set(good).size)
  while (gates.length < count) {
    const fits = (b: BonusId) => good.includes(b) && !gates.some((g) => g.bonus === b)
    let bonus = !gates.length && fresh && good.includes(fresh) ? fresh : undefined
    if (!bonus) { while (!bag.some(fits)) bag.push(...shuffle(rng, all)); bonus = bag.splice(bag.findIndex(fits), 1)[0]! }
    const free = Array.from({ length: n }, (_, i) => i).filter((p) => !hiddenPlace(p, n) && !past.includes(p * wide) && gates.every((g) => { const far = Math.abs(g.place / wide - p); return Math.min(far, n - far) >= 2 }))
    const homes = (p: number) => covered(d, { place: p * wide, bonus }).reduce((k, sector) => k + d.rings.filter((r) => r[sector]).length, 0), few = Math.min(...free.map(homes))
    gates.push({ place: pick(rng, free.filter((p) => homes(p) === few)) * wide, bonus })
  }
  d.arch = { ...d.arch, gates, bag, rng }
  tape?.push({ type: 'gates', gates, ...(fresh && { fresh }) })
}
/** Ход сыгран: кто стоял под арками, держит бонус дальше. blown: сквозняк задул бонусы вместе с ходом. */
export function take(d: Draft, blown: boolean) {
  if (!d.arch) return
  const { gates, caught } = d.arch
  d.arch = { ...d.arch, lit: blown ? [] : litOf(d), caught: caught || gates.some((g) => covered(d, g).some((sector) => d.rings.some((r) => r[sector]))), past: gates.map((g) => g.place), gates: [] }
}
/** Раунд кончился: бонусы гаснут. */
export function dim(d: Draft) {
  if (d.arch) d.arch = { ...d.arch, lit: [], caught: false, past: d.arch.gates.length ? d.arch.gates.map((g) => g.place) : d.arch.past, gates: [] }
}
