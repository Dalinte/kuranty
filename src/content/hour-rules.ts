import type { HourRuleDef } from '../core/types.ts'
import { secondWave } from './wave.ts'

const second: readonly HourRuleDef[] = [
  // Поверни кольца заранее, пока дёшево.
  { id: 'ice', name: 'Гололёд',
    text: 'Поворот кольца стоит 3 [[виток|витка]].',
    mods: { rotateCost: { set: 3 }, payFactor: { times: 1.1 } } },
  // Копи витки до этого часа.
  { id: 'miser', name: 'Скупой мастер',
    text: 'Каждый ход приносит только 1 [[виток]].',
    mods: { coilsPerTurn: { set: 1 }, payFactor: { times: 1.1 } } },
  // Перенеси продажу раньше: в последних двух секторах темно.
  { id: 'patrol', name: 'Комендантский час',
    text: 'Стрелка проходит мимо двух последних секторов.',
    mods: { cutoff: { set: 2 }, payFactor: { times: 0.85 } } },
]

// Особые часы: 8. Каждый бьёт по одной привычке, и к каждому можно подготовиться: правило видно заранее.
// payFactor уравнивает тяжесть правил. Игроку его не объясняем: он видит готовую сумму платы.
export const hourRules: readonly HourRuleDef[] = [
  // Не складывай всё в одно здание.
  { id: 'cuckoo', name: 'Кукушка',
    text: 'Кукушка прячет одно случайное здание до конца часа.',
    effects: [{ when: 'hour', to: { area: 'all', order: 'random', take: 1 }, do: { type: 'hide' } }] },
  // Поверни кольца так, чтобы на пропуск пришлись слабые.
  { id: 'lagging', name: 'Отстающие часы',
    text: 'Стрелка проходит мимо каждого четвёртого сектора.',
    mods: { skipEvery: { set: 4 }, payFactor: { times: 0.75 } } },
  // Помни порядок сам.
  { id: 'fog', name: 'Туман',
    text: 'Туман скрывает прогноз оборота.',
    mods: { noForecast: { set: 1 } } },
  // Держи витки или строй город, которому всё равно.
  { id: 'gust', name: 'Сквозняк',
    text: 'После каждого оборота все кольца поворачиваются на один сектор вперёд.',
    effects: [{ when: 'noon', do: { type: 'rotate', by: 1 } }],
    mods: { payFactor: { times: 0.85 } } },
  // Нужны монеты, а не только множитель.
  { id: 'hush', name: 'Тишина',
    text: '[[звон|Звон]] прибавляется вдвое медленнее.',
    mods: { chimeGain: { times: 0.5 }, payFactor: { times: 0.7 } } },
  // Ставь лавки ближе к тем, кто кладёт товар.
  { id: 'leaky', name: 'Дырявая корзина',
    text: 'В каждом секторе из корзины выпадает один самый дешёвый товар.',
    effects: [{ when: 'sector', do: { type: 'lose', amount: 1 } }] },
  // Повторы больше не спасают.
  { id: 'tight', name: 'Тугая пружина',
    text: 'Каждое здание срабатывает за оборот не больше двух раз.',
    mods: { runsMax: { set: 2 }, payFactor: { times: 0.8 } } },
  // Копи монеты заранее.
  { id: 'short', name: 'Короткий час',
    text: 'До платы остаётся на один оборот меньше.',
    mods: { turnsPerHour: { add: -1 }, payFactor: { times: 0.8 } } },
  ...(secondWave ? second : []),
]
