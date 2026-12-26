// Подсказки: что делает здание, шестерня, знак, особый час. Числа в текст подставляет describe из содержимого.
import { describe } from '../content/describe.ts'
import { goods } from '../content/goods.ts'
import type { Building, BuildingId, Forecast, GearId, GoodId, HourPlan, Level, SignId } from '../core/types.ts'
import { h, num } from './dom.ts'
import { buildingDef, chimeText, gearDef, guildDef, hourDef, icon, kindName, metalName, rewardDef, signDef } from './kit.ts'
import type { Tip } from './tip.ts'

export const buildingText = (id: BuildingId, level: Level) => describe(buildingDef(id).text, buildingDef(id).effects, level)
export const masterText = (id: BuildingId) => describe(buildingDef(id).master, buildingDef(id).effects, 3)
export const gearText = (id: GearId) => describe(gearDef(id).text, gearDef(id).effects ?? [], 1)
export const signText = (id: SignId) => describe(signDef(id).text, signDef(id).effects, 1)
export const hourText = (id: string) => describe(hourDef(id).text, hourDef(id).effects ?? [], 1)

/** Строка значков под именем: вид, гильдия, металл. На неё ссылаются тексты других зданий. */
export function traits(id: BuildingId) {
  const def = buildingDef(id)
  return h('div', { class: 'traits' },
    h('span', null, icon(`kind-${def.kind}`), kindName[def.kind]),
    def.guild && h('span', null, icon(`guild-${def.guild}`), guildDef(def.guild).name),
    h('span', { class: `metal ${def.rarity}` }, metalName[def.rarity]))
}

type Prices = Partial<Record<GoodId, number>>
/** Товары, которые здание кладёт, меняет или продаёт, с ценой за штуку: видно, ради чего одно превращают в другое. */
function goodsLine(id: BuildingId, change: Prices = {}) {
  const named = new Set<string>()
  const look = (x: unknown) => {
    if (typeof x !== 'object' || !x) return
    for (const [key, v] of Object.entries(x)) {
      if (['good', 'goods', 'into'].includes(key)) for (const g of [v].flat()) named.add(String(g))
      else look(v)
    }
  }
  look(buildingDef(id).effects)
  if (named.has('next')) for (const g of goods) if (named.has(g.id) && g.next) named.add(g.next)
  const list = goods.filter((g) => named.has(g.id)).sort((a, b) => a.price - b.price)
  return list.length > 0 && h('div', { class: 'facts prices' }, list.map((g) => h('span', null, icon(g.id), num(g.price + (change[g.id] ?? 0)))), h('small', null, 'монет за штуку'))
}

/** Здание на подносе, в награде или в кармане. have: уровень такого же здания, которое уже стоит в городе. */
export function offerTip(id: BuildingId, o: { have?: Level | null; sector?: number | null; pocket?: boolean; foot?: string; prices?: Prices } = {}): Tip {
  const next = o.have && o.have < 3 ? ((o.have + 1) as Level) : null
  return {
    title: buildingDef(id).name,
    body: () => h('div', null, traits(id), goodsLine(id, o.prices)),
    text: [
      buildingText(id, 1),
      next && `Такое здание уже стоит. Поставь поверх, и на ${next}-м уровне оно станет сильнее: ${lower(buildingText(id, next))}${next === 3 ? ' ' + masterText(id) : ''}`,
      o.sector != null && `Встаёт только в ${o.sector + 1}-й сектор, потом его можно увезти поворотом кольца.`,
      o.pocket && 'В кармане часы стоят, поэтому здание встанет в любой сектор.',
    ].filter(Boolean).join('\n'),
    foot: o.foot,
  }
}
/** Фраза продолжает другую, поэтому начинается со строчной, даже если первое слово термин: [[запуск|Запускает]]. */
const lower = (s: string) => s.replace(/^(\[\[[^\]|]+\|)?[А-ЯЁ]/, (c) => c.slice(0, -1) + c.slice(-1).toLowerCase())

/** Здание на циферблате: уровень, рост и вклад за оборот. */
export function buildingTip(b: Building, forecast: Forecast | null, sign: SignId | null, prices?: Prices): Tip {
  const part = forecast && !forecast.hidden ? forecast.byBuilding[b.uid] : undefined
  return {
    side: 'field',
    title: buildingDef(b.id).name,
    body: () => h('div', null, traits(b.id), h('div', { class: 'facts' },
      icon(`level-${b.level}`),
      b.growth > 0 && h('span', null, icon('growth'), num(b.growth)),
      part && part.coins > 0 && h('span', null, icon('coin'), '+' + num(part.coins)),
      part && part.chime > 0 && h('span', null, icon('chime'), '+' + chimeText(part.chime).slice(1))), goodsLine(b.id, prices)),
    text: [buildingText(b.id, b.level), b.level === 3 && masterText(b.id), b.hidden && 'Спрятано до конца часа.', sign && `${signDef(sign).name}: ${lower(signText(sign))}`].filter(Boolean).join('\n'),
  }
}
export const signTip = (id: SignId, foot?: string): Tip => ({ title: signDef(id).name, body: () => h('div', { class: 'traits' }, h('span', null, icon(`sign-${id}`), 'Знак сектора')), text: signText(id), foot })
export const gearTip = (id: GearId, foot?: string): Tip => ({ title: gearDef(id).name, body: () => h('div', { class: 'traits' }, h('span', { class: `metal ${gearDef(id).rarity}` }, metalName[gearDef(id).rarity])), text: gearText(id), foot })

export function hourTip(n: number, plan: HourPlan | null, state: 'past' | 'now' | 'next', last: boolean): Tip {
  if (!plan) return { title: `Час ${n}`, text: 'Каким он будет, ты выберешь на развилке.' }
  return {
    title: `Час ${n}${state === 'past' ? ', оплачен' : ''}`,
    body: () => h('div', { class: 'facts' }, h('span', null, icon('coin'), `Плата ${num(plan.payment)}`)),
    text: [
      ...plan.rules.map((r) => `${hourDef(r).name}: ${lower(hourText(r))}`),
      state !== 'past' && plan.reward && `Награда: ${lower(rewardDef(plan.reward).name)}.`,
      last && state !== 'past' && 'Это последний час. Оплати его, и забег выигран.',
    ].filter(Boolean).join('\n'),
  }
}
