import type { GoodDef } from '../core/types.ts'
import { secondWave, thirdWave } from './wave.ts'

// Товар едет в корзине на стрелке. Цена это монеты за штуку до звона. Порядок строк решает спор при равной цене.
export const goods: readonly GoodDef[] = [
  { id: 'grain', name: 'Зерно', price: 1, raw: true, next: 'flour' },
  { id: 'flour', name: 'Мука', price: 3, next: 'bread' },
  { id: 'bread', name: 'Хлеб', price: 7, next: 'pie' },
  { id: 'pie', name: 'Пирог', price: 15 },
  { id: 'fish', name: 'Рыба', price: 2, raw: true },
  { id: 'apple', name: 'Яблоко', price: 2, raw: true },
  { id: 'honey', name: 'Мёд', price: 4 },
  { id: 'watch', name: 'Брегет', price: 5 },
  ...(secondWave ? [{ id: 'dream', name: 'Сон', price: 3 } as const] : []),
  ...(thirdWave ? [{ id: 'herb', name: 'Трава', price: 1, raw: true } as const, { id: 'elixir', name: 'Эликсир', price: 5 } as const, { id: 'gold', name: 'Слиток золота', price: 16 } as const] : []),
]
