import type { Action, Amount, BuildingDef, ByLevel, Count, Effect, Glyph, Goods, Level, Num, Select } from '../core/types.ts'
import { number } from './describe.ts'
import { goods as goodDefs } from './goods.ts'

// Строка значков вместо фразы: собирается из тех же данных, что и текст, поэтому разойтись с ним не может.
// Говорит только главное: условия, пределы и «раз за ход» остаются подсказке. Чего одним взглядом не сказать, того в строке нет.

/** Больше восьми кусочков за один взгляд не прочесть. */
const most = 8

type Row = readonly Glyph[] | null
const pic = (icon: string, n?: string): Glyph => (n === undefined ? { icon } : { icon, n })
const sign = (name: Extract<Glyph, { sign: string }>['sign']): Glyph => ({ sign: name })
const join = (...rows: Row[]): Row => (rows.some((r) => !r) ? null : rows.flatMap((r) => r!))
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
 * Число или «2 и ещё 2 за каждый соседний дом». Предел прибавки стоит при том, что считают, и пишется словом: «до 10».
 * За что платят, картинкой не показать: остаётся начальное число, а без него один значок того, что здание даёт.
 */
function amount(v: Num, icon: string, level: Level, event: Row, mark = ''): Row {
  const one = (n: ByLevel) => pic(icon, mark + number(at(n, level)))
  if (plain(v)) return [one(v)]
  const { base, per, count, step, max }: Amount = v
  if (!per || !count) return null
  // Каждое следующее срабатывание дороже на per: первое даёт одно per, запуск прибавляет ещё одно.
  if (count.of === 'runs') return [one(per), sign('plus'), one(per), sign('each'), pic('launch')]
  const cap = max === undefined ? undefined : Math.round((at(max, level) - (base ? at(base, level) : 0)) / at(per, level))
  const n = step ? number(at(step, level)) : cap === undefined ? undefined : `до ${cap}`
  const each = cap !== undefined && step ? null : counted(count, n, level, event)
  if (!each) return [base ? one(base) : pic(icon)]
  return join(base ? [one(base), sign('plus')] : [], [one(per), sign('each')], each)
}

function action(d: Action, to: Select | undefined, level: Level, event: Row): Row {
  switch (d.type) {
    case 'coins': return amount(d.amount, 'coin', level, event)
    case 'coils': return amount(d.amount, 'coil', level, event)
    case 'chime': return amount(d.amount, 'chime', level, event, '+')
    case 'chimeTimes': return [pic('chime', `×${number(at(d.amount, level))}`)]
    case 'put': return d.good === 'dearest' || d.good === 'same' ? null : amount(d.amount, d.good, level, event)
    case 'convert': {
      if (d.into === 'dearest' || !plain(d.amount)) return null
      const n = number(at(d.amount, level)), from = goods(d.goods)
      // На ступень выше: вся лесенка товара по порядку.
      if (d.into === 'next') return [pic(from[0]!, n), ...from.slice(1), goodDefs.find((g) => g.id === from.at(-1))!.next!].flatMap((g, i) => (i ? [sign('into'), pic(g as string)] : [g as Glyph]))
      return [...from.map((g) => pic(g, from.length > 1 ? undefined : n)), sign('into'), pic(d.into, n)]
    }
    case 'sell': {
      if (d.times || (d.amount !== undefined && !plain(d.amount))) return null
      const n = d.amount === undefined || d.each ? undefined : number(at(d.amount as ByLevel, level)), what = goods(d.goods).map((g) => pic(g, n))
      if (d.extra === undefined) return [...what, sign('into'), pic('coin')]
      if (plain(d.extra)) return [...what, sign('into'), pic('coin', `+${number(at(d.extra, level))}`)]
      return join([...what, sign('into'), pic('coin'), sign('plus')], amount(d.extra, 'coin', level, event))
    }
    case 'launch': {
      const times = d.times === undefined ? 1 : plain(d.times) ? at(d.times, level) : 0
      // «×2» дважды одно и то же, «2» по разу два следующих.
      const many = to?.take === undefined ? 1 : at(to.take, level)
      return times ? join([pic('launch', times > 1 ? `×${times}` : many > 1 ? String(many) : undefined)], who(to, level)) : null
    }
    case 'grow': return plain(d.amount) ? join([pic('growth', `+${number(at(d.amount, level))}`)], who(to, level)) : null
    // Стрелка ждёт, и сектор срабатывает снова.
    case 'hand': return d.move === 'stay' ? [pic('wait'), pic('launch')] : null
    default: return null
  }
}

