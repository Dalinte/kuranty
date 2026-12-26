import type { StepDef, TowerDef } from '../core/types.ts'
import { secondWave, thirdWave } from './wave.ts'

// Порядок здесь меняется сам: внутреннее кольцо догоняет стрелку, внешнее бежит навстречу. Ставь здание туда, где оно окажется завтра.
const astro: TowerDef = { id: 'astro', name: 'Астрономические часы', sectors: 12, rings: 3,
  text: 'Каждый полдень внутреннее кольцо поворачивается вперёд, а внешнее назад. Десять плат.',
  payments: [20, 70, 190, 450, 950, 1900, 3400, 5600, 9000, 14000], special: [5, 10], signs: 5,
  start: [{ ring: 0, sector: 1 }, { ring: 1, sector: 2 }, { ring: 1, sector: 7 }],
  rubies: { hour: 1, special: 1, win: 12 },
  mods: { freeRotations: { add: 1 } },
  effects: [{ when: 'noon', do: { type: 'rotate', ring: 0, by: 1 } }, { when: 'noon', do: { type: 'rotate', ring: 2, by: -1 } }] }

// Башня это карта забега: размер циферблата, длина и плата. Плату подбирают боты, цели лежат в docs/BALANCE.md.
export const towers: readonly TowerDef[] = [
  { id: 'kitchen', name: 'Кухонные часы', sectors: 8, rings: 2,
    text: 'Маленький циферблат на стене кухни. Четыре платы, около пяти минут.',
    payments: [15, 45, 95, 170], special: [4], signs: 2,
    start: [{ ring: 0, sector: 1 }, { ring: 1, sector: 2 }, { ring: 0, sector: 5 }],
    rubies: { hour: 1, special: 1, win: 4 },
    mods: { gearSlots: { set: 3 } } },
  { id: 'townhall', name: 'Ратуша', sectors: 12, rings: 3,
    text: 'Главные часы города. Восемь плат, около пятнадцати минут.',
    payments: [20, 70, 200, 500, 1150, 2500, 4800, 8200], special: [4, 8], signs: 4,
    start: [{ ring: 0, sector: 1 }, { ring: 1, sector: 2 }, { ring: 2, sector: 7 }],
    rubies: { hour: 1, special: 1, win: 8 } },
  { id: 'station', name: 'Вокзал', sectors: 24, rings: 2,
    text: 'Двадцать четыре узких сектора под стеклянной крышей. Двенадцать плат, около получаса.',
    payments: [25, 90, 250, 550, 1200, 2300, 3900, 6200, 9600, 14500, 21000, 30000], special: [4, 8, 12], signs: 8,
    start: [{ ring: 0, sector: 2 }, { ring: 1, sector: 4 }, { ring: 0, sector: 15 }],
    rubies: { hour: 1, special: 1, win: 12 },
    mods: { gearSlots: { set: 6 }, freeRotations: { add: 2 } } },
  ...(secondWave ? [astro] : []),
]

/** Победа на ступени приносит ещё столько рубинов за каждый её номер. */
export const rubiesPerStep = 2

/** Ступени открываются по одной после победы. Правила складываются. */
export const steps: readonly StepDef[] = [
  { step: 1, text: 'Плата выше на 15%.', mods: { payFactor: { times: 1.15 } } },
  { step: 2, text: 'Шестерни на витрине дороже на 1 виток.', mods: { standExtra: { add: 1 } } },
  { step: 3, text: 'Пружина хранит 7 витков вместо 10.', mods: { coilsMax: { set: 7 } } },
  { step: 4, text: 'Плата выше ещё на 20%.', mods: { payFactor: { times: 1.2 } } },
  { step: 5, text: 'В последнем часу действуют сразу два правила.', twoRulesAtEnd: true },
  ...(thirdWave ? [
    { step: 6, text: 'На витрине лежит на одну шестерню меньше.', mods: { standSize: { add: -1 } } },
    { step: 7, text: 'Первое обновление каждый ход стоит 2 витка.', mods: { refreshCost: { set: 2 } } },
    { step: 8, text: 'Плата выше ещё на 10%.', mods: { payFactor: { times: 1.1 } } },
    { step: 9, text: 'Серебро и золото выпадают вдвое реже.', mods: { rareFactor: { times: 0.5 } } },
    { step: 10, text: 'Каждый ход приносит на 1 виток меньше.', mods: { coilsPerTurn: { add: -1 } } },
  ] : []),
]
