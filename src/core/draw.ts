// Всё случайное между оборотами: предложения, витрина, знаки, дорога, награды. У каждой цели свой поток.
import { buildings, draw, gearDraw, gearPrice, gears, giftSize, rewards, standEvery } from '../content/index.ts'
import { buildingDef, comes, type Draft, guildDef, has, towerDef } from './defs.ts'
import { chance, int, makeRng, pick, rand, shuffle, weighted, weightedMany } from './rng.ts'
import { payment } from './rules.ts'
import type { BuildingDef, BuildingId, Choice, GearId, GuildId, HourPlan, HourRuleId, Offer, Rarity, RewardId, RngState, Rules, RunSetup, SignId, StandItem } from './types.ts'

const lower: Record<Rarity, Rarity | null> = { gold: 'silver', silver: 'copper', copper: null }

function roll(r: RngState, odds: { silver: { first: number; perHour: number }; gold: { first: number; perHour: number } }, hour: number, factor = 1): Rarity {
  const x = rand(r), gold = (odds.gold.first + odds.gold.perHour * (hour - 1)) * factor
  return x < gold ? 'gold' : x < gold + (odds.silver.first + odds.silver.perHour * (hour - 1)) * factor ? 'silver' : 'copper'
}

/**
 * Незнакомые здания забега, по одному на раунд. Первое здание незнакомой гильдии уже стоит в городе: оно и есть новое в первом раунде,
 * а с двумя незнакомыми гильдиями заняты два раунда. standing: кто стоит, coming: кого каждый раунд приносят часы, null у занятого раунда.
 * Спокойное начало (calm) тоже занимает первый раунд: на новой башне хватает и нового циферблата.
 */
export function strangers({ guilds, open }: RunSetup): { standing: BuildingId[]; coming: (BuildingId | null)[] } {
  const own = (open.queue ?? []).filter((id) => { const { guild } = buildingDef(id); return !guild || guilds.includes(guild) })
  const standing = own.filter((id) => guilds.some((g) => guildDef(g).starter === id))
  const busy = Math.max(standing.length, open.calm ? 1 : 0)
  return { standing, coming: [...Array<null>(busy).fill(null), ...own.filter((id) => !standing.includes(id))] }
}

/** Что вообще может выпасть: знакомое, своих гильдий, без побегов и без золота, которое уже выросло до предела. */
function pool(d: Draft): BuildingDef[] {
  const { open, guilds } = d.setup, { standing, coming } = strangers(d.setup), known = new Set([...open.buildings, ...standing, ...coming.slice(0, d.hour)]), grown = new Set(d.rings.flat().filter((b) => b?.level === 3).map((b) => b!.id))
  return buildings.filter((b) => !b.token && known.has(b.id) && (!b.guild || guilds.includes(b.guild)) &&
    comes(b, open.systems) && !(b.rarity === 'gold' && grown.has(b.id)))
}

export function drawOffers(d: Draft, rules: Rules): Offer[] {
  const r = d.rng.offers, all = pool(d), out: string[] = []
  const script = d.setup.script?.turns[d.revolution - 1]?.offers
  const news = !script && d.turn === 1 && !d.refreshes && strangers(d.setup).coming[d.hour - 1]
  if (news) out.push(news)
  if (script) out.push(...script)
  else while (out.length < rules.offers && out.length < all.length) {
    const rest = all.filter((b) => !out.includes(b.id))
    if (out.length === 2 && chance(r, d.hour < draw.copyFrom ? draw.copyChance : 1)) {
      const copies = [...new Set(d.rings.flat().flatMap((b) => (b && b.level < 3 ? [b.id] : [])))].filter((id) => rest.some((b) => b.id === id))
      if (copies.length) { out.push(pick(r, copies)); continue }
    }
    const x = rand(r), guild: GuildId | null = x < draw.guildShare / 2 ? d.setup.guilds[0] : x < draw.guildShare ? d.setup.guilds[1] : null
    let rarity: Rarity | null = roll(r, draw, d.hour, rules.rareFactor), found: BuildingDef[] = []
    for (; rarity && !found.length; rarity = lower[rarity]) found = rest.filter((b) => b.guild === guild && b.rarity === rarity)
    out.push(pick(r, found.length ? found : rest).id)
  }
  const { sectors } = towerDef(d.setup.tower)
  return out.map((id) => ({ id, sector: buildingDef(id).rarity === 'copper' ? null : int(r, 0, sectors - 1) }))
}

/**
 * Разные открытые шестерни не с вала. Первой, если есть, идёт одна из уже показанных и не взятых, остальные новые.
 * Нет подходящего металла: берём любую из разрешённых.
 */
function drawGears(d: Draft, r: RngState, count: number, metals: readonly Rarity[]): GearId[] {
  const out: GearId[] = [], shown = d.shown ?? []
  const rest = () => gears.filter((g) => d.setup.open.gears.includes(g.id) && metals.includes(g.rarity) && !out.includes(g.id) && !d.shaft.some((x) => x.id === g.id))
  const again = rest().filter((g) => shown.includes(g.id))
  if (again.length) out.push(pick(r, again).id)
  for (let list = rest(); out.length < count && list.length; list = rest()) {
    const news = list.filter((g) => !shown.includes(g.id)), from = news.length ? news : list
    let rarity: Rarity | null = roll(r, gearDraw, d.hour), found: typeof list = []
    for (; rarity && !found.length; rarity = lower[rarity]) found = from.filter((g) => g.rarity === rarity)
    out.push(pick(r, found.length ? found : from).id)
  }
  d.shown = [...new Set([...shown, ...out])]
  return out
}
const gearRarity = Object.fromEntries(gears.map((g) => [g.id, g.rarity]))
export const drawStand = (d: Draft, rules: Rules): StandItem[] =>
  has(d.setup, 'gears') && d.hour % standEvery === 0 ? drawGears(d, d.rng.stand, rules.standSize, ['copper', 'silver', 'gold']).map((id) => ({ id, price: gearPrice[gearRarity[id]!] + rules.standExtra })) : []

