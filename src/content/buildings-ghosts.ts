import type { BuildingDef } from '../core/types.ts'

// Призраки: снос это не потеря, а вклад. Город строят, сносят и строят заново, и каждое снесённое здание служит дальше.
export const ghosts: readonly BuildingDef[] = [
  // Чем дольше забег и чем смелее снос, тем больше доход.
  { id: 'crypt', name: 'Склеп', guild: 'ghosts', kind: 'house', rarity: 'copper', note: 0,
    text: 'Приносит {0.amount.base:coin} и ещё {0.amount.per} за каждое снесённое за забег здание.',
    where: { text: 'Ставь куда угодно: снос считается везде.', by: 'any', row: ['self'] },
    master: 'Добавляет {1.amount.per:chime} за каждые {1.amount.step} снесённых здания.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { base: [3, 6, 9], per: [1, 2, 3], count: { of: 'demolished' } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, step: 2, count: { of: 'demolished' } } } },
    ] },
  // Без него снесённое просто исчезает. Один сторож нужен каждому городу призраков.
  { id: 'keeper', name: 'Сторожка', guild: 'ghosts', kind: 'house', rarity: 'copper', note: 3,
    text: 'Приносит {0.amount:coin}. На месте снесённого здания встаёт [[привидение]] того же уровня.',
    where: { text: 'Ставь куда угодно: она сторожит весь город.', by: 'any', row: ['self'] },
    master: 'Каждый снос даёт {2.amount:coil}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 4, 6] } },
      { when: 'demolish', from: { area: 'all' }, do: { type: 'haunt', building: 'ghost' } },
      { master: true, when: 'demolish', from: { area: 'all' }, do: { type: 'coils', amount: 2 } },
    ] },
  { id: 'knell', name: 'Погребальный колокол', guild: 'ghosts', kind: 'bell', rarity: 'copper', note: 10,
    text: 'Добавляет {0.amount.base:chime} и ещё {0.amount.per} за каждое снесённое здание.',
    where: { text: 'Ставь в начале круга, раньше лавок.', by: 'way', row: ['self', 'shop'], vs: ['После лавок', 'До лавок'] },
    master: '[[запуск|Запускает]] одно [[привидение]].',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: { base: [0.2, 0.4, 0.6], per: 0.1, count: { of: 'demolished' }, max: [1, 1.6, 2.2] } } },
      { master: true, when: 'activate', to: { area: 'all', id: 'ghost', take: 1 }, do: { type: 'launch' } },
    ] },
  // Сносить рядом с ним выгоднее взрослые здания: растёт сразу на весь уровень.
  { id: 'ruin', name: 'Заброшенный дом', guild: 'ghosts', kind: 'house', rarity: 'copper', note: 5,
    text: 'Приносит {0.amount.base:coin}. Когда сносят здание, [[рост|растёт]] на {1.amount}.',
    growth: 'Приносит ещё {0.amount.per} за каждую единицу [[рост|роста]].',
    where: { text: 'Ставь куда угодно, но пораньше в забеге.', by: 'any', row: ['self'] },
    master: 'Каждый ход растёт ещё на 1.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { base: [2, 4, 6], per: [1, 2, 3], count: { of: 'growth', in: { area: 'self' } } } } },
      { when: 'demolish', from: { area: 'all' }, do: { type: 'grow', amount: 2 } },
      { master: true, when: 'noon', do: { type: 'grow', amount: 1 } },
    ] },
  // Снос перестаёт стоить витков и начинает их приносить.
  { id: 'ragman', name: 'Старьёвщик', guild: 'ghosts', kind: 'shop', rarity: 'copper', note: 6,
    text: 'Продаёт товар из [[корзина|корзины]]. Каждый снос даёт {1.amount:coil}.',
    where: { text: 'Ставь в конце круга, вместо рынка.', by: 'way', row: ['field', 'self'], vs: ['В начале круга', 'В конце круга'] },
    master: 'Продаёт каждый товар на {2.amount.per:coin} дороже.',
    effects: [
      { when: 'activate', do: { type: 'sell', amount: [4, 8, 12] } },
      { when: 'demolish', from: { area: 'all' }, do: { type: 'coils', amount: 2 } },
      { master: true, when: 'sell', do: { type: 'coins', amount: { per: 2, count: { of: 'event' } } } },
    ] },
  { id: 'seance', name: 'Сеанс', guild: 'ghosts', kind: 'house', rarity: 'copper', note: 8,
    text: 'Приносит {0.amount.per:coin} за каждое [[привидение]] в городе.',
    where: { text: 'Ставь куда угодно: привидения считаются везде.', by: 'any', row: ['ghost', 'self', 'ghost'] },
    master: 'Добавляет {1.amount.per:chime} за каждое привидение.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [3, 6, 9], count: { of: 'buildings', in: { area: 'all', id: 'ghost' } } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'buildings', in: { area: 'all', id: 'ghost' } } } } },
    ] },
  { id: 'medium', name: 'Медиум', guild: 'ghosts', kind: 'house', rarity: 'silver', note: 11,
    text: '[[запуск|Запускает]] все [[привидение|привидения]] города.',
    where: { text: 'Ставь куда угодно: он зовёт привидения отовсюду.', by: 'any', row: ['ghost', 'self', 'ghost'] },
    master: 'Каждое срабатывание привидения приносит ещё {1.amount:coin}.',
    effects: [
      { when: 'activate', to: { area: 'all', id: 'ghost' }, do: { type: 'launch' } },
      { master: true, when: 'activate', from: { area: 'all', id: 'ghost' }, do: { type: 'coins', amount: 4 } },
      { when: 'activate', do: { type: 'coins', amount: [2, 5, 8] } },
    ] },
  // Привидения без сноса: сами приходят на пустые участки рядом.
  { id: 'mistgarden', name: 'Туманный сад', guild: 'ghosts', kind: 'garden', rarity: 'silver', note: 2,
    text: 'Раз в {0.if.0.multiple:revolution} зовёт [[привидение]] на пустой участок рядом.',
    where: { text: 'Ставь рядом с пустыми участками.', by: 'near', row: ['empty', 'self', 'empty'], vs: ['Рядом со зданиями', 'Вдали от зданий'] },
    master: '[[сосед|Соседние]] привидения добавляют {1.amount:chime}.',
    effects: [
      { when: 'noon', if: [{ count: { of: 'revolution' }, multiple: [3, 2, 1] }], do: { type: 'sprout', building: 'ghost' } },
      { master: true, when: 'activate', from: { area: 'near', id: 'ghost' }, do: { type: 'chime', amount: 0.3 } },
      { when: 'activate', do: { type: 'coins', amount: [3, 6, 9] } },
    ] },
  // Снеси дорогое, и всё, что вокруг галереи, вырастет: лучшая в конце забега.
  { id: 'gallery', name: 'Галерея предков', guild: 'ghosts', kind: 'house', rarity: 'silver', note: 9,
    text: 'Приносит {0.amount.per:coin} за каждый уровень [[привидение|привидений]] города.',
    where: { text: 'Ставь куда угодно: привидения считаются везде.', by: 'any', row: ['ghost', 'self', 'ghost'] },
    master: 'Когда сносят здание, улучшает одного [[сосед|соседа]].',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [2, 4, 6], count: { of: 'levels', in: { area: 'all', id: 'ghost' } } } } },
      { master: true, when: 'demolish', from: { area: 'all' }, limit: 1, to: { area: 'near', maxLevel: 2, take: 1 }, do: { type: 'level' } },
    ] },
  { id: 'ghostball', name: 'Бал привидений', guild: 'ghosts', kind: 'house', rarity: 'gold', note: 12,
    text: 'Когда стрелка касается [[привидение|привидения]], оно срабатывает {0.times:runsWord}.',
    where: { text: 'Ставь куда угодно: он слышит все привидения.', by: 'any', row: ['ghost', 'self', 'ghost'] },
    master: 'И каждое привидение добавляет {1.amount:chime}.',
    effects: [
      { when: 'activate', by: 'hand', from: { area: 'all', id: 'ghost' }, to: { area: 'source' }, do: { type: 'launch', times: [1, 2, 2] } },
      { master: true, when: 'activate', from: { area: 'all', id: 'ghost' }, do: { type: 'chime', amount: 0.2 } },
      { when: 'activate', do: { type: 'coins', amount: [4, 8, 12] } },
    ] },
  // Встаёт на месте снесённого или приходит из тумана.
  { id: 'ghost', name: 'Привидение', guild: 'ghosts', kind: 'house', rarity: 'copper', note: 13, token: true,
    text: 'Приносит {0.amount:coin}. На его месте можно строить без сноса.',
    master: '',
    effects: [{ when: 'activate', do: { type: 'coins', amount: [4, 8, 14] } }] },
]
