import { words, type Word } from './words.ts'
import type { Effect, Level } from '../core/types.ts'

export const number = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',')
/** После дроби всегда вторая форма: «0,5 звона». */
function form(n: number, [one, few, many]: readonly [string, string, string]) {
  const a = Math.abs(n) % 100, b = a % 10
  return !Number.isInteger(n) ? few : a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many
}
function phrase(n: number, word: Word): string {
  if ('instead' in word) return word.instead[n - 1] ?? number(n)
  const shown = form(n, word.forms)
  return `${number(n)} ${word.term ? `[[${word.term}|${shown}]]` : shown}`
}

/** Число по пути: сначала внутри do, потом в самом эффекте. */
function value(effects: readonly Effect[], path: string, level: number): number {
  const [index, ...keys] = path.split('.'), effect = effects[Number(index)] as unknown as Record<string, unknown> | undefined
  let v: unknown = effect && (keys[0]! in (effect.do as object) ? effect.do : effect)
  for (const k of keys) v = (v as Record<string, unknown> | undefined)?.[k]
  if (Array.isArray(v)) v = v[level - 1]
  if (typeof v !== 'number') throw new Error(`В шаблоне нет числа «${path}»`)
  return v
}

/** Текст карточки с числами уровня. Термины остаются в скобках [[звон|звона]] для src/ui/tip.ts. Правила записи: docs/TEXTS.md. */
export function describe(text: string, effects: readonly Effect[] | undefined, level: Level = 1): string {
  return text
    .replace(/\{([^}:]+)(?::([^}]+))?\}/g, (_, path: string, name?: string) => {
      const n = value(effects ?? [], path, level)
      if (!name) return number(n)
      const word = words[name]
      if (!word) throw new Error(`Нет слова «${name}»`)
      return phrase(n, word)
    })
    .replace(/ {2,}/g, ' ').trim()
    // Первая буква предложения заглавная, даже если предложение начинается с термина.
    .replace(/(^|[.!?] )(\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|[а-яё])/g, (_, start: string, all: string, key?: string, shown?: string) => {
      const up = (s: string) => s[0]!.toUpperCase() + s.slice(1)
      return start + (key ? `[[${key}|${up(shown ?? key)}]]` : up(all))
    })
}
