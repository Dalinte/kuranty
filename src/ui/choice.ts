// Подарок за пройденный раунд и развилка. Подарок лежит в открытой витрине, следующий раунд прячется за створкой ходиков.
import type { Game, View } from '../app/contract.ts'
import type { Choice, HourPlan, Rarity } from '../core/types.ts'
import { h, num } from './dom.ts'
import { glyphRow } from './glyph.ts'
import { offerTip } from './card.ts'
import { buildingText, gearText, hourText, signText } from './info.ts'
import { brass, buildingDef, gearDef, gearEl, hourDef, icon, metalName, rewardDef, signDef, thumb } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, tip, type Tip } from './tip.ts'

const TITLE = { gear: 'Башня дарит шестерню', blueprint: 'Башня дарит здание', sign: 'Башня дарит знак', master: 'Башня прислала мастера', fork: 'Каким будет следующий раунд?' } as const
const HELD = { blueprint: 'Щёлкни участок, на котором встанет здание', sign: 'Щёлкни сектор, на который ляжет знак', master: 'Щёлкни здание, которому мастер поднимет уровень' } as const

export function createChoice(game: Game, screens: Screens, hud: HTMLElement) {
  let shown: Choice | null = null, el: HTMLElement | null = null
  const ribbon = h('div', { class: 'framed ribbon' }), full = h('p', { class: 'choice-note' }, 'На валу нет места. Посмотри город и сними одну шестерню, потом возьми новую.')
  hud.append(ribbon)

  /** Предмет на бархате: сам предмет, имя и что он делает. row: значки вместо текста, тогда текст ждёт в подсказке full. */
  const item = (i: number, thing: Node, name: Node | string, sub: Node | null, text: string, row?: Node | null, full?: Tip) => {
    const b = h('button', { class: 'gift', style: { '--i': i }, onclick: () => game.choose(i) }, h('span', { class: 'gift-thing' }, thing), h('b', null, name), sub, h('span', { class: 'gift-text' }, row ?? rich(text)))
    tip(b, () => (row && full ? full : { terms: text }))
    return b
  }
  const metal = (r: Rarity) => h('div', { class: 'traits' }, h('span', { class: `metal ${r}` }, metalName[r]))
  function gifts(c: Exclude<Choice, { type: 'fork' }>) {
    switch (c.type) {
      case 'gear': return c.options.map((id, i) => item(i, gearEl(id), gearDef(id).name, metal(gearDef(id).rarity), gearText(id)))
      case 'blueprint': return c.options.map((id, i) => item(i, h('span', { class: 'drawing' }, thumb(id), !game.view.profile.seen.buildings.includes(id) && h('span', { class: 'tape' }, 'Новое')), h('span', { class: 'gift-name' }, icon(`kind-${buildingDef(id).kind}`), buildingDef(id).name), null, buildingText(id, 1), glyphRow(id), offerTip(id, game.view)))
      case 'sign': return c.options.map((id, i) => item(i, icon(`sign-${id}`), signDef(id).name, null, signText(id)))
      case 'master': return [h('div', { class: 'gift master' }, h('span', { class: 'gift-thing' }, icon('reward-master')), h('span', { class: 'gift-text' }, 'Мастер поднимет уровень любого здания в городе. Выбери его на циферблате.'), brass('Выбрать здание', () => game.choose(0)))]
    }
  }
  function door(plan: HourPlan, i: number) {
    const rule = plan.rules[0], reward = plan.reward && rewardDef(plan.reward)
    const leaf = h('button', { class: 'door', onclick: () => {
      if (leaf.classList.contains('open')) return
      leaf.classList.add('open')
      window.setTimeout(() => game.choose(i), 380)
    } },
    h('span', { class: 'door-glow' }), h('span', { class: 'door-leaf' },
      h('span', { class: 'door-niche' }, icon(rule ? `hour-${rule}` : 'moon-full')),
      h('span', { class: 'door-panel' },
        h('b', null, rule ? plan.rules.map((r) => hourDef(r).name).join(' и ') : 'Обычный раунд'),
        h('span', { class: 'door-rule' }, rule ? plan.rules.flatMap((r) => rich(hourText(r))) : 'Никаких помех, только плата.'),
        h('span', { class: 'door-pay' }, icon('coin'), 'Плата ', h('b', null, num(plan.payment))),
        reward && h('span', { class: 'door-reward' }, icon(`reward-${reward.id}`), h('span', null, h('b', null, `Награда: ${reward.name.toLowerCase()}`), h('span', null, rich(reward.text)))))))
    return leaf
  }
  function build(c: Choice) {
    const look = h('button', { class: 'link', onclick: () => { screen.classList.add('aside'); back.focus() } }, 'Посмотреть город')
    const back = brass('Вернуться к выбору', () => screen.classList.remove('aside'), 'aside-back')
    const screen = c.type === 'fork'
      ? h('div', { class: 'choice fork' }, h('h2', { class: 'logo-plate' }, TITLE.fork), h('div', { class: 'doors' }, door(c.options[0], 0), door(c.options[1], 1)), h('div', { class: 'choice-foot' }, look), back)
      : h('div', { class: 'choice' }, h('h2', { class: 'logo-plate' }, TITLE[c.type]), h('div', { class: 'showcase', 'data-n': c.type === 'master' ? null : c.options.length }, gifts(c)), c.type === 'gear' && full, h('div', { class: 'choice-foot' }, look, h('button', { class: 'link', 'data-sound': 'close', onclick: () => game.choose(-1) }, 'Отказаться от награды')), back)
    return screen
  }
  return {
    doors: () => el?.querySelector('.doors') ?? null,
    showing: (top: HTMLElement | null) => !!el && el === top && !el.classList.contains('held'),
    /** Взять предмет по номеру: так же, как щелчком. */
    take: (i: number) => el?.querySelectorAll<HTMLElement>('button.gift, .door, .master .brass')[i]?.click(),
    sync(v: View) {
      const c = v.playing ? null : v.choice, held = v.tool?.type
      const inHand = held === 'blueprint' || held === 'sign' || held === 'master'
      ribbon.classList.toggle('on', inHand)
      if (inHand) ribbon.replaceChildren(h('span', null, HELD[held]), h('button', { class: 'link', onclick: () => game.drop() }, v.choice ? 'Выбрать другое' : 'Отпустить мастера'))
      if (c !== shown) {
        if (el) screens.close(el)
        shown = c
        el = c ? screens.show(build(c), { closable: false }) : null
      }
      el?.classList.toggle('held', inHand)
      full.hidden = !v.run || !v.rules || v.run.shaft.length < v.rules.gearSlots
    },
  }
}
