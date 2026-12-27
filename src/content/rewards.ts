import type { RewardDef } from '../core/types.ts'

// Награда за оплаченный час. Она написана на створке развилки, поэтому игрок знает, ради чего рискует.
export const rewards: readonly RewardDef[] = [
  { id: 'gear', name: 'Шестерня', weight: 4, text: 'Возьми одну шестерню из двух.' },
  { id: 'blueprint', name: 'Чертёж', weight: 4, text: 'Построй одно здание из двух, в любом секторе.' },
  { id: 'sign', name: 'Знак', weight: 2, text: 'Поставь один знак из двух на любой сектор.' },
  { id: 'spring', name: 'Полная пружина', weight: 2, text: 'Получи 8 [[виток|витков]], даже сверх запаса.' },
  { id: 'master', name: 'Мастер', weight: 4, rich: true, text: 'Подними уровень любого здания.' },
  { id: 'goldGear', name: 'Редкая шестерня', weight: 4, rich: true, text: 'Возьми одну серебряную или золотую шестерню из двух.' },
  { id: 'tooth', name: 'Длинный вал', weight: 2, rich: true, text: 'Получи ещё одно место на валу.' },
]

/** Сколько витков даёт награда spring. */
export const springCoils = 8
