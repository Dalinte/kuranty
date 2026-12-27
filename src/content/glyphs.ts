import type { Action, Amount, BuildingDef, ByLevel, Count, Effect, Glyph, Goods, Level, Num, Select } from '../core/types.ts'
import { number } from './describe.ts'

// Строка значков вместо фразы: собирается из тех же данных, что и текст, поэтому разойтись с ним не может.
// Чего значками честно не сказать, того здесь нет: функция вернёт null, и карточка покажет текст.

/** Больше восьми кусочков за один взгляд не прочесть. */
const most = 8

type Row = readonly Glyph[] | null
const pic = (icon: string, n?: string): Glyph => (n === undefined ? { icon } : { icon, n })
const sign = (name: Extract<Glyph, { sign: string }>['sign']): Glyph => ({ sign: name })
const join = (...rows: Row[]): Row => (rows.some((r) => !r) ? null : rows.flatMap((r) => r!))
const at = (v: ByLevel, level: Level) => (typeof v === 'number' ? v : v[level - 1]!)
const plain = (v: Num): v is ByLevel => typeof v === 'number' || Array.isArray(v)

/** good это любой товар. Для сырья и списков одной картинки нет. */
const goods = (g: Goods = 'any'): string | null => (g === 'any' ? 'good' : typeof g === 'string' && g !== 'raw' ? g : null)

/** Какие здания: сосед, следующее, весь город и, если важен, их вид. */
function who(s: Select | undefined, level: Level): Row {
  if (!s || s.id || s.guild || s.idle || s.minLevel || s.maxLevel || s.order || (s.take !== undefined && at(s.take, level) > 1) || Array.isArray(s.kind)) return null
  const kind = s.kind ? [pic(`kind-${s.kind}`)] : []
  switch (s.area) {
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
    case 'goods': { const good = goods(c.goods); return good ? [pic(good, n)] : null }
    case 'coils': return [pic('coil', n)]
    case 'chime': return [pic('chime', n)]
    case 'event': return n ? null : event
    default: return null
  }
}

/** Число или «2 и ещё 2 за каждый соседний дом». Предел прибавки стоит при том, что считают, и пишется словом: «до 10». */
function amount(v: Num, icon: string, level: Level, event: Row, mark = ''): Row {
  const one = (n: ByLevel) => pic(icon, mark + number(at(n, level)))
  if (plain(v)) return [one(v)]
  const { base, per, count, step, max }: Amount = v
  if (!per || !count) return null
  const cap = max === undefined ? undefined : Math.round((at(max, level) - (base ? at(base, level) : 0)) / at(per, level))
  if (cap !== undefined && step) return null
  const n = step ? number(at(step, level)) : cap === undefined ? undefined : `до ${cap}`
  return join(base ? [one(base), sign('plus')] : [], [one(per), sign('each')], counted(count, n, level, event))
}

function action(d: Action, to: Select | undefined, level: Level, event: Row): Row {
  switch (d.type) {
    case 'coins': return amount(d.amount, 'coin', level, event)
    case 'coils': return amount(d.amount, 'coil', level, event)
    case 'chime': return amount(d.amount, 'chime', level, event, '+')
    case 'put': return d.good === 'dearest' || d.good === 'same' ? null : amount(d.amount, d.good, level, event)
    case 'convert': {
      const from = goods(d.goods)
      if (!from || d.into === 'next' || d.into === 'dearest' || !plain(d.amount)) return null
      const n = number(at(d.amount, level))
      return [pic(from, n), sign('into'), pic(d.into, n)]
    }
    case 'sell': {
      const list = Array.isArray(d.goods) ? (d.goods as readonly (string | null)[]) : [goods(d.goods as Goods)]
      if (d.each || d.times || list.includes(null) || (d.amount !== undefined && !plain(d.amount))) return null
      const n = d.amount === undefined ? undefined : number(at(d.amount as ByLevel, level)), what = list.map((g) => pic(g!, n))
      if (d.extra === undefined) return [...what, sign('into'), pic('coin')]
      if (plain(d.extra)) return [...what, sign('into'), pic('coin', `+${number(at(d.extra, level))}`)]
      return join([...what, sign('into'), pic('coin'), sign('plus')], amount(d.extra, 'coin', level, event))
    }
    case 'launch': {
      const times = d.times === undefined ? 1 : plain(d.times) ? at(d.times, level) : 0
      return times ? join([pic('launch', times > 1 ? `×${times}` : undefined)], who(to, level)) : null
    }
    case 'grow': return plain(d.amount) ? join([pic('growth', `+${number(at(d.amount, level))}`)], who(to, level)) : null
    default: return null
  }
}

function effect(e: Effect, def: BuildingDef, level: Level): Row {
  // «Раз за ход» значками не сказать. У витков это не меняет смысла: их и так считают за ход.
  if (e.by || e.goods || e.every || e.if || e.pay || e.once || (e.limit && e.do.type !== 'coils')) return null
  if (e.when === 'activate' && !e.from) return action(e.do, e.to, level, null)
  // Своя продажа: событие это тот товар, который здание продаёт.
  const own = def.effects.find((x) => x.do.type === 'sell')?.do
  if (e.when === 'sell' && !e.from && own?.type === 'sell') { const good = goods(own.goods); return good ? action(e.do, e.to, level, [pic(good)]) : null }
  if (e.when === 'convert' && e.from?.area === 'all' && !e.from.kind) return action(e.do, e.to, level, [pic('good'), sign('into'), pic('good')])
  return null
}

/** Что здание делает, одной строкой картинок. null: значками не выходит, нужен текст. Мастерство сюда не входит. */
export function glyphs(def: BuildingDef, level: Level = 1): readonly Glyph[] | null {
  const rows = def.effects.filter((e) => !e.master).map((e) => effect(e, def, level))
  const out = join(...rows.map((r, i) => (r && i ? [sign('plus'), ...r] : r)))
  return out?.length && out.length <= most ? out : null
}

/** Картинки, которых значкам не хватает среди товаров, видов и прочего: любой товар, запуск и пустой участок. */
export const glyphIcons = ['good', 'launch', 'empty'] as const
