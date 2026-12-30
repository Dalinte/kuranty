import type { Flow, StepDef, TowerDef } from '../core/types.ts'

/** Первые часы учат по одному зданию. Дальше ходов меньше, а зданий за ход больше: игроку надоедало смотреть, как стрелка ходит ради одного здания. */
export const single: Flow = { turns: 3, builds: 1, offers: 3, coils: 2 }
const double: Flow = { turns: 2, builds: 2, offers: 4, coils: 3 }, triple: Flow = { turns: 2, builds: 3, offers: 5, coils: 3 }

// Порядок здесь меняется сам: внутреннее кольцо догоняет стрелку, внешнее бежит навстречу. Ставь здание туда, где оно окажется завтра.
const astro: TowerDef = { id: 'astro', name: 'Астрономические часы', sectors: 12, rings: 3, flow: triple, needsWin: 'station',
  text: 'Город крутится сам: каждый ход центр уходит вперёд, а край назад. Десять раундов.',
  payments: [120, 470, 1000, 1900, 2650, 5200, 9000, 14000, 18500, 21500], special: [5, 10], signs: 5,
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
    payments: [40, 190, 500, 1050, 2050, 3600, 5700, 8600], first: [20, 85, 300, 680, 1250, 2100, 3800, 6200], special: [4, 8], signs: 4,
    start: [{ ring: 0, sector: 1 }, { ring: 1, sector: 2 }, { ring: 2, sector: 7 }],
    rubies: { hour: 1, special: 1, win: 8 } },
  { id: 'station', name: 'Вокзал', sectors: 24, rings: 2, flow: triple, needsWin: 'townhall',
    text: 'Большие часы под стеклянной крышей. Двенадцать раундов, около двадцати минут.',
    payments: [60, 500, 1450, 3500, 6300, 12800, 21500, 36000, 55000, 77000, 95000, 105000], first: [60, 500, 1450, 3500, 6300, 12800, 21500, 36000, 55000, 77000, 95000, 105000], special: [4, 8, 12], signs: 8,
    start: [{ ring: 0, sector: 2 }, { ring: 1, sector: 4 }, { ring: 0, sector: 15 }],
    rubies: { hour: 1, special: 1, win: 12 },
    mods: { gearSlots: { set: 6 } } },
  astro,
]

/** Победа на ступени приносит ещё столько рубинов за каждый её номер. */
export const rubiesPerStep = 2

/** Подарок вместе с сердцем башни: ровно на первое колесо. */
export const firstRubies = 5

/** Ступени открываются по одной после победы. Правила складываются. */
export const steps: readonly StepDef[] = [
  { step: 1, text: 'Цели выше на 15%.', mods: { payFactor: { times: 1.15 } } },
  { step: 2, text: 'Шестерни на витрине дороже на 1 виток.', mods: { standExtra: { add: 1 } } },
  { step: 3, text: 'Пружина хранит 7 витков вместо 10.', mods: { coilsMax: { set: 7 } } },
  { step: 4, text: 'Цели выше ещё на 25%.', mods: { payFactor: { times: 1.25 } } },
  { step: 5, text: 'В последнем раунде действуют сразу два правила.', twoRulesAtEnd: true },
  { step: 6, text: 'На витрине лежит на одну шестерню меньше.', mods: { standSize: { add: -1 } } },
  { step: 7, text: 'Первое обновление каждый ход стоит 2 витка.', mods: { refreshCost: { set: 2 } } },
  { step: 8, text: 'Цели выше ещё на 20%.', mods: { payFactor: { times: 1.2 } } },
  { step: 9, text: 'Серебро и золото выпадают вдвое реже.', mods: { rareFactor: { times: 0.5 } } },
  { step: 10, text: 'Каждый ход приносит на 1 виток меньше.', mods: { coilsPerTurn: { add: -1 } } },
]
