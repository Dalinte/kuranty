import type { Flow, TowerDef } from '../core/types.ts'

/** Первые часы учат по одному зданию. Дальше ходов меньше, а зданий за ход больше: игроку надоедало смотреть, как стрелка ходит ради одного здания. */
export const single: Flow = { turns: 3, builds: 1, offers: 3, coils: 2 }
const double: Flow = { turns: 2, builds: 2, offers: 4, coils: 3 }, triple: Flow = { turns: 2, builds: 3, offers: 5, coils: 3 }

// Порядок здесь меняется сам: внутреннее кольцо догоняет стрелку, внешнее бежит навстречу. Ставь здание туда, где оно окажется завтра.
const astro: TowerDef = { id: 'astro', name: 'Астрономические часы', sectors: 12, rings: 3, flow: triple, needsWin: 'station',
  text: 'Город крутится сам: каждый ход центр уходит вперёд, а край назад. Десять раундов.',
  payments: [150, 650, 1700, 3400, 5700, 10000, 17000, 25500, 34500, 42000], special: [5, 10], signs: 5,
  start: [{ ring: 0, sector: 1 }, { ring: 1, sector: 2 }, { ring: 1, sector: 7 }],
  rubies: { hour: 1, special: 1, win: 12 },
  effects: [{ when: 'noon', do: { type: 'rotate', ring: 0, by: 1 } }, { when: 'noon', do: { type: 'rotate', ring: 2, by: -1 } }] }

// Башня это карта забега: размер циферблата, длина и плата. Плату подбирают боты, цели лежат в docs/BALANCE.md.
export const towers: readonly TowerDef[] = [
  { id: 'kitchen', name: 'Кухонные часы', sectors: 8, rings: 2, flow: single,
    text: 'Маленькие часы на стене кухни. Четыре раунда, около пяти минут.',
    payments: [30, 140, 400, 1100], special: [4], signs: 2,
    start: [{ ring: 0, sector: 1 }, { ring: 1, sector: 2 }, { ring: 0, sector: 5 }],
    rubies: { hour: 1, special: 1, win: 4 },
    mods: { gearSlots: { set: 3 } } },
  { id: 'townhall', name: 'Ратуша', sectors: 12, rings: 3, flow: double, needsWin: 'kitchen',
    text: 'Главные часы города. Восемь раундов, около десяти минут.',
    payments: [100, 450, 1450, 2400, 4500, 7500, 11500, 17000], first: [20, 85, 340, 580, 1300, 2050, 3400, 6100], special: [4, 8], signs: 4,
    start: [{ ring: 0, sector: 1 }, { ring: 1, sector: 2 }, { ring: 2, sector: 7 }],
    rubies: { hour: 1, special: 1, win: 8 } },
  { id: 'station', name: 'Вокзал', sectors: 24, rings: 2, flow: triple, needsWin: 'townhall',
    text: 'Большие часы под стеклянной крышей. Двенадцать раундов, около двадцати минут.',
    payments: [220, 980, 3000, 5800, 10000, 19000, 33000, 53000, 75000, 112000, 140000, 155000], first: [150, 620, 2050, 3900, 5400, 13000, 23500, 42000, 60000, 92000, 118000, 128000], special: [4, 8, 12], signs: 8,
    start: [{ ring: 0, sector: 2 }, { ring: 1, sector: 4 }, { ring: 0, sector: 15 }],
    rubies: { hour: 1, special: 1, win: 12 },
    mods: { gearSlots: { set: 6 } } },
  astro,
]

/** Подарок вместе с сердцем башни: ровно на первое колесо. */
export const firstRubies = 5
