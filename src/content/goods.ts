import type { GoodDef } from '../core/types.ts'

// Товар едет в корзине на стрелке. Цена это монеты за штуку до звона. Порядок строк решает спор при равной цене.
export const goods: readonly GoodDef[] = [
  { id: 'grain', name: 'Зерно', price: 1, raw: true, next: 'flour' },
  { id: 'flour', name: 'Мука', price: 3, next: 'bread' },
  { id: 'bread', name: 'Хлеб', price: 6, next: 'pie' },
  { id: 'pie', name: 'Пирог', price: 12 },
  { id: 'fish', name: 'Рыба', price: 2, raw: true },
  { id: 'apple', name: 'Яблоко', price: 2, raw: true },
  { id: 'honey', name: 'Мёд', price: 4 },
  { id: 'watch', name: 'Брегет', price: 5 },
]
