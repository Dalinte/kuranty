// Карточка здания: части, которые видно порознь. Имя, дело крупно, одна фраза, куда ставить, улучшение.
// Из тех же частей собраны новинка и справочник: одно и то же игрок узнаёт с первого взгляда.
import type { View } from '../app/contract.ts'
import { glyphs } from '../content/glyphs.ts'
import { buildings, goods } from '../content/index.ts'
import type { Building, BuildingId, Forecast, Glyph, GlyphRow, GoodId, Level, RunState, SignId, System, Where } from '../core/types.ts'
import { h, num } from './dom.ts'
import { aura, face, half, PICTURE, SIGNS } from './glyph.ts'
import { buildingText, growthText, masterText, signText } from './info.ts'
import { buildingDef, goodDef, guildDef, icon, kindName, metalName, signDef, thumb, toward, verdict } from './kit.ts'
import { plain, rich, type Tip } from './tip.ts'

type Prices = Partial<Record<GoodId, number>>
const pic = (name: string, cls = '') => icon(PICTURE[name] ?? name, cls)
const decimal = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',')

// ── что игрок уже знает ──
/** О незнакомом карточка молчит: «Цех, Пекари, Медь» в первых раундах ничего не говорят. */
export interface Known { growth: boolean; kinds: boolean; guilds: boolean; metals: boolean }
/** Дело здания зависит от вида других. Дом и цех нарисованы в самом деле, ради них вид на карточке не нужен. */
const kindly = new Set(buildings.filter((b) => /"(?:garden|shop|bell|device)"|"of":"kinds"/.test(JSON.stringify(b.effects.filter((e) => !e.master)))).map((b) => b.id))
export function knownTo({ profile, run }: View): Known {
  const has = (s: System) => profile.systems.includes(s) || !!run?.setup.open.systems.includes(s)
  return { growth: has('growth'), guilds: has('guilds'), metals: has('silver'), kinds: profile.seen.buildings.some((id) => kindly.has(id)) }
}
/** Вид, гильдия, металл: на них ссылаются тексты других зданий. */
export function traits(id: BuildingId, k: Known) {
  const def = buildingDef(id)
  return (k.kinds || (k.guilds && def.guild) || k.metals) && h('div', { class: 'traits' },
    k.kinds && h('span', null, icon(`kind-${def.kind}`), kindName[def.kind]),
    k.guilds && def.guild && h('span', null, icon(`guild-${def.guild}`), guildDef(def.guild).name),
    k.metals && h('span', { class: `metal ${def.rarity}` }, metalName[def.rarity]))
}

// ── дело ──
type Bit = Extract<Glyph, { icon: string }>
type Area = Exclude<Extract<Glyph, { sign: string }>['sign'], 'into' | 'plus' | 'each'>
/** Строка значков по смыслу: что здание даёт (head), за что или кому (tail). */
interface Deed { head: (Bit | null)[]; tail: Bit[]; each: boolean; area?: Area }
function parse(row: readonly Glyph[]): Deed {
  const d: Deed = { head: [], tail: [], each: false }
  for (const g of row) {
    if ('icon' in g) (d.each || d.area ? d.tail : d.head).push(g)
    else if (g.sign === 'into') d.head.push(null)
    else if (g.sign === 'each') d.each = true
    else if (g.sign !== 'plus') d.area = g.sign
  }
  return d
}
/** Вид здания: «за каждый дом», «запускает соседние дома», «прибавляет соседним домам». */
const KIND: Record<string, readonly [string, string, string]> = { house: ['дом', 'дома', 'домам'], garden: ['сад', 'сады', 'садам'], workshop: ['цех', 'цеха', 'цехам'], shop: ['лавку', 'лавки', 'лавкам'], bell: ['колокол', 'колокола', 'колоколам'], device: ['механизм', 'механизмы', 'механизмам'] }
const isGood = (id: string) => goods.some((g) => g.id === id)

