import type { Action, Amount, BuildingDef, ByLevel, Count, Effect, Glyph, GlyphRow, Goods, Level, Num, Select } from '../core/types.ts'
import { number } from './describe.ts'
import { goods as goodDefs } from './goods.ts'

// Что здание делает, картинками: собирается из тех же данных, что и текст, поэтому разойтись с ним не может.
// Каждое дело это своя строка, предел стоит отдельно от неё: «6 зёрен ▸ 6 муки» читали как рецепт, а это потолок.
// Условия и «раз за ход» остаются тексту. Чего одним взглядом не сказать, того в строках нет.

/** Больше восьми кусочков за один взгляд не прочесть. */
const most = 8

type Row = readonly Glyph[] | null
type Deed = GlyphRow | null
const pic = (icon: string, n?: string): Glyph => (n === undefined ? { icon } : { icon, n })
const sign = (name: Extract<Glyph, { sign: string }>['sign']): Glyph => ({ sign: name })
const join = (...rows: Row[]): Row => (rows.some((r) => !r) ? null : rows.flatMap((r) => r!))
const deed = (row: Row, max?: GlyphRow['max']): Deed => row && (max ? { row, max } : { row })
const at = (v: ByLevel, level: Level) => (typeof v === 'number' ? v : v[level - 1]!)
const plain = (v: Num): v is ByLevel => typeof v === 'number' || Array.isArray(v)

/** good это любой товар. Сырьё и короткий список показываем по картинке на каждый, длинный это тоже «любой». */
function goods(g: Goods = 'any'): string[] {
  const list = g === 'any' ? [] : g === 'raw' ? goodDefs.filter((x) => x.raw).map((x) => x.id) : typeof g === 'string' ? [g] : g
  return list.length && list.length < 5 ? [...list] : ['good']
}

/** Какие здания: сосед, следующее, весь город и, если важен, их вид. */
function who(s: Select | undefined, level: Level): Row {
  if (!s || s.id || s.guild || s.idle || s.minLevel || s.maxLevel || Array.isArray(s.kind)) return null
  // Корона: сосед самого высокого уровня.
  const kind = [...(s.kind ? [pic(`kind-${s.kind}`)] : []), ...(s.order === 'level' ? [pic('crown')] : [])]
  switch (s.area) {
    case 'left': return [sign('prev'), ...kind]
    case 'right': return [sign('next'), ...kind]
    case 'near': case 'next': case 'prev': case 'opposite': case 'all': return [sign(s.area), ...kind]
    default: return null
  }
}

/** За что платят: n стоит при картинке того, что считают. event: товар из события. */
function counted(c: Count, n: string | undefined, level: Level, event: Row): Row {
  switch (c.of) {
    case 'buildings': return n ? null : who(c.in, level)
    case 'empty': return c.in === 'sector' ? null : [sign(c.in), pic('empty', n)]
    case 'growth': return c.in.area === 'self' ? [pic('growth', n)] : join([pic('growth', n)], who(c.in, level))
    case 'goods': return goods(c.goods).map((g) => pic(g, n))
    case 'coils': return [pic('coil', n)]
    case 'chime': return [pic('chime', n)]
    case 'event': return n ? null : event
    default: return null
  }
}

/**
 * Число или «2 и ещё 2 за каждый соседний дом». За что платят, картинкой не показать: остаётся начальное число, а без него один значок того, что здание даёт.
 */
function amount(v: Num, icon: string, level: Level, event: Row, mark = ''): Deed {
  const one = (n: ByLevel) => pic(icon, mark + number(at(n, level)))
  if (plain(v)) return deed([one(v)])
  const { base, per, count, step, max }: Amount = v
  if (!per || !count) return null
  // Каждое следующее срабатывание дороже на per: первое даёт одно per, запуск прибавляет ещё одно.
  if (count.of === 'runs') return deed([one(per), sign('plus'), one(per), sign('each'), pic('launch')])
  const each = counted(count, step ? number(at(step, level)) : undefined, level, event), top = max === undefined ? undefined : { n: at(max, level), icon }
  if (!each) return deed([base ? one(base) : pic(icon)], top)
  return deed(join(base ? [one(base), sign('plus')] : [], [one(per), sign('each')], each), top)
}

function action(d: Action, to: Select | undefined, level: Level, event: Row): Deed {
  switch (d.type) {
    case 'coins': return amount(d.amount, 'coin', level, event)
    case 'coils': return amount(d.amount, 'coil', level, event)
    case 'chime': return amount(d.amount, 'chime', level, event, '+')
    case 'chimeTimes': return deed([pic('chime', `×${number(at(d.amount, level))}`)])
    case 'put': return d.good === 'dearest' || d.good === 'same' ? null : amount(d.amount, d.good, level, event)
    case 'convert': {
      if (d.into === 'dearest' || !plain(d.amount)) return null
      const from = goods(d.goods), max = { n: at(d.amount, level), icon: from.length > 1 ? 'good' : from[0]! }
      // На ступень выше: вся лесенка товара по порядку.
      const way = d.into === 'next' ? [...from, goodDefs.find((g) => g.id === from.at(-1))!.next!].flatMap((g, i) => (i ? [sign('into'), pic(g)] : [pic(g)])) : [...from.map((g) => pic(g)), sign('into'), pic(d.into)]
      return deed(way, max)
    }
    case 'sell': {
      if (d.times || (d.amount !== undefined && !plain(d.amount))) return null
      const max = d.amount === undefined || d.each ? undefined : { n: at(d.amount as ByLevel, level), icon: 'good' }, what = [...goods(d.goods).map((g) => pic(g)), sign('into')]
      if (d.extra === undefined) return deed([...what, pic('coin')], max)
      if (plain(d.extra)) return deed([...what, pic('coin', `+${number(at(d.extra, level))}`)], max)
      return deed(join([...what, pic('coin'), sign('plus')], amount(d.extra, 'coin', level, event)?.row ?? null), max)
    }
    case 'launch': {
      const times = d.times === undefined ? 1 : plain(d.times) ? at(d.times, level) : 0
      // «×2» дважды одно и то же, «2» по разу два следующих.
      const many = to?.take === undefined ? 1 : at(to.take, level)
      return times ? deed(join([pic('launch', times > 1 ? `×${times}` : many > 1 ? String(many) : undefined)], who(to, level))) : null
    }
    case 'grow': return plain(d.amount) ? deed(join([pic('growth', `+${number(at(d.amount, level))}`)], who(to, level))) : null
    // Стрелка ждёт, и сектор срабатывает снова.
    case 'hand': return d.move === 'stay' ? deed([pic('wait'), pic('launch')]) : null
    default: return null
  }
}

