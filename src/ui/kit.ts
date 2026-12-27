// Общие детали стола часовщика: картинки, цена в витках, барабаны с цифрами, шестерня с предметом внутри.
import * as content from '../content/index.ts'
import type { Basket, Rarity } from '../core/types.ts'
import { cog } from './cog.ts'
import { h, num, plural } from './dom.ts'

function table<T extends { id: string }>(list: readonly T[]) {
  const map = new Map<string, T>(list.map((x) => [x.id, x]))
  return (id: string): T => { const x = map.get(id); if (!x) throw new Error(`Нет «${id}» в содержимом`); return x }
}
export const buildingDef = table(content.buildings), gearDef = table(content.gears), signDef = table(content.signs), hourDef = table(content.hourRules)
export const guildDef = table(content.guilds), rewardDef = table(content.rewards), towerDef = table(content.towers), handDef = table(content.hands), goodDef = table(content.goods)

export const kindName = { garden: 'Сад', workshop: 'Цех', shop: 'Лавка', bell: 'Колокол', device: 'Механизм', house: 'Дом' } as const
export const metalName: Record<Rarity, string> = { copper: 'Медь', silver: 'Серебро', gold: 'Золото' }

export const picture = (path: string) => `${import.meta.env.BASE_URL}ui/${path}.webp`
export const icon = (name: string, cls = '') => h('img', { class: `ic ${cls}`, src: picture(`icons/${name}`), alt: '', draggable: 'false' })
/** Снимок модели. Пока его нет, вместо здания лежит значок вида, вместо башни и стрелки пустой медальон. */
export function thumb(id: string, cls = '') {
  const el = h('img', { class: `thumb ${cls}`, src: picture(`thumbs/${id}`), alt: '', draggable: 'false' })
  el.addEventListener('error', () => { const def = content.buildings.find((b) => b.id === id); el.src = picture(`icons/${def ? 'kind-' + def.kind : 'medallion'}`); el.classList.add('stub') }, { once: true })
  return el
}

export const chimeText = (n: number) => '×' + n.toLocaleString('ru-RU', { maximumFractionDigits: n < 100 ? 2 : 0 })
export const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n))
export const coilsText = (n: number) => `${n} ${plural(n, 'виток', 'витка', 'витков')}`
export const turnsText = (n: number) => `${n} ${plural(n, 'оборот', 'оборота', 'оборотов')}`

/** Качает картинки в фоне по три, чтобы экран открылся сразу целиком. */
function ahead(files: string[]) {
  const next = () => { const f = files.shift(); if (!f) return; const im = new Image(); im.onload = im.onerror = next; im.src = picture(f) }
  next(); next(); next()
}
export function preload() {
  window.setTimeout(() => ahead(['card-watch', 'card-watch-copper', 'card-watch-silver', 'stand', 'door', 'logo', 'panel', 'button', 'tip', 'heart', 'book', 'win', 'lose',
    ...content.buildings.map((b) => `thumbs/${b.id}`), ...content.gears.map((g) => `icons/gear-${g.id}`), ...content.signs.map((s) => `icons/sign-${s.id}`), ...content.hourRules.map((r) => `icons/hour-${r.id}`), ...content.rewards.map((r) => `icons/reward-${r.id}`), ...content.goods.map((g) => `icons/${g.id}`)]), 1500)
}
let benchAsked = false
/** Верстак зовут, когда позади хотя бы один забег: новичку до сбора часов далеко. */
export function preloadBench() {
  if (benchAsked) return
  benchAsked = true
  const { towers, hands, guilds } = content
  // Сначала пусть загрузится сам стол.
  window.setTimeout(() => ahead(['bench', ...['case', 'paper', 'wax', 'ruby', 'garnet', 'hook', 'lid', 'tack', ...towers.flatMap((t) => [`clock-${t.id}`, `dial-${t.id}`]), ...hands.flatMap((x) => [`arm-${x.id}`, `arrow-${x.id}`]), ...guilds.map((g) => `home-${g.starter}`), 'home-market'].map((x) => `bench/${x}`)]), 700)
}

/** Цена на ценнике: число и виток. Бесплатное так и подписано. */
export const cost = (n: number) => h('span', { class: 'cost' }, n > 0 ? [String(n), icon('coil')] : 'даром')

/** Товар значками с числами: «3 зерна, 2 муки» без единого слова. */
export const goodsRow = (goods: Basket) => h('span', { class: 'goods' }, Object.entries(goods).filter(([, n]) => n).map(([id, n]) => h('span', null, icon(id), String(n))))

/** Счётчик с барабанами: каждая цифра это лента, которая прокручивается в окошке. */
export function drums(min: number) {
  const el = h('span', { class: 'drums' })
  let now = 0
  return {
    el,
    get value() { return now },
    set(n: number) {
      now = Math.max(0, Math.round(n))
      // Семь барабанов вылезли бы на колокольчик: с миллиона пишем словом.
      const big = now >= 1e6
      if (el.classList.contains('big') !== big) { el.replaceChildren(); el.classList.toggle('big', big) }
      if (big) { el.textContent = num(now); return }
      const own = String(now).length, text = String(now).padStart(min, '0')
      while (el.children.length < text.length) el.prepend(h('span', { class: 'drum' }, h('i', null, '0123456789'.split('').map((d) => h('span', null, d)))))
      while (el.children.length > text.length) el.firstElementChild!.remove()
      for (const [i, d] of [...text].entries()) {
        const drum = el.children[i] as HTMLElement
        drum.style.setProperty('--d', d)
        drum.classList.toggle('lead', i < text.length - own)
      }
    },
  }
}

/** Шестерня забега: зубчатый обод из своего металла, в середине предмет. Обод крутится, предмет стоит ровно. */
export const TEETH = 14
export function gearEl(id: string, cls = '') {
  const def = gearDef(id)
  const rim = h('span', { class: 'rim' })
  rim.append(cog({ teeth: TEETH, metal: def.rarity }))
  return h('span', { class: `gear ${def.rarity} ${cls}` }, rim, h('span', { class: 'hub' }, icon(`gear-${id}`)))
}

/** Латунная кнопка. sound: каким звуком игра ответит на щелчок. */
export const brass = (text: string, onclick: () => void, cls = '', sound = 'page') => h('button', { class: `brass ${cls}`, 'data-sound': sound, onclick }, h('span', null, text))

/** Перезапускает CSS-анимацию по имени класса. */
export function kick(el: Element, cls: string) {
  if (!el.classList.contains(cls)) { el.classList.add(cls); return }
  // Класс возвращается через кадр: анимация начнётся заново, а браузеру не надо посреди показа пересчитывать всю страницу.
  el.classList.remove(cls)
  requestAnimationFrame(() => el.classList.add(cls))
}