/** За что платят или на кого здание действует, словами. */
function told({ head, tail, each, area }: Deed): string {
  const [a, b] = tail.map((x) => x.icon), n = tail[0]?.n, kind = a?.startsWith('kind-') ? KIND[a.slice(5)]! : null, near = area === 'near' ? ' рядом' : area === 'all' ? ' города' : ''
  if (each) {
    if (!a) return area === 'all' ? 'за каждое здание города' : 'за каждого соседа'
    if (kind) return area ? `за каждый ${kind[0]}${near}` : `за каждый удар ${kind[0]}а`
    if (a === 'growth') return `за ${n ? `каждые ${n} единицы` : 'каждую единицу'} роста${b ? ' всех садов' : ''}`
    if (a === 'good') return b ? 'за каждый товар, который делает цех' : 'за каждый товар в корзине'
    if (a === 'empty') return n ? `за каждые ${n} пустых участка${near}` : `за каждый пустой участок${near}`
    if (a === 'chime') return 'за каждую единицу звона'
    if (a === 'launch') return 'за каждый следующий раз'
    return a === 'grain' ? 'за каждое зерно в корзине' : `за каждый ${goodDef(a).name.toLowerCase()}`
  }
  if (!area) return ''
  if (head.at(-1)?.icon !== 'launch') return kind ? `соседним ${kind[2]}` : ''
  if (a === 'crown') return 'запускает самого сильного соседа'
  if (kind) return area === 'near' ? `запускает соседние ${kind[1]}` : `запускает следующий ${kind[0]}`
  return { near: 'запускает всех соседей', next: 'запускает следующее здание', prev: 'запускает здание перед ним', opposite: 'запускает здание напротив', all: 'запускает весь город' }[area]
}
/** Цены на карточке. told: чью цену уже назвали, второй раз она только мешает. */
interface Tags { prices: Prices; told: Set<string> }
/** Подпись под картинкой. У товара это цена: видно, ради чего зерно мелют в муку. last: то, что вышло. roomy: в ряду есть место для слов. */
function under({ icon: name, n }: Bit, last: boolean, roomy: boolean, { prices, told }: Tags): (Node | string)[] {
  if (isGood(name)) {
    if (told.has(name)) return []
    told.add(name)
    return [num(goodDef(name).price + (prices[name as GoodId] ?? 0)), icon('coin'), roomy ? 'за штуку' : '']
  }
  const word = ({ good: 'товар', coin: n ? 'сверх цены' : 'монеты', chime: 'звон', growth: 'рост', wait: 'стрелка ждёт', launch: 'запуск' } as Record<string, string>)[name]
  return word && (last || name === 'good' || name === 'wait') ? [word] : []
}

/** Ряд дела. was: то же дело прошлого уровня, тогда каждое новое число стоит рядом со старым. */
function rowEl(row: readonly Glyph[], tags: Tags, was?: readonly Glyph[], spelled = '') {
  const d = parse(row), old = was && parse(was), trade = d.head.includes(null), words = told(d) || spelled, last = d.tail.at(-1)
  const bits = d.head.map((g, i) => {
    if (!g) return toward()
    const before = old?.head[i]?.n, plus = !trade && g.icon !== 'launch' && /^\d/.test(g.n ?? '') ? '+' : '', changed = old && before !== g.n
    return h('span', { class: `bit ${g.icon === 'moon-new' ? 'when' : ''}` },
      h('span', { class: 'bit-top' }, changed && g.n && [h('b', { class: 'was' }, plus + (before ?? '×1')), toward()], g.n && h('b', { class: changed ? 'new' : null }, plus + g.n), pic(g.icon)),
      h('small', null, under(g, trade && i === d.head.length - 1, d.head.length < 4 && !words, tags)))
  })
  // Картинка того, за что платят, стоит после слов: сначала фраза, потом её образ.
  const sight = last ? pic(last.icon) : d.area ? SIGNS[d.area]() : null
  return h('div', { class: `deed-row ${d.head.length > 4 || (trade && words) ? 'crowd' : ''}` }, bits, words && h('span', { class: 'deed-words' }, words), sight && h('span', { class: 'deed-sight' }, sight))
}
/** «2 и ещё 2 за каждый дом» это два ряда: с плюсом посередине их читали как сумму. */
const split = (row: readonly Glyph[]) => row.reduce<Glyph[][]>((out, g) => { if ('sign' in g && g.sign === 'plus') out.push([]); else out.at(-1)!.push(g); return out }, [[]])
/** Счёт, который картинкой не нарисовать: «за каждый вид зданий по соседству». Число и условие берём из фразы здания, она собрана из тех же данных. */
interface Row extends GlyphRow { spelled?: string }
const COUNTED = /(\d+(?:,\d+)?) (?:монет|звон)\S* (за кажд[^.,]*?)(?= и |[.,]|$)/, EACH = /Каждый (.+?) (?:добавляет|приносит) (\d+(?:,\d+)?) /
function rowsOf(id: BuildingId, level: Level, grows: boolean): Row[] {
  const rows: Row[] = glyphs(buildingDef(id), level)?.filter((r) => grows || !r.growth) ?? []
  return rows.map((r) => {
    const i = r.row.findIndex((g) => 'icon' in g && !g.n && (g.icon === 'coin' || g.icon === 'chime'))
    if (i < 0 || r.row.some((g) => 'sign' in g)) return r
    const text = plain(buildingText(id, level)), a = COUNTED.exec(text), b = EACH.exec(text), n = a?.[1] ?? b?.[2]
    return n ? { ...r, spelled: a?.[2] ?? `за каждый ${b![1]}`, row: r.row.map((g, k) => (k === i && 'icon' in g ? { ...g, n: `+${n}` } : g)) } : r
  })
}
const most = (max: NonNullable<GlyphRow['max']>) => h('span', { class: 'deed-max' }, h('small', null, 'максимум'), h('b', null, decimal(max.n), pic(max.icon)))