/** Две раскладки знаков для колеса «Гравёр». Первая та же, что выпадет без выбора. */
export function signLayouts(setup: RunSetup): [(SignId | null)[], (SignId | null)[]] {
  const r = makeRng(setup.seed, 'signs')
  return [layout(setup, r), layout(setup, r)]
}
export function layout(setup: RunSetup, r: RngState): (SignId | null)[] {
  const { sectors, signs: count } = towerDef(setup.tower), out: (SignId | null)[] = Array(sectors).fill(null), { signs } = setup.open
  if (!has(setup, 'signs') || !signs.length) return out
  // Сначала каждый знак по разу, повторы только когда знаков меньше, чем мест.
  const kinds = Array.from({ length: Math.ceil(count / signs.length) }, () => shuffle(r, signs)).flat()
  shuffle(r, out.map((_, i) => i)).slice(0, count).forEach((sector, i) => { out[sector] = kinds[i]! })
  return out
}

// ── дорога и награды ──

const rewardPool = (setup: RunSetup, rich: boolean) => rewards.filter((x) => !!x.rich === rich &&
  (x.id !== 'sign' || (has(setup, 'signs') && setup.open.signs.length > 0)) && (x.id !== 'spring' || has(setup, 'coils')) && (!['gear', 'goldGear', 'tooth'].includes(x.id) || has(setup, 'gears')))

const plan = (setup: RunSetup, hour: number, rules: readonly HourRuleId[], reward: RewardId | null): HourPlan =>
  ({ payment: payment(setup, hour, rules), rules, reward: hour === towerDef(setup.tower).payments.length || !has(setup, 'gifts') ? null : reward })

/** Дорога на начало забега. null: этот час выберут на развилке. */
export function drawRoad(setup: RunSetup, r: RngState): (HourPlan | null)[] {
  const tower = towerDef(setup.tower), count = tower.payments.length, open = setup.open.hourRules
  const forks = has(setup, 'forks'), special = has(setup, 'special') && open.length > 0, both = setup.step >= 5
  let before: readonly HourRuleId[] = []
  if (setup.script) return setup.script.payments.map((_, i) => plan(setup, i + 1, [], null))
  return tower.payments.map((_, i) => {
    const hour = i + 1
    if (special && tower.special.includes(hour)) {
      const fresh = open.filter((id) => !before.includes(id))
      before = shuffle(r, fresh.length ? fresh : open).slice(0, both && hour === count ? 2 : 1)
      return plan(setup, hour, before, weighted(r, rewardPool(setup, true), (x) => x.weight).id)
    }
    if (!forks) return plan(setup, hour, [], hour % 2 || !has(setup, 'gears') ? 'blueprint' : 'gear')
    // Награды в последнем часу нет, поэтому две обычные створки были бы одинаковыми.
    return hour === 1 ? plan(setup, 1, [], 'blueprint') : hour === count ? plan(setup, hour, [], null) : null
  })
}

export function drawFork(d: Draft): Extract<Choice, { type: 'fork' }> {
  const r = d.rng.fork, { setup } = d, hour = d.hour + 1, poor = weightedMany(r, rewardPool(setup, false), 2, (x) => x.weight)
  const easy = plan(setup, hour, [], poor[0]!.id)
  if (!has(setup, 'special') || !setup.open.hourRules.length) return { type: 'fork', options: [easy, plan(setup, hour, [], (poor[1] ?? poor[0]!).id)] }
  const past = d.road.slice(0, d.hour).findLast((h) => h?.rules.length)?.rules ?? [], next = d.road[hour]?.rules ?? []
  const all = setup.open.hourRules, fresh = all.filter((id) => !past.includes(id)), best = fresh.filter((id) => !next.includes(id))
  const rule = pick(r, best.length ? best : fresh.length ? fresh : all)
  return { type: 'fork', options: [easy, plan(setup, hour, [rule], weighted(r, rewardPool(setup, true), (x) => x.weight).id)] }
}

/** Выбор для награды или null, если выбирать не из чего. */
export function drawReward(d: Draft, id: RewardId): Choice | null {
  const r = d.rng.reward
  switch (id) {
    case 'gear': case 'goldGear': {
      const options = drawGears(d, r, giftSize, id === 'gear' ? ['copper', 'silver'] : ['silver', 'gold'])
      return options.length ? { type: 'gear', options } : null
    }
    case 'blueprint': {
      // Сначала серебро и золото, медь только если редких не хватает.
      const all = shuffle(r, pool(d)), rare = all.filter((b) => b.rarity !== 'copper')
      const options = [...new Set([...rare, ...all])].slice(0, giftSize).map((b) => b.id)
      return options.length ? { type: 'blueprint', options } : null
    }
    case 'master': return d.rings.some((ring) => ring.some((b) => b && b.level < 3 && !buildingDef(b.id).token)) ? { type: 'master' } : null
    case 'sign': return { type: 'sign', options: shuffle(r, d.setup.open.signs).slice(0, giftSize) }
    case 'spring': case 'tooth': return null
  }
}

/** Колесо «Подарок часовщика»: медная шестерня перед первым ходом. */
export const firstGear = (d: Draft): Choice | null => {
  const options = drawGears(d, d.rng.reward, giftSize, ['copper'])
  return options.length ? { type: 'gear', options } : null
}
