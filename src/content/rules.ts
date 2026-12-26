import type { Rarity, Rules } from '../core/types.ts'

/** Исходные числа правил. Башня, стрелка, шестерни, особый час и ступень меняют их через mods. */
export const base: Rules = {
  turnsPerHour: 3,
  offers: 3,
  builds: 1,
  coilsPerTurn: 3,
  coilsMax: 10,
  rotateCost: 1,
  freeRotations: 0,
  refreshCost: 1,
  freeRefreshes: 0,
  demolishCost: 1,
  masterCost: 6,
  idleCoils: 1,
  earlyCoils: 6,
  gearSlots: 5,
  standSize: 3,
  standExtra: 0,
  rareFactor: 1,
  runsMax: 3,
  basketMax: 30,
  chimeStart: 1,
  chimeGain: 1,
  chimeCarry: 0,
  growth: 1,
  skipEvery: 0,
  cutoff: 0,
  payFactor: 1,
  anyTime: 0,
  noForecast: 0,
}

/** Цена шестерни на витрине. Снятая шестерня возвращает половину цены, дробь отбрасывается. */
export const gearPrice: Record<Rarity, number> = { copper: 4, silver: 6, gold: 9 }

/** Как выпадают здания. Доли серебра и золота растут с каждым часом, медь забирает остаток. Обе доли множит rareFactor. */
export const draw = {
  /** Доля гильдий: поровну между двумя выбранными. Остальное общие здания. */
  guildShare: 0.6,
  silver: { first: 0.18, perHour: 0.02 },
  gold: { first: 0.01, perHour: 0.008 },
  /** Третьи часы с таким шансом показывают здание, которое уже стоит в городе и ниже третьего уровня. */
  copyChance: 0.5,
}

/** Как шестерни попадают на витрину и в награды. Повторов с валом и между собой нет. */
export const gearDraw = {
  silver: { first: 0.34, perHour: 0 },
  gold: { first: 0.06, perHour: 0.02 },
}

/**
 * С этого часа за витки приходит мастер. К середине забега вал уже полон, пружина тоже, а город растёт по одному зданию за ход:
 * лишние витки должны менять его сразу. В учебном забеге мастера нет.
 */
export const masterFrom = 4
/** Дороже мастер не бывает. Если пружина хранит меньше, недостающее даёт досрочная плата: она кладёт витки сверх запаса. */
export const masterMost = 10

/** Витки в начале забега. Первое пополнение приходит на втором ходу. */
export const startCoils = 3

/**
 * Темп оборота в долях. Длина доли выбирается так, чтобы оборот уложился в target секунд, но в пределах beat.
 * Маленький город играет не спеша, большой быстрее. Все моменты журнала кратны восьмой доле.
 */
export const pace = {
  beat: { slowest: 0.3, fastest: 0.15 },
  target: 9,
  /** Затакт перед первым сектором и последние доли перед полуднем. */
  before: 1,
  after: 2,
  /** Шаг стрелки в соседний сектор на 8 и 12 секторах; на 24 вдвое короче. Манёвр длится столько же, сколько два шага. */
  step: 0.5,
  /** Касание стрелки и запуск из очереди. После восьмого запуска подряд запуски идут вдвое чаще. */
  touch: 1,
  launch: 0.5,
  rushAfter: 8,
  /** Отклик виден чуть позже причины. Больше трёх откликов подряд звучат вместе. */
  react: 0.125,
}