/** Что здание делает, крупно: на каждое дело свой ряд, предел отдельной табличкой. null: картинками честно не сказать, говорит фраза. */
export function deeds(id: BuildingId, level: Level, k: Known, prices: Prices = {}): HTMLElement | null {
  const rows = rowsOf(id, level, k.growth), tags: Tags = { prices, told: new Set() }
  return rows.length ? h('div', { class: 'deeds' }, rows.map((r) => h('div', { class: 'deed' }, h('div', { class: 'deed-rows' }, split(r.row).map((x) => rowEl(x, tags, undefined, r.spelled))), r.max && most(r.max)))) : null
}
/** Слова, которые ничего не добавляют к картинке и числу. */
const FILLER = /^(принос|добавля|даёт$|ещё$|и$|за$|в$|на$|по$|город|люб|монет|звон|вит)/, stem = (w: string) => (/^(сосед|рядом)/.test(w) ? 'рядом' : w.slice(0, 4))
const wordsOf = (s: string) => plain(s).toLowerCase().split(/[^а-яё]+/).filter((w) => w && !FILLER.test(w)).map(stem)
/** Ряды уже сказали всё: «+2 монеты за каждый дом рядом» второй раз словами не читают. Имя товара, условие и само превращение рядами не сказаны, с ними фраза остаётся. */
function repeats(text: string, rows: readonly Row[]) {
  const said = new Set(rows.flatMap((r) => split(r.row).flatMap((p) => wordsOf(`${told(parse(p))} ${r.spelled ?? ''}`))))
  return rows.length > 0 && !rows.some((r) => r.row.some((g) => 'sign' in g && g.sign === 'into')) && wordsOf(text).every((w) => said.has(w))
}
/** Та же мысль одной фразой. found собирает термины, а без него термин объясняет себя сам. null: фраза повторила бы ряды. */
export function phrase(id: BuildingId, level: Level, k: Known, found?: Set<string>) {
  const text = [buildingText(id, level), k.growth && growthText(id, level)].filter(Boolean).join(' '), nodes = rich(text, found, !found)
  return repeats(text, rowsOf(id, level, k.growth)) ? null : h('p', { class: 'card-text' }, nodes)
}

// ── куда ставить ──
const JOINT = { way: toward, near: () => icon('link'), across: () => face(-90, 90), day: () => null, night: () => null, any: () => null } as const
/** Плохое место: тот же ряд, но здание стоит не там. gap: до соседа далеко. */
function wrong({ by, row, bad }: Where): readonly string[] {
  const others = row.filter((x) => x !== 'self')
  if (bad) return bad
  if (by === 'near') return row.includes('empty') ? ['house', 'self', 'house'] : [others[0]!, 'gap', 'self']
  return by !== 'way' ? row : row[0] === 'self' ? [...others, 'self'] : ['self', ...others]
}
/**
 * Место в городе: само здание светится, рядом те, с кем ему стоять. Кто помогает всему городу, от того расходятся круги.
 * versus: два места рядом, плохое с крестом и хорошее с галочкой. Так место показывает карточка нового здания.
 */
export function whereTo(id: BuildingId, versus = false) {
  const w = buildingDef(id).where
  if (!w) return null
  const one = (x: string) => x === 'self' ? h('span', { class: 'self' }, w.by === 'any' && aura(), thumb(id)) : x === 'gap' ? h('i', { class: 'gap' }) : x === 'empty' ? icon('empty') : buildings.some((b) => b.id === x) ? thumb(x) : icon(`kind-${x}`)
  const line = (row: readonly string[], by: Where['by']) => h('span', { class: `where-row by-${by}` }, (by === 'day' || by === 'night') && half(by), row.flatMap((x, i) => [i > 0 && x !== 'gap' && row[i - 1] !== 'gap' && JOINT[by](), one(x)]))
  if (!versus || !w.vs) return h('div', { class: 'where' }, line(w.row, w.by), h('p', null, w.text))
  // Напротив и половина циферблата: плохое место это соседний участок и другая половина.
  const other = w.by === 'day' ? 'night' : w.by === 'night' ? 'day' : w.by === 'across' && !w.bad ? 'near' : w.by
  return h('div', { class: 'where versus' }, h('p', null, w.text), [false, true].map((ok) => h('div', { class: ok ? 'good' : 'bad' }, verdict(ok), line(ok ? w.row : wrong(w), ok ? w.by : other), h('b', null, w.vs![Number(ok)]))))
}

