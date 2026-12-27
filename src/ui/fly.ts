// Всё, что вылетает из города: числа над зданиями, монеты в счётчик, метка примерки и отказ у руки.
import { settings, tempo } from '../app/settings.ts'
import { h } from './dom.ts'
import { icon } from './kit.ts'
import type { Place } from './tip.ts'

export const over = h('div', { class: 'effects' })
const calm = () => settings.calm
const middle = (p: Place) => ({ x: p.x + (p.w ?? 0) / 2, y: p.y + (p.h ?? 0) / 2 })
export const rectOf = (el: Element): Place => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }

const seats = new WeakMap<Element, { until: number; place: Place }>()
/** Место прибора, к которому летят монеты. За оборот его спрашивают десятки раз, а приборы стоят: секунду помним. */
export function seatOf(el: Element): Place {
  const now = performance.now(), old = seats.get(el)
  if (old && now < old.until) return old.place
  const place = rectOf(el)
  seats.set(el, { until: now + 1000, place })
  return place
}

/** Одно место получает несколько чисел подряд: каждое следующее встаёт выше, пока прошлое не улетело. */
const busy = new Map<string, number>()

export function pop(text: string, at: Place | null, kind: string, sign?: string, big = false) {
  if (!at || over.childElementCount > 70) return
  const p = middle(at), key = `${Math.round(p.x / 24)}:${Math.round(p.y / 24)}`, row = busy.get(key) ?? 0
  busy.set(key, row + 1)
  const el = h('div', { class: `fly ${kind} ${big ? 'big' : ''}` }, text, sign && icon(sign))
  over.append(el)
  // Размер числа спрашивать дорого: браузер пересчитал бы страницу. Поэтому сдвиг в долях самого числа.
  // Поднимается чуть-чуть: этажом выше может висеть другое число того же дома.
  const time = 950 / Math.sqrt(tempo()), rise = calm() ? 0 : innerHeight * 0.018
  const where = (up: number, size: number) => `translate(${p.x}px,${p.y - up}px) translate(-50%,${-100 - row * 85}%) scale(${size})`
  const go = el.animate([
    { transform: where(-12, calm() ? 1 : 0.4), opacity: 0 },
    { transform: where(0, calm() ? 1 : 1.25), opacity: 1, offset: 0.16 },
    { transform: where(rise * 0.3, 1), opacity: 1, offset: 0.3 },
    { transform: where(rise, 1), opacity: 1, offset: 0.75 },
    { transform: where(rise * 1.3, 0.95), opacity: 0 },
  ], { duration: time, easing: 'ease-out' })
  go.onfinish = () => { el.remove(); const left = (busy.get(key) ?? 1) - 1; if (left > 0) busy.set(key, left); else busy.delete(key) }
}

/** Предметы летят дугой от здания к прибору. arrive зовётся, когда долетел первый. */
export function send(sign: string, from: Place | null, to: Place, count: number, arrive: () => void) {
  if (!from || calm() || over.childElementCount > 60) { arrive(); return }
  const a = middle(from), b = middle(to), time = 520 / Math.sqrt(tempo())
  for (let i = 0; i < count; i++) {
    const el = icon(sign, 'mote'), spread = (i - (count - 1) / 2) * 16, half = 14
    over.append(el)
    const cx = (a.x + b.x) / 2 + spread * 3, cy = Math.min(a.y, b.y) - innerHeight * 0.06 + spread
    const frames = Array.from({ length: 13 }, (_, k) => {
      const t = k / 12, u = 1 - t, x = u * u * (a.x + spread) + 2 * u * t * cx + t * t * b.x, y = u * u * a.y + 2 * u * t * cy + t * t * b.y
      return { transform: `translate(${x - half}px,${y - half}px) scale(${t < 0.1 ? 0.6 + t * 5 : 1.1 - t * 0.35}) rotate(${t * 300 * (i % 2 ? 1 : -1)}deg)` }
    })
    const go = el.animate(frames, { duration: time, delay: i * 45 / tempo(), easing: 'cubic-bezier(.45,.05,.75,.6)', fill: 'backwards' })
    go.onfinish = () => { el.remove(); if (i === 0) arrive() }
  }
}

/** Ставит метку над точкой и не даёт ей вылезти за окно. roof: предмет наверху, на который метка не ложится. */
export function pin(el: HTMLElement, p: Place, gap = 10, roof?: Place) {
  const w = el.offsetWidth, hgt = el.offsetHeight
  const x = Math.max(6, Math.min(innerWidth - w - 6, p.x + (p.w ?? 0) / 2 - w / 2)), up = p.y - hgt - gap
  const y = roof && x < roof.x + roof.w! && x + w > roof.x ? Math.max(up, roof.y + roof.h! + 4) : up < 6 ? p.y + (p.h ?? 0) + gap : up
  el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`
}

const words = h('div', { class: 'plate refusal' })
/** Отказ: короткая фраза у руки. loud: предупреждение, которое нельзя пропустить, оно крупнее и держится дольше. */
export function refusal(text: string, at: Place, loud = false) {
  words.textContent = text
  words.classList.toggle('loud', loud)
  over.append(words)
  pin(words, at, 18)
  const t = words.style.transform
  for (const a of words.getAnimations()) a.cancel()
  words.animate(calm() ? [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }] : [
    { transform: `${t} translateX(-9px)`, opacity: 1 }, { transform: `${t} translateX(8px)`, offset: 0.04 }, { transform: `${t} translateX(-5px)`, offset: 0.08 }, { transform: t, offset: 0.12 }, { transform: t, opacity: 1, offset: 0.86 }, { transform: t, opacity: 0 },
  ], { duration: loud ? 3800 : 2100 }).onfinish = () => words.remove()
}
/** Игрок занялся делом: прежний отказ больше не нужен. */
export const hush = () => words.remove()
