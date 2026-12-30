// Слова о здании, шестерне, знаке и особом раунде. Числа в текст подставляет describe из содержимого. Карточку здания собирает card.ts.
import { bonuses } from '../content/bonuses.ts'
import { describe } from '../content/describe.ts'
import type { BonusId, BuildingId, GearId, Level, SignId } from '../core/types.ts'
import { h } from './dom.ts'
import { buildingDef, gearDef, hourDef, icon, metalName, signDef } from './kit.ts'
import type { Tip } from './tip.ts'

export const buildingText = (id: BuildingId, level: Level) => describe(buildingDef(id).text, buildingDef(id).effects, level)
/** Что прибавляет рост. Пустая строка: здание не растёт. */
export const growthText = (id: BuildingId, level: Level) => describe(buildingDef(id).growth ?? '', buildingDef(id).effects, level)
export const masterText = (id: BuildingId) => describe(buildingDef(id).master, buildingDef(id).effects, 3)
export const gearText = (id: GearId) => describe(gearDef(id).text, gearDef(id).effects ?? [], 1)
export const signText = (id: SignId) => describe(signDef(id).text, signDef(id).effects, 1)
export const hourText = (id: string) => describe(hourDef(id).text, hourDef(id).effects ?? [], 1)

export const signTip = (id: SignId, foot?: string): Tip => ({ title: signDef(id).name, body: () => h('div', { class: 'traits' }, h('span', null, icon(`sign-${id}`), 'Знак сектора')), text: signText(id), foot })
export const bonusText = (id: BonusId) => { const b = bonuses.find((x) => x.id === id)!; return b.level ? b.text : `${b.text} Держится до конца раунда.` }
/** gate: мышь на самой арке, а не на секторе, который держит бонус. */
export const bonusTip = (id: BonusId, gate = false): Tip => { const b = bonuses.find((x) => x.id === id)!; return { title: b.name, body: () => h('div', { class: 'traits' }, h('span', null, icon(b.icon), `Бонус арки ${b.badge}`)), text: bonusText(id) + (gate ? ' Каждый ход арка встаёт в новом месте, где зданий меньше всего.' : '') } }
export const gearTip = (id: GearId, foot?: string): Tip => ({ title: gearDef(id).name, body: () => h('div', { class: 'traits' }, h('span', { class: `metal ${gearDef(id).rarity}` }, metalName[gearDef(id).rarity])), text: gearText(id), foot })
