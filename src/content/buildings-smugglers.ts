import type { BuildingDef } from '../core/types.ts'

// Контрабандисты: пустота. Маленький город с пустыми улицами приносит больше тесного. Чем позже, тем труднее не строить.
export const smugglers: readonly BuildingDef[] = [
  // Сильнее всего в первый час, когда город пуст. Держится, если город остаётся маленьким.
  { id: 'burrow', name: 'Лаз', guild: 'smugglers', kind: 'house', rarity: 'copper', note: 2,
    text: 'Приносит {0.amount.per:coin} за каждые {0.amount.step} пустых участка города.',
    where: { text: 'Ставь куда угодно и береги пустые участки.', by: 'any', row: ['empty', 'self', 'empty'] },
    master: 'Добавляет {1.amount.per:chime} за каждые {1.amount.step} пустых участка.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], step: 4, count: { of: 'empty', in: 'all' } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, step: 4, count: { of: 'empty', in: 'all' } } } },
    ] },
  // Товар, который лавка не взяла, каждый полдень платит за хранение на полном звоне.
  { id: 'cache', name: 'Тайник', guild: 'smugglers', kind: 'house', rarity: 'copper', note: 0,
    text: 'Сохраняет на следующий ход до {1.amount:goodGen} и приносит {0.amount.per:coin} за каждый.',
    where: { text: 'Ставь куда угодно: он хранит непроданное.', by: 'any', row: ['self'] },
    master: 'И даёт {2.amount:coil}.',
    effects: [
      { when: 'noon', do: { type: 'coins', amount: { per: 3, count: { of: 'goods' }, max: [9, 18, 27] } } },
      { when: 'noon', do: { type: 'keep', amount: [3, 6, 9] } },
      { master: true, when: 'noon', do: { type: 'coils', amount: 1 } },
    ] },
  // Перед самым длинным пустым местом на круге.
  { id: 'ferry', name: 'Паром', guild: 'smugglers', kind: 'device', rarity: 'copper', note: 9,
    text: 'Переправляет стрелку через пустые секторы. Каждый пропущенный участок добавляет {1.amount.per:chime}.',
    where: { text: 'Ставь перед самым длинным пустым местом.', by: 'way', row: ['self', 'empty', 'empty', 'market'], vs: ['Перед зданиями', 'Перед пустым местом'], bad: ['self', 'house', 'house', 'market'] },
    master: '[[запуск|Запускает]] следующее здание.',
    effects: [
      { when: 'activate', do: { type: 'hand', move: 'leap' } },
      { when: 'hand', do: { type: 'chime', amount: { per: [0.1, 0.2, 0.3], count: { of: 'event' } } } },
      { master: true, when: 'activate', to: { area: 'next' }, do: { type: 'launch' } },
    ] },
  // Один в поле: четыре пустых участка поднимают цену хлеба с 7 до 11.
  { id: 'blackmarket', name: 'Чёрный рынок', guild: 'smugglers', kind: 'shop', rarity: 'copper', note: 5,
    text: 'Продаёт товар. Каждый пустой участок рядом поднимает цену на {0.extra.per:coin}.',
    where: { text: 'Ставь в конце круга, среди пустых участков.', by: 'near', row: ['empty', 'self', 'empty'], vs: ['Рядом со зданиями', 'Вдали от зданий'] },
    master: 'Даёт {1.amount:coil}, если рядом никого нет.',
    effects: [
      { when: 'activate', do: { type: 'sell', amount: [4, 8, 12], extra: { per: 1, count: { of: 'empty', in: 'near' } } } },
      { master: true, when: 'activate', limit: 1, if: [{ count: { of: 'buildings', in: { area: 'near' } }, max: 0 }], do: { type: 'coils', amount: 1 } },
    ] },
  { id: 'beacon', name: 'Сигнальный огонь', guild: 'smugglers', kind: 'bell', rarity: 'copper', note: 10,
    text: 'Добавляет {0.amount.per:chime} за каждый пустой участок рядом.',
    where: { text: 'Ставь в начале круга, среди пустых участков.', by: 'near', row: ['empty', 'self', 'empty'], vs: ['Рядом со зданиями', 'Вдали от зданий'] },
    master: 'Приносит {1.amount.per:coin} за каждый пустой сектор города.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: { per: [0.2, 0.3, 0.4], count: { of: 'empty', in: 'near' } } } },
      { master: true, when: 'activate', do: { type: 'coins', amount: { per: 2, count: { of: 'emptySectors' } } } },
    ] },
  { id: 'poacher', name: 'Браконьер', guild: 'smugglers', kind: 'house', rarity: 'copper', note: 3,
    text: 'Кладёт в [[корзина|корзину]] {0.amount.per:fish} за каждый пустой участок рядом.',
    where: { text: 'Ставь среди пустых участков, раньше рынка.', by: 'near', row: ['empty', 'self', 'empty'], vs: ['Рядом со зданиями', 'Вдали от зданий'] },
    master: 'Когда любая лавка продаёт товар, приносит {1.amount:coin}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'fish', amount: { per: [1, 2, 3], count: { of: 'empty', in: 'near' } } } },
      { master: true, when: 'sell', from: { area: 'all' }, do: { type: 'coins', amount: 6 } },
    ] },
  // Свой сектор целиком: дорогое место, зато два срабатывания без помощников.
  { id: 'lighthouse', name: 'Маяк', guild: 'smugglers', kind: 'house', rarity: 'silver', note: 11,
    text: 'Приносит {0.amount:coin}. Если он один в секторе, раз за ход [[запуск|запускает]] сам себя.',
    where: { text: 'Ставь один на весь сектор.', by: 'near', row: ['empty', 'self', 'empty'], vs: ['Сектор занят', 'Сектор пустой'] },
    master: '[[запуск|Запускает]] здание напротив.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [7, 14, 21] } },
      { when: 'activate', limit: 1, if: [{ count: { of: 'buildings', in: { area: 'sector' } }, max: 0 }], do: { type: 'launch' } },
      { master: true, when: 'activate', to: { area: 'opposite' }, do: { type: 'launch' } },
    ] },
  // Перед лавкой, когда в корзине один пирог и куча зерна.
  { id: 'fence', name: 'Перекупщик', guild: 'smugglers', kind: 'workshop', rarity: 'silver', note: 7,
    text: 'Подменяет до {0.amount} самых дешёвых товаров самым дорогим.',
    where: { text: 'Ставь после дорогого товара и перед рынком.', by: 'way', row: ['bakery', 'self', 'market'], vs: ['До пекарни', 'После пекарни'] },
    master: 'Каждая подмена приносит {1.amount.per:coin}.',
    effects: [
      { when: 'activate', do: { type: 'convert', goods: 'any', into: 'dearest', amount: [3, 5, 7] } },
      { master: true, when: 'convert', do: { type: 'coins', amount: { per: 4, count: { of: 'event' } } } },
    ] },
  // Пустая половина будит густую: весь сектор напротив срабатывает ещё раз.
  { id: 'passage', name: 'Потайной ход', guild: 'smugglers', kind: 'house', rarity: 'silver', note: 8,
    text: '[[запуск|Запускает]] весь сектор напротив и приносит {0.amount:coin}.',
    where: { text: 'Ставь напротив самого сильного сектора.', by: 'across', row: ['self', 'market'], vs: ['Рядом с сильным', 'Напротив сильного'] },
    master: 'Приносит {3.amount.per:coin} за каждый пустой участок рядом.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [3, 6, 9] } },
      { when: 'activate', to: { area: 'opposite' }, do: { type: 'launch' } },
      { when: 'activate', to: { area: 'across' }, do: { type: 'launch' } },
      { master: true, when: 'activate', do: { type: 'coins', amount: { per: 4, count: { of: 'empty', in: 'near' } } } },
    ] },
  // Город из шести секторов вместо двенадцати: каждый пустой сектор платит.
  { id: 'treasure', name: 'Остров сокровищ', guild: 'smugglers', kind: 'house', rarity: 'gold', note: 6,
    text: 'Приносит {0.amount.per:coin} за каждый пустой сектор города.',
    where: { text: 'Ставь куда угодно и береги пустые секторы.', by: 'any', row: ['empty', 'self', 'empty'] },
    master: 'И добавляет {1.amount.per:chime} за каждый пустой сектор.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [4, 7, 10], count: { of: 'emptySectors' } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'emptySectors' } } } },
    ] },
]
