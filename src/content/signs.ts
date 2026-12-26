import type { SignDef } from '../core/types.ts'
import { thirdWave } from './wave.ts'

const third: readonly SignDef[] = [
  { id: 'magnet', name: 'Магнитный знак',
    text: 'Стрелка раз за оборот задерживается здесь: сектор срабатывает снова.',
    effects: [{ when: 'activate', by: 'hand', limit: 1, do: { type: 'hand', move: 'stay' } }] },
  { id: 'trade', name: 'Торговый знак',
    text: 'Лавка здесь срабатывает дважды и добавляет {1.amount:chime}.',
    effects: [
      { when: 'activate', by: 'hand', from: { area: 'sector', kind: 'shop' }, to: { area: 'source' }, do: { type: 'launch' } },
      { when: 'activate', from: { area: 'sector', kind: 'shop' }, do: { type: 'chime', amount: 0.3 } },
    ] },
  { id: 'busy', name: 'Рабочий знак',
    text: 'Цех здесь срабатывает дважды и приносит {1.amount:coin}.',
    effects: [
      { when: 'activate', by: 'hand', from: { area: 'sector', kind: 'workshop' }, to: { area: 'source' }, do: { type: 'launch' } },
      { when: 'activate', from: { area: 'sector', kind: 'workshop' }, do: { type: 'coins', amount: 4 } },
    ] },
  // Сюда просится здание третьего уровня.
  { id: 'solid', name: 'Каменный знак',
    text: 'Здание здесь приносит ещё {0.amount.per:coin} за каждый свой уровень.',
    effects: [{ when: 'activate', do: { type: 'coins', amount: { per: 4, count: { of: 'levels', in: { area: 'source' } } } } }] },
  // Поставь за ним то, чему стрелка не нужна.
  { id: 'tailwind', name: 'Попутный знак',
    text: 'Отсюда стрелка перелетает через один сектор и добавляет {1.amount:chime}.',
    effects: [
      { when: 'activate', by: 'hand', limit: 1, do: { type: 'hand', move: 'jump', sectors: 1 } },
      { when: 'activate', by: 'hand', limit: 1, do: { type: 'chime', amount: 1 } },
    ] },
  { id: 'hungry', name: 'Голодный знак',
    text: 'Каждое срабатывание здесь съедает {0.pay.amount:good} и добавляет {0.amount:chime}.',
    effects: [{ when: 'activate', pay: { goods: 'any', amount: 1 }, do: { type: 'chime', amount: 0.4 } }] },
]

// Знаки секторов: 10. Знак лежит на циферблате, кольца крутятся над ним. Ради него и поворачивают город.
export const signs: readonly SignDef[] = [
  { id: 'double', name: 'Двойной знак',
    text: 'Каждое здание здесь срабатывает дважды.',
    effects: [{ when: 'activate', by: 'hand', to: { area: 'source' }, do: { type: 'launch' } }] },
  { id: 'golden', name: 'Золотой знак',
    text: 'Лавка здесь продаёт каждый товар на {0.amount.per:coin} дороже.',
    effects: [{ when: 'sell', do: { type: 'coins', amount: { per: 3, count: { of: 'event' } } } }] },
  { id: 'rusty', name: 'Ржавый знак',
    text: 'В чётный оборот стрелка проходит мимо. В нечётный здания здесь срабатывают трижды.',
    effects: [
      { when: 'sector', if: [{ count: { of: 'revolution' }, multiple: 2 }], do: { type: 'hand', move: 'pass' } },
      { when: 'activate', by: 'hand', to: { area: 'source' }, do: { type: 'launch', times: 2 } },
    ] },
  { id: 'booming', name: 'Гулкий знак',
    text: 'Каждое срабатывание здесь добавляет {0.amount:chime}.',
    effects: [{ when: 'activate', do: { type: 'chime', amount: 0.2 } }] },
  { id: 'lavish', name: 'Щедрый знак',
    text: 'Когда здание кладёт здесь товар, ложится ещё {0.amount} таких же.',
    effects: [{ when: 'put', do: { type: 'put', good: 'same', amount: 2 } }] },
  { id: 'winding', name: 'Заводной знак',
    text: 'Если сектор застроен целиком, раз за оборот даёт {0.amount:coil}.',
    effects: [{ when: 'sector', limit: 1, if: [{ count: { of: 'empty', in: 'sector' }, max: 0 }], do: { type: 'coils', amount: 1 } }] },
  { id: 'desert', name: 'Пустынный знак',
    text: 'Пока сектор пуст, добавляет {0.amount:chime}.',
    effects: [{ when: 'sector', if: [{ count: { of: 'buildings', in: { area: 'sector' } }, max: 0 }], do: { type: 'chime', amount: 1 } }] },
  { id: 'blooming', name: 'Цветущий знак',
    text: 'В полдень сады здесь [[рост|растут]] ещё на {0.amount}.',
    effects: [{ when: 'noon', to: { area: 'sector', kind: 'garden' }, do: { type: 'grow', amount: 2 } }] },
  { id: 'mirrored', name: 'Зеркальный знак',
    text: 'Первое здание, которое сработало здесь, [[запуск|запускает]] здание напротив.',
    effects: [{ when: 'activate', limit: 1, to: { area: 'opposite' }, do: { type: 'launch' } }] },
  { id: 'lucky', name: 'Счастливый знак',
    text: 'Первое здание, построенное здесь, сразу получает второй уровень. Потом знак стирается.',
    effects: [{ when: 'build', once: true, to: { area: 'source' }, do: { type: 'level' } }] },
  ...(thirdWave ? third : []),
]