// ── улучшение ──
/** Что меняет следующий уровень, числами: «+3 ▸ +6», «максимум 6 ▸ 12». Чего числами не показать, говорит фраза нового уровня. */
export function upgrade(id: BuildingId, have: Level, k: Known) {
  const next = (have + 1) as Level, was = rowsOf(id, have, k.growth), now = rowsOf(id, next, k.growth)
  const lines = now.flatMap((r, i) => {
    const old = was[i], before = old && split(old.row)
    return [...split(r.row).flatMap((p, j) => (before?.[j] && JSON.stringify(before[j]) !== JSON.stringify(p) ? [rowEl(p, { prices: {}, told: new Set() }, before[j], r.spelled)] : [])),
      ...(r.max && old?.max && r.max.n !== old.max.n ? [h('div', { class: 'deed-row' }, h('span', { class: 'deed-words' }, 'максимум'), h('b', { class: 'was' }, decimal(old.max.n)), toward(), h('b', { class: 'new' }, decimal(r.max.n)), pic(r.max.icon))] : [])]
  })
  return h('div', { class: 'better' }, icon(`level-${next}`), h('div', null, h('b', { class: 'better-name' }, 'Улучшение'), lines.length ? lines : h('p', null, rich(buildingText(id, next)))),
    next === 3 && h('p', { class: 'better-master' }, h('b', null, 'Мастерство. '), rich(masterText(id))))
}

/** Три уровня рядом: в столбике только то, что растёт. У кого числа не растут, тот говорит фразой. */
export function levels(id: BuildingId, k: Known) {
  const all = ([1, 2, 3] as Level[]).map((n) => rowsOf(id, n, k.growth))
  const facts = all.map((rows) => rows.flatMap((r) => [...split(r.row).flatMap((p) => { const g = p.find((x): x is Bit => 'icon' in x && !!x.n); return g ? [{ n: /^\d/.test(g.n!) && !r.row.some((x) => 'sign' in x && x.sign === 'into') ? `+${g.n}` : g.n!, icon: g.icon, max: false }] : [] }), ...(r.max ? [{ n: decimal(r.max.n), icon: r.max.icon, max: true }] : [])]))
  // Строка нужна, если число хотя бы раз поменялось.
  const grows = facts[0]!.map((f, i) => facts.some((x) => x[i]?.n !== f.n))
  const plainly = !grows.some(Boolean) || facts.some((x) => x.length !== facts[0]!.length)
  return h('div', { class: `levels ${plainly ? 'spoken' : ''}` }, ([1, 2, 3] as Level[]).map((n) => h('div', { class: 'level' }, icon(`level-${n}`),
    plainly ? h('p', null, rich(buildingText(id, n))) : facts[n - 1]!.map((f, i) => grows[i] && h('span', null, f.max && h('small', null, 'максимум'), h('b', null, f.n), pic(f.icon))))))
}

