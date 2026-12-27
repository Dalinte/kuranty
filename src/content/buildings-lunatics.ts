import type { BuildingDef } from '../core/types.ts'

// Лунатики: день и ночь. Правая половина циферблата копит, левая тратит. Одно и то же здание днём и ночью стоит по-разному.
export const lunatics: readonly BuildingDef[] = [
  // Простой ночной доход: больше доходного дома, но только на левой половине.
  { id: 'moonhouse', name: 'Лунный дом', guild: 'lunatics', kind: 'house', rarity: 'copper', note: 3,
    text: '[[ночь|Ночью]] приносит {0.amount:coin}.',
    where: { text: 'Ставь на левую половину циферблата.', by: 'night', row: ['self'], vs: ['Правая половина', 'Левая половина'] },
    master: 'Днём тоже приносит {1.amount:coin}.',
    effects: [
      { when: 'activate', if: [{ time: 'night' }], do: { type: 'coins', amount: [5, 10, 15] } },
      { master: true, when: 'activate', if: [{ time: 'day' }], do: { type: 'coins', amount: 9 } },
    ] },
  // Сразу после шести часов, перед ночными лавками.
  { id: 'lamplighter', name: 'Фонарщик', guild: 'lunatics', kind: 'house', rarity: 'copper', note: 11,
    text: '[[ночь|Ночью]] добавляет {0.amount:chime}.',
    where: { text: 'Ставь на левую половину, раньше лавок.', by: 'night', row: ['self', 'shop'], vs: ['Правая половина', 'Левая половина'] },
    master: 'Соседние дома [[ночь|ночью]] приносят ещё {1.amount:coin}.',
    effects: [
      { when: 'activate', if: [{ time: 'night' }], do: { type: 'chime', amount: [0.8, 1.4, 2] } },
      { master: true, when: 'activate', from: { area: 'near', kind: 'house' }, if: [{ time: 'night' }], do: { type: 'coins', amount: 5 } },
    ] },
  { id: 'nightmarket', name: 'Ночной базар', guild: 'lunatics', kind: 'shop', rarity: 'copper', note: 6,
    text: '[[ночь|Ночью]] продаёт товар, каждый на {0.extra:coin} дороже.',
    where: { text: 'Ставь на левую половину, в конец круга.', by: 'night', row: ['field', 'self'], vs: ['Правая половина', 'Левая половина'] },
    master: '[[запуск|Запускает]] следующую лавку.',
    effects: [
      { when: 'activate', if: [{ time: 'night' }], do: { type: 'sell', amount: [5, 10, 15], extra: [2, 3, 4] } },
      { master: true, when: 'activate', to: { area: 'next', kind: 'shop' }, do: { type: 'launch' } },
    ] },
  // Плотный день с запусками, пустая тихая ночь: всё, что проснулось днём, превращается в монеты.
  { id: 'owlery', name: 'Совятня', guild: 'lunatics', kind: 'house', rarity: 'copper', note: 5,
    text: '[[ночь|Ночью]] приносит {0.amount.per:coin} за каждые {0.amount.step} дневных срабатывания.',
    where: { text: 'Ставь на левую половину, а остальных направо.', by: 'night', row: ['house', 'self'], vs: ['Правая половина', 'Левая половина'] },
    master: 'И добавляет {1.amount.per:chime} за каждые {1.amount.step} дневных срабатывания.',
    effects: [
      { when: 'activate', if: [{ time: 'night' }], do: { type: 'coins', amount: { per: [1, 2, 3], step: 2, count: { of: 'fired', time: 'day' } } } },
      { master: true, when: 'activate', if: [{ time: 'night' }], do: { type: 'chime', amount: { per: 0.2, step: 3, count: { of: 'fired', time: 'day' } } } },
    ] },
  // Дневной товар лунатиков: дороже рыбы, но ночью спальня спит.
  { id: 'bedroom', name: 'Спальня', guild: 'lunatics', kind: 'house', rarity: 'copper', note: 1,
    text: 'Днём кладёт в [[корзина|корзину]] {0.amount:dream}.',
    where: { text: 'Ставь на правую половину, раньше лавок.', by: 'day', row: ['self', 'shop'], vs: ['Левая половина', 'Правая половина'] },
    master: '[[ночь|Ночью]] съедает до {1.pay.amount:dreamGen}. Каждый добавляет {1.amount.per:chime}.',
    effects: [
      { when: 'activate', if: [{ time: 'day' }], do: { type: 'put', good: 'dream', amount: [2, 4, 6] } },
      { master: true, when: 'activate', if: [{ time: 'night' }], pay: { goods: 'dream', amount: 4 }, do: { type: 'chime', amount: { per: 0.5, count: { of: 'paid' } } } },
    ] },
  // Где угодно: ходит по городу всю ночь и собирает по монете.
  { id: 'mooncat', name: 'Лунный кот', guild: 'lunatics', kind: 'garden', rarity: 'copper', note: 8,
    text: 'Приносит {0.amount:coin}, когда [[ночь|ночью]] срабатывает любое здание.',
    where: { text: 'Ставь куда угодно: он гуляет по всему городу.', by: 'any', row: ['self'] },
    master: 'Каждое пятое ночное срабатывание добавляет {1.amount:chime}.',
    effects: [
      { when: 'activate', from: { area: 'all' }, if: [{ time: 'night' }], do: { type: 'coins', amount: [1, 2, 3] } },
      { master: true, when: 'activate', from: { area: 'all' }, if: [{ time: 'night' }], every: 5, do: { type: 'chime', amount: 0.5 } },
    ] },
  // Середина густого ночного квартала.
  { id: 'observatory', name: 'Обсерватория', guild: 'lunatics', kind: 'house', rarity: 'silver', note: 9,
    text: '[[ночь|Ночью]] [[запуск|запускает]] всех [[сосед|соседей]].',
    where: { text: 'Ставь на левую половину, среди сильных соседей.', by: 'night', row: ['house', 'self', 'market'], vs: ['Правая половина', 'Левая половина'] },
    master: 'Каждый запущенный сосед приносит {2.amount:coin}.',
    effects: [
      { when: 'activate', if: [{ time: 'night' }], do: { type: 'coins', amount: [2, 5, 8] } },
      { when: 'activate', if: [{ time: 'night' }], to: { area: 'near' }, do: { type: 'launch' } },
      { master: true, when: 'activate', by: 'launch', from: { area: 'near' }, do: { type: 'coins', amount: 6 } },
    ] },
  // Первый сектор после шести: день сыгран, ночь начинается громче.
  { id: 'midnight', name: 'Полуночный колокол', guild: 'lunatics', kind: 'bell', rarity: 'silver', note: 12,
    text: 'Если он первым просыпается [[ночь|ночью]], умножает накопленный [[звон]] на {0.amount}.',
    where: { text: 'Ставь сразу после шести, первым на левой половине.', by: 'night', row: ['self', 'market'], vs: ['Правая половина', 'Сразу после шести'] },
    master: '[[запуск|Запускает]] следующее здание.',
    effects: [
      { when: 'activate', if: [{ time: 'night' }, { count: { of: 'fired', time: 'night' }, max: 0 }], do: { type: 'chimeTimes', amount: [1.4, 1.6, 1.8] } },
      { master: true, when: 'activate', to: { area: 'next' }, do: { type: 'launch' } },
    ] },
  { id: 'dreambook', name: 'Сонник', guild: 'lunatics', kind: 'shop', rarity: 'silver', note: 4,
    text: 'Продаёт все сны, каждый на {0.extra:coin} дороже.',
    where: { text: 'Ставь после всех, кто кладёт сны.', by: 'way', row: ['bedroom', 'self'], vs: ['До спальни', 'После спальни'] },
    master: 'Добавляет {1.amount.per:chime} за каждый проданный сон.',
    effects: [
      { when: 'activate', do: { type: 'sell', goods: 'dream', extra: [4, 7, 10] } },
      { master: true, when: 'sell', do: { type: 'chime', amount: { per: 0.1, count: { of: 'event' } } } },
    ] },
  // Полночь, где весь доход приходит за один час: последние секторы звучат ещё раз на полном звоне.
  { id: 'fullmoon', name: 'Полнолуние', guild: 'lunatics', kind: 'device', rarity: 'gold', note: 14,
    text: 'После двенадцати стрелка ещё раз проходит последние {1.sectors:sector}.',
    where: { text: 'Ставь куда угодно, а лавки в конец круга.', by: 'any', row: ['shop', 'self'] },
    master: 'Перед этим добавляет {0.amount:chime}.',
    effects: [
      { master: true, when: 'twelve', do: { type: 'chime', amount: 2 } },
      { when: 'twelve', do: { type: 'hand', move: 'again', sectors: [2, 3, 4] } },
    ] },
]
