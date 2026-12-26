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
  payFactor: 1,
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

/** Витки в начале забега. Первое пополнение приходит на втором ходу. */
export const startCoils = 3

/** Темп показа в секундах на скорости ×1. Длинный оборот сжимается, чтобы не надоедать. */
export const pace = {
  /** Пустой круг целиком, делится на число секторов. */
  circle: 4,
  activate: 0.26,
  /** Отклик шестерни, знака или соседа. */
  react: 0.07,
  /** Каждое следующее звено подряд быстрее прошлого, пока не дойдёт до этой доли. */
  chainFastest: 0.35,
  /** Дольше этого ход не идёт: всё время сжимается поровну. */
  longest: 10,
}
