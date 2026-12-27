// Подарок за пройденный раунд и развилка. Подарок лежит в открытой витрине, следующий раунд прячется за створкой ходиков.
import type { Game, View } from '../app/contract.ts'
import type { BuildingId, Choice, HourPlan, Rarity } from '../core/types.ts'
import { h, num } from './dom.ts'
import { giftCard } from './card.ts'
import { gearText, hourText, signText } from './info.ts'
import { brass, gearDef, gearEl, hourDef, icon, metalName, rewardDef, signDef, thumb } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, tip } from './tip.ts'

/** Сколько можно взять, сказано прямо в названии. */
const TITLE = { gear: 'Подарок: выбери одну шестерню', blueprint: 'Подарок: выбери одно здание', sign: 'Подарок: выбери один знак', master: 'Башня прислала мастера', fork: 'Каким будет следующий раунд?' } as const
const HELD = { blueprint: 'Щёлкни участок, на котором встанет здание', sign: 'Щёлкни сектор, на который ляжет знак', master: 'Щёлкни здание, которому мастер поднимет уровень' } as const

export function createChoice(game: Game, screens: Screens, hud: HTMLElement) {
  let shown: Choice | null = null, el: HTMLElement | null = null
  const ribbon = h('div', { class: 'framed ribbon' }), full = h('p', { class: 'choice-note' }, 'На валу нет места. Посмотри город и сними одну шестерню, потом возьми новую.')
  hud.append(ribbon)

  /** Предмет на бархате: сам предмет, имя и что он делает. */
  const item = (i: number, thing: Node, name: string, sub: Node | null, text: string) => {
    const b = h('button', { class: 'gift', style: { '--i': i }, onclick: () => game.choose(i) }, h('span', { class: 'gift-thing' }, thing), h('b', null, name), sub, h('span', { class: 'gift-text' }, rich(text)))
    tip(b, () => ({ terms: text }))
    return b
  }
  const metal = (r: Rarity) => h('div', { class: 'traits' }, h('span', { class: `metal ${r}` }, metalName[r]))
  /** Здания дарят карточками: что делает, куда ставить и что улучшит, видно у обоих сразу. */
  const blueprint = (id: BuildingId, i: number) => h('button', { class: 'gift gift-card', style: { '--i': i }, onclick: () => game.choose(i) },
    h('span', { class: 'drawing' }, thumb(id), !game.view.profile.seen.buildings.includes(id) && h('span', { class: 'tape' }, 'Новое')), giftCard(id, game.view))
  function gifts(c: Exclude<Choice, { type: 'fork' }>) {
    switch (c.type) {
      case 'gear': return c.options.map((id, i) => item(i, gearEl(id), gearDef(id).name, metal(gearDef(id).rarity), gearText(id)))
      case 'blueprint': return c.options.map(blueprint)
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
        h('span', { class: 'door-rule' }, rule ? plan.rules.flatMap((r) => rich(hourText(r))) : 'Никаких помех, только цель.'),
        h('span', { class: 'door-pay' }, 'Цель ', h('b', null, num(plan.payment)), icon('coin')),
        reward && h('span', { class: 'door-reward' }, icon(`reward-${reward.id}`), h('span', null, h('b', null, `Награда: ${reward.name.toLowerCase()}`), h('span', null, rich(reward.text)))))))
    return leaf
  }
  function build(c: Choice) {
    const look = h('button', { class: 'link', onclick: () => { screen.classList.add('aside'); back.focus() } }, 'Посмотреть город')
    const back = brass('Вернуться к выбору', () => screen.classList.remove('aside'), 'aside-back')
    const screen = c.type === 'fork'
      ? h('div', { class: 'choice fork' }, h('h2', { class: 'logo-plate' }, TITLE.fork), h('div', { class: 'doors' }, door(c.options[0], 0), door(c.options[1], 1)), h('div', { class: 'choice-foot' }, look), back)
      : h('div', { class: 'choice' }, h('h2', { class: 'logo-plate' }, TITLE[c.type]), h('div', { class: c.type === 'blueprint' ? 'gift-cards' : 'showcase', 'data-n': c.type === 'master' ? null : c.options.length }, gifts(c)), c.type === 'gear' && full, h('div', { class: 'choice-foot' }, look, h('button', { class: 'link', 'data-sound': 'close', onclick: () => game.choose(-1) }, 'Отказаться от награды')), back)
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