/** Съедает товар и даёт что-то за каждую порцию: «хлеб ▸ звон +0,5», максимум два хлеба. */
function eaten(e: Effect, level: Level): Deed {
  const { pay, do: d } = e, value = 'amount' in d ? d.amount : undefined
  if (!pay || value === undefined) return null
  const paid = plain(value) ? null : value.count?.of === 'paid' ? value : null, all = at(pay.amount, level), portion = paid ? pay.by ?? (paid.step ? at(paid.step, level) : 1) : all
  const gain = action({ ...d, amount: paid ? paid.per! : value } as Action, e.to, level, null), food = goods(pay.goods)
  return gain && deed([...food.map((g) => pic(g, portion > 1 ? String(portion) : undefined)), sign('into'), ...gain.row], all > portion ? { n: all, icon: food.length > 1 ? 'good' : food[0]! } : undefined)
}

/** Один эффект. first: главный, ради него здание и стоит, поэтому в подсказку уходит только его условие, а не он сам. */
function effect(e: Effect, def: BuildingDef, level: Level, first: boolean): readonly GlyphRow[] {
  const row = (d: Deed) => (d ? [d] : [])
  if (e.by || e.goods || e.every || e.once) return []
  if (!first && (e.if?.some((t) => !('time' in t)) || (e.limit && e.do.type !== 'coils'))) return []
  if (e.pay) return row(eaten(e, level))
  // Своя продажа и свой прыжок: событие это проданный товар или пустой участок, над которым перелетела стрелка.
  const own = def.effects.map((x) => x.do).find((d) => d.type === e.when)
  if (['activate', 'start', 'noon', 'sell', 'hand'].includes(e.when) && (!e.from || e.from.area === 'self')) {
    const v = 'amount' in e.do ? e.do.amount : undefined
    // Рост прибавляет понемногу и не сразу: главное число отдельно, прибавка от роста отдельно.
    if (v !== undefined && !plain(v) && v.base && v.count?.of === 'growth') return [...row(action({ ...e.do, amount: v.base } as Action, e.to, level, null)), ...row(action({ ...e.do, amount: { ...v, base: undefined } } as Action, e.to, level, null)).map((r) => ({ ...r, growth: true as const }))]
    return row(action(e.do, e.to, level, own?.type === 'sell' ? goods(own.goods).map((g) => pic(g)) : own?.type === 'hand' && own.move === 'leap' ? [pic('empty')] : null))
  }
  // Чужие события: «1 монета за товар, цех», «1 монета за колокол».
  if (e.when === 'convert' && e.from?.area === 'all') return row(action(e.do, e.to, level, [pic('good'), pic('kind-workshop')]))
  if (e.when === 'activate' && 'amount' in e.do && e.do.amount !== undefined && plain(e.do.amount)) {
    const any = who(e.from, level)
    // «За колокол» понятно и без циферблата «весь город».
    return row(deed(join(action(e.do, e.to, level, null)?.row ?? null, [sign('each')], any && e.from?.area === 'all' && any.length > 1 ? any.slice(1) : any)))
  }
  // Манёвры и прочее, чего не нарисовать: видно хотя бы, что здание даёт.
  return first && (e.do.type === 'coins' || e.do.type === 'chime') ? [{ row: [pic(e.do.type === 'coins' ? 'coin' : 'chime')] }] : []
}

const nightly = (e: Effect | undefined) => !!e?.if?.some((t) => 'time' in t && t.time === 'night')

/**
 * Дела здания от главного к мелкому, сколько помещается. Мастерство сюда не входит.
 * null: и главного картинками не сказать, нужен текст.
 */
export function glyphs(def: BuildingDef, level: Level = 1): readonly GlyphRow[] | null {
  // Прыжок стрелки не нарисовать, но за ним всегда стоит звон, который он приносит.
  const own = def.effects.filter((e) => !e.master && !(e.do.type === 'hand' && e.do.move !== 'stay')), out: GlyphRow[] = []
  let size = 0
  own.forEach((e, i) => {
    if (i && !out.length) return
    for (const r of effect(e, def, level, i === 0)) if (size + r.row.length + (out.length ? 1 : 0) <= most) { size += r.row.length + (out.length ? 1 : 0); out.push(r) }
  })
  if (out[0] && nightly(own[0])) out[0] = { ...out[0], row: [pic('moon-new'), ...out[0].row] }
  return out.length ? out : null
}
