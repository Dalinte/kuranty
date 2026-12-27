import { h } from './dom.ts'

// Подсказка по наведению. Термины в тексте пишутся как [[звон]] и сразу раскрываются карточками рядом:
// игроку не надо ловить мышью вложенные подсказки.
export interface Tip {
  title?: string
  text?: string
  /** Готовая разметка между заголовком и текстом: числа, теги, картинка. */
  body?: () => Node
  /** Мелкая строка внизу: клавиша или цена. */
  foot?: string
  /** Текст уже виден на самом предмете: показать только карточки его терминов. */
  terms?: string
  /** Готовая карточка вместо заголовка и текста. found собирает термины, о которых она говорит. */
  card?: (found: Set<string>) => HTMLElement
  /** С какой стороны от предмета встать, если место позволяет. field: на сукне слева от циферблата: город остаётся на виду. */
  side?: 'above' | 'below' | 'field'
}
export type Place = { x: number; y: number; w?: number; h?: number }

const terms = new Map<string, { title: string; text: string }>()
/** Словарь терминов: ключ это слово в скобках [[...]]. Форма слова задаётся так: [[звон|звона]]. */
export function defineTerms(list: Record<string, { title: string; text: string }>) { for (const [k, v] of Object.entries(list)) terms.set(k, v) }

/** Текст без скобок терминов. */
export const plain = (text: string) => text.replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_, a: string, b: string) => b || a)
/** Текст с терминами в узлы. found собирает встреченные термины. live: термин сам отвечает на наведение. */
export function rich(text: string, found?: Set<string>, live = false): Node[] {
  return text.split(/(\[\[[^\]]+\]\])/).filter(Boolean).map((part) => {
    if (!part.startsWith('[[')) return document.createTextNode(part)
    const [key, shown] = part.slice(2, -2).split('|') as [string, string?]
    if (terms.has(key)) found?.add(key)
    else console.warn(`Нет термина «${key}» в словаре`)
    const el = h('b', { class: `term ${live ? 'live' : ''}` }, shown ?? key)
    if (live) tip(el, () => ({ terms: `[[${key}]]` }))
    return el
  })
}

const layer = h('div', { class: 'tips', 'aria-hidden': 'true' })
let timer = 0, owner: unknown = null

function put(place: Place, side?: Tip['side']) {
  layer.classList.toggle('field', side === 'field')
  layer.classList.remove('above')
  const gap = 14, w = layer.offsetWidth, hgt = layer.offsetHeight, bw = place.w ?? 0, bh = place.h ?? 0
  if (side === 'field') {
    // Место между целью раунда и пружиной. Что не поместилось, уходит с конца: сама карточка важнее слов рядом с ней.
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), bell = document.querySelector('.bell')?.getBoundingClientRect(), roof = bell?.width && bell.left < 12 + w ? bell.bottom + 6 : 11 * rem, floor = innerHeight - 15.9 * rem
    while (layer.offsetHeight > floor - roof && layer.querySelector('.tip-term')) layer.querySelector('.tip-side')!.lastElementChild!.remove()
    if (!layer.querySelector('.tip-term')) layer.querySelector('.tip-side')?.remove()
    const tall = layer.offsetHeight, top = Math.max(8, Math.min(floor - tall, Math.max(roof, place.y - tall / 2)))
    // Слева уже говорит часовщик: карточка ложится справа.
    const said = document.querySelector('.hint.on')?.getBoundingClientRect(), taken = said && said.left < 12 + w && said.top < top + tall && said.bottom > top
    layer.style.transform = `translate(${Math.round(taken ? innerWidth - w - 12 : 12)}px, ${Math.round(top)}px)`
    return
  }
  let x = place.x + bw / 2 - w / 2, y = place.y - hgt - gap
  // Приборы верхней половины рассказывают о себе снизу: так подсказка не закрывает соседний прибор.
  if (y < 8 || (side ? side === 'below' : bw && place.y + bh / 2 < innerHeight * 0.45)) y = place.y + bh + gap
  if (y + hgt > innerHeight - 8) { y = Math.max(8, Math.min(innerHeight - hgt - 8, place.y + bh / 2 - hgt / 2)); x = place.x + bw + gap + w > innerWidth - 8 ? place.x - w - gap : place.x + bw + gap }
  layer.classList.toggle('above', y + hgt <= place.y)
  // Пузырь обучения говорит о том же предмете: подсказка отходит в сторону и не закрывает его.
  const hint = document.querySelector('.hint.on')?.getBoundingClientRect()
  if (hint && x < hint.right && x + w > hint.left && y < hint.bottom && y + hgt > hint.top) {
    const free = hint.right + 10 + w < innerWidth - 8 ? hint.right + 10 : hint.left - w - 10
    if (free > 8) x = free
  }
  layer.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - w - 8, x)))}px, ${Math.round(y)}px)`
}

/** Показать подсказку у точки или прямоугольника экрана. Для предметов сцены вызывай её сам. */
export function showTip(tip: Tip, place: Place, by: unknown = null) {
  owner = by
  if (!layer.isConnected) document.body.append(layer)
  const found = new Set<string>()
  const text = tip.text ? tip.text.split('\n').map((line) => h('p', null, rich(line, found))) : null
  if (tip.terms) rich(tip.terms, found)
  const main = tip.terms ? null : tip.card?.(found) ?? h('div', { class: 'tip' }, tip.title && h('div', { class: 'tip-title' }, tip.title), tip.body?.(), text, tip.foot && h('div', { class: 'tip-foot' }, tip.foot))
  const side = [...found].slice(0, tip.side === 'field' ? 2 : 3).map((k) => { const t = terms.get(k)!; return h('div', { class: 'tip tip-term' }, h('div', { class: 'tip-title' }, t.title), h('p', null, plain(t.text))) })
  if (!main && !side.length) return
  layer.replaceChildren(...(main ? [main] : []), ...(side.length ? [h('div', { class: 'tip-side' }, side)] : []))
  layer.classList.add('on')
  put(place, tip.side)
}
export function hideTip(by: unknown = null) {
  if (by !== null && by !== owner) return
  clearTimeout(timer)
  layer.classList.remove('on')
  owner = null
}

/** Подсказка для элемента интерфейса: по наведению и по фокусу с клавиатуры. around: прибор, частью которого он стоит, его подсказка тоже не закрывает. */
export function tip(el: HTMLElement, make: () => Tip | null, delay = 140, around: HTMLElement = el) {
  const open = (wait: number) => {
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      const t = el.isConnected ? make() : null, r = el.getBoundingClientRect(), all = around.getBoundingClientRect()
      if (t) showTip(t, { x: r.x, y: all.y, w: r.width, h: all.height }, el)
    }, wait)
  }
  el.addEventListener('pointerenter', () => open(delay))
  el.addEventListener('pointerleave', () => { clearTimeout(timer); hideTip(el) })
  el.addEventListener('focus', () => { if (el.matches(':focus-visible')) open(0) })
  el.addEventListener('blur', () => hideTip(el))
  // Щелчок успевает раньше, чем подсказка открылась: её таймер тоже снимаем.
  el.addEventListener('click', () => { clearTimeout(timer); hideTip(el) })
}