// ── в этот ход ──
/** Чем цех занят. Остальные товар «переделывают». */
const WORK: Record<string, string> = { mill: 'смелет', bakery: 'испечёт', confectionery: 'испечёт' }
/** Что здание на циферблате даст за этот ход, сколько товара до него доедет и сколько оно успеет. */
function today(b: Building, f: Forecast, bag: number) {
  if (f.hidden) return h('div', { class: 'today' }, h('p', null, 'Туман скрывает прогноз.'))
  const y = f.byBuilding[b.uid], shop = buildingDef(b.id).kind === 'shop', chip = (n: string, what: string) => h('span', { class: 'gain-chip' }, h('b', null, n), pic(what))
  const gains = y ? [...(y.coins ? [chip('+' + num(y.coins), 'coin')] : []), ...Object.entries(y.made ?? {}).filter(([, n]) => n).map(([g, n]) => chip('+' + num(n), g)), ...(y.chime ? [chip('+' + decimal(y.chime), 'chime')] : []), ...(y.coils ? [chip('+' + y.coils, 'coil')] : []), ...(y.launched ? [chip('+' + y.launched, 'launch')] : [])] : []
  const came = y?.came, took = y?.took ?? 0, over = (came ?? 0) - took, lost = shop ? Math.min(over, Object.values(f.wasted).reduce((s: number, n) => s + n!, 0)) : 0
  const cargo = rowsOf(b.id, b.level, false).find((r) => r.max)?.max?.icon ?? 'good'
  return h('div', { class: `today ${gains.length ? '' : 'idle'}` },
    h('p', null, 'В этот ход ', gains.length ? gains : 'ничего не принесёт.'),
    // Поле и причал кладут товар всегда. Не положили, значит, класть некуда.
    !!y?.runs && !gains.length && buildingDef(b.id).effects.some((e) => e.when === 'activate' && e.do.type === 'put' && !e.if && !e.from) && h('p', { class: 'over' }, `Корзина полна: в неё влезает ${bag}.`),
    came ? h('p', null, 'Придёт ', h('b', null, num(came)), pic(cargo), `, ${shop ? 'продаст' : WORK[b.id] ?? 'переделает'} `, h('b', null, num(took)), '.') : null,
    came === 0 && h('p', { class: 'over' }, `${isGood(cargo) ? goodDef(cargo).name : 'Товар'} сюда не доедет.`),
    over > 0 && h('p', { class: 'over' }, lost > 0 ? `Лишние ${num(lost)} пропадут.` : `Ещё ${num(over)} не успеет.`))
}

// ── карточка целиком ──
const sheet = (id: BuildingId, k: Known, mark: Node | false, ...parts: (Node | null | undefined | false)[]) =>
  h('div', { class: 'tip card' }, h('div', { class: 'card-head' }, h('div', { class: 'tip-title' }, buildingDef(id).name, mark), traits(id, k)), parts)

/** Уровень такого же здания, которое уже стоит в городе и ещё растёт: новое встанет поверх него. */
export function standing(run: RunState, id: BuildingId): Level | null {
  const levels = run.rings.flat().filter((b) => b?.id === id && b.level < 3).map((b) => b!.level)
  return levels.length ? (Math.max(...levels) as Level) : null
}
/** Карточка целиком, как её дарит башня: всё видно без наведения, поэтому два подарка сравнивают глазами. */
export function giftCard(id: BuildingId, v: View) {
  const k = knownTo(v), have = v.run && standing(v.run, id)
  return sheet(id, k, false, deeds(id, 1, k, v.run?.prices), phrase(id, 1, k), whereTo(id), !!have && upgrade(id, have, k))
}

/** Здание на подносе, в награде или в кармане. have: уровень такого же здания, которое уже стоит в городе. */
export function offerTip(id: BuildingId, v: View, o: { have?: Level | null; sector?: number | null; pocket?: boolean; foot?: string; side?: Tip['side'] } = {}): Tip {
  const k = knownTo(v)
  return { side: o.side, card: (found) => sheet(id, k, false, deeds(id, 1, k, v.run?.prices), phrase(id, 1, k, found), whereTo(id), !!o.have && o.have < 3 && upgrade(id, o.have, k),
    o.sector != null && h('p', { class: 'card-note' }, `Встаёт только в ${o.sector + 1}-й сектор: на него смотрит стрелка на крышке.`), !!o.pocket && h('p', { class: 'card-note' }, 'Из кармана здание встанет в любой сектор.'),
    !!o.foot && h('div', { class: 'tip-foot' }, o.foot)) }
}
/** Здание на циферблате: то же дело на его уровне и что оно даст в этот ход. */
export function buildingTip(b: Building, v: View, sign: SignId | null): Tip {
  const k = knownTo(v)
  return { side: 'field', card: () => sheet(b.id, k, icon(`level-${b.level}`), deeds(b.id, b.level, k, v.run?.prices), phrase(b.id, b.level, k),
    k.growth && b.growth > 0 && h('p', { class: 'card-note' }, icon('growth'), `Рост ${num(b.growth)}`), v.forecast && today(b, v.forecast, v.rules!.basketMax),
    b.level === 3 && h('p', { class: 'card-note' }, h('span', null, h('b', null, 'Мастерство. '), rich(masterText(b.id)))), !!b.hidden && h('p', { class: 'card-note' }, 'Здание спрятано до конца раунда.'),
    !!sign && h('p', { class: 'card-note' }, icon(`sign-${sign}`), h('span', null, h('b', null, `${signDef(sign).name}. `), rich(signText(sign))))) }
}