/** Съедает товар и даёт что-то за каждую порцию: «2 хлеба ▸ звон +0,5». */
function eaten(e: Effect, level: Level): Row {
  const { pay, do: d } = e, value = 'amount' in d ? d.amount : undefined
  if (!pay || value === undefined) return null
  const paid = plain(value) ? null : value.count?.of === 'paid' ? value : null, portion = paid ? pay.by ?? (paid.step ? at(paid.step, level) : 1) : at(pay.amount, level)
  const gain = action({ ...d, amount: paid ? paid.per! : value } as Action, e.to, level, null)
  return join(goods(pay.goods).map((g) => pic(g, String(portion))), [sign('into')], gain)
}

/** Один эффект. first: главный, ради него здание и стоит, поэтому в подсказку уходит только его условие, а не он сам. */
function effect(e: Effect, def: BuildingDef, level: Level, first: boolean): Row {
  if (e.by || e.goods || e.every || e.once) return null
  if (!first && (e.if?.some((t) => !('time' in t)) || (e.limit && e.do.type !== 'coils'))) return null
  if (e.pay) return eaten(e, level)
  // Своя продажа и свой прыжок: событие это проданный товар или пустой участок, над которым перелетела стрелка.
  const own = def.effects.map((x) => x.do).find((d) => d.type === e.when)
  if (['activate', 'start', 'noon', 'sell', 'hand'].includes(e.when) && (!e.from || e.from.area === 'self'))
    return action(e.do, e.to, level, own?.type === 'sell' ? goods(own.goods).map((g) => pic(g)) : own?.type === 'hand' && own.move === 'leap' ? [pic('empty')] : null)
  // Чужие события: «1 монета за товар, цех», «1 монета за колокол».
  if (e.when === 'convert' && e.from?.area === 'all') return action(e.do, e.to, level, [pic('good'), pic('kind-workshop')])
  if (e.when === 'activate' && 'amount' in e.do && e.do.amount !== undefined && plain(e.do.amount)) {
    const any = who(e.from, level)
    // «За колокол» понятно и без циферблата «весь город».
    return join(action(e.do, e.to, level, null), [sign('each')], any && e.from?.area === 'all' && any.length > 1 ? any.slice(1) : any)
  }
  // Манёвры и прочее, чего не нарисовать: видно хотя бы, что здание даёт.
  return first && (e.do.type === 'coins' || e.do.type === 'chime') ? [pic(e.do.type === 'coins' ? 'coin' : 'chime')] : null
}

const nightly = (e: Effect | undefined) => !!e?.if?.some((t) => 'time' in t && t.time === 'night')

/**
 * Что здание делает, одной строкой картинок: от главного к мелкому, сколько помещается. Мастерство сюда не входит.
 * null: и главного значками не сказать, нужен текст.
 */
export function glyphs(def: BuildingDef, level: Level = 1): readonly Glyph[] | null {
  // Прыжок стрелки не нарисовать, но за ним всегда стоит звон, который он приносит.
  const own = def.effects.filter((e) => !e.master && !(e.do.type === 'hand' && e.do.move !== 'stay')), out: Glyph[] = nightly(own[0]) ? [pic('moon-new')] : [], start = out.length
  own.forEach((e, i) => {
    const row = i && out.length === start ? null : effect(e, def, level, i === 0), next = row && [...(out.length > start ? [sign('plus')] : []), ...row]
    if (next && out.length + next.length <= most) out.push(...next)
  })
  return out.length > start ? out : null
}
