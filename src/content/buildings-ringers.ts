import type { BuildingDef } from '../core/types.ts'

// Звонари: звон и повторный запуск. Сами приносят мало монет, зато умножают чужие. Ищут напарника с доходом.
export const ringers: readonly BuildingDef[] = [
  // Последний колокол в ряду: каждый, кто прозвонил раньше, делает её громче.
  { id: 'belfry', name: 'Звонница', guild: 'ringers', kind: 'bell', rarity: 'copper', note: 11,
    text: 'Добавляет {0.amount.base:chime} и ещё {0.amount.per} за каждый удар колоколов, которые звонили до неё.',
    where: { text: 'Ставь после других колоколов, но раньше рынка.', by: 'way', row: ['bell', 'self', 'market'], vs: ['До колоколов', 'После колоколов'] },
    master: '[[запуск|Запускает]] следующий колокол.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: { base: [0.2, 0.4, 0.6], per: 0.1, count: { of: 'fired', kind: 'bell' }, max: [0.8, 1.3, 1.8] } } },
      { master: true, when: 'activate', to: { area: 'next', kind: 'bell' }, do: { type: 'launch' } },
    ] },
  // Середина плотного города: четыре соседа дают 0,8 звона.
  { id: 'jingles', name: 'Бубенцы', guild: 'ringers', kind: 'bell', rarity: 'copper', note: 13,
    text: 'Добавляют {0.amount.per:chime} за каждого [[сосед|соседа]].',
    where: { text: 'Ставь туда, где больше всего соседей.', by: 'near', row: ['house', 'self', 'market'], vs: ['Соседей мало', 'Соседей много'], bad: ['empty', 'self', 'empty'] },
    master: 'Когда срабатывает сосед, добавляют ещё {1.amount:chime}.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: { per: [0.2, 0.3, 0.4], count: { of: 'buildings', in: { area: 'near' } } } } },
      { master: true, when: 'activate', from: { area: 'near' }, do: { type: 'chime', amount: 0.1 } },
    ] },
  // Перед самым сильным зданием города: оно сработает дважды.
  { id: 'alarm', name: 'Набат', guild: 'ringers', kind: 'bell', rarity: 'copper', note: 10,
    text: 'Добавляет {0.amount:chime} и [[запуск|запускает]] следующее здание.',
    where: { text: 'Ставь прямо перед самым сильным зданием.', by: 'way', row: ['self', 'market'], vs: ['После сильного', 'Перед сильным'] },
    master: 'Приносит {2.amount.per:coin} за каждую целую единицу [[звон|звона]].',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: [0.2, 0.5, 0.8] } },
      { when: 'activate', to: { area: 'next' }, do: { type: 'launch' } },
      { master: true, when: 'activate', do: { type: 'coins', amount: { per: 2, count: { of: 'chime' } } } },
    ] },
  // Доход звонарей: стоят где угодно и поют на каждый удар.
  { id: 'choir', name: 'Певчие', guild: 'ringers', kind: 'house', rarity: 'copper', note: 7,
    text: 'Приносят {0.amount:coin}, когда звонит любой колокол.',
    where: { text: 'Ставь в конце круга: колокола слышно отовсюду.', by: 'way', row: ['bell', 'bell', 'self'], vs: ['В начале круга', 'В конце круга'] },
    master: 'Каждое пятое срабатывание колоколов за ход добавляет {1.amount:chime}.',
    effects: [
      { when: 'activate', from: { area: 'all', kind: 'bell' }, do: { type: 'coins', amount: [1, 2, 3] } },
      { master: true, when: 'activate', from: { area: 'all', kind: 'bell' }, every: 5, do: { type: 'chime', amount: 0.5 } },
    ] },
  // Первый сектор: вдвое сильнее часовни, пока молчат остальные колокола.
  { id: 'cloister', name: 'Обитель', guild: 'ringers', kind: 'bell', rarity: 'copper', note: 12,
    text: 'Добавляет {0.amount:chime}, если до неё не звонил ни один колокол.',
    where: { text: 'Ставь раньше всех колоколов, иначе она промолчит.', by: 'way', row: ['self', 'bell', 'market'], vs: ['После колоколов', 'До колоколов'], bad: ['bell', 'self', 'market'] },
    master: 'В конце хода даёт {1.amount:coil}, если остальные колокола молчали.',
    effects: [
      { when: 'activate', if: [{ count: { of: 'fired', kind: 'bell' }, max: 0 }], do: { type: 'chime', amount: [1, 2, 3] } },
      { master: true, when: 'noon', if: [{ count: { of: 'fired', kind: 'bell' }, max: 1 }], do: { type: 'coils', amount: 2 } },
    ] },
  // Сразу после дорогого здания: повторяет рынок, печь или большой колокол.
  { id: 'echo', name: 'Эхо', guild: 'ringers', kind: 'house', rarity: 'silver', note: 9,
    text: 'Приносит {0.amount:coin} и [[запуск|запускает]] здание, которое сработало перед ним.',
    where: { text: 'Ставь сразу после самого сильного здания.', by: 'way', row: ['market', 'self'], vs: ['Перед сильным', 'После сильного'] },
    master: 'Каждое запущенное здание добавляет {2.amount:chime}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 7, 12] } },
      { when: 'activate', to: { area: 'prev' }, do: { type: 'launch' } },
      { master: true, when: 'activate', by: 'launch', from: { area: 'all' }, do: { type: 'chime', amount: 0.1 } },
    ] },
  // Конец круга при большом звоне: звон считается дважды, и доход растёт как квадрат.
  { id: 'ringerhouse', name: 'Дом звонаря', guild: 'ringers', kind: 'house', rarity: 'silver', note: 6,
    text: 'Приносит {0.amount.per:coin} за каждую целую единицу [[звон|звона]].',
    where: { text: 'Ставь в конце круга, после всех колоколов.', by: 'way', row: ['bell', 'bell', 'self'], vs: ['До колоколов', 'После колоколов'] },
    master: 'Раз за ход даёт {1.amount:coil}, если звон не ниже ×{1.if.0.min}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], count: { of: 'chime' }, max: [8, 16, 24] } } },
      { master: true, when: 'activate', limit: 1, if: [{ count: { of: 'chime' }, min: 5 }], do: { type: 'coils', amount: 2 } },
    ] },
  // Рядом с двумя-тремя колоколами, когда в корзине лежит дешёвый товар: каждый удар превращает его в звон.
  { id: 'foundry', name: 'Литейная', guild: 'ringers', kind: 'workshop', rarity: 'silver', note: 3,
    text: 'Когда звонит [[сосед|соседний]] колокол, переплавляет {0.pay.amount:good} и добавляет {0.amount:chime}.',
    where: { text: 'Ставь вплотную к колоколам.', by: 'near', row: ['bell', 'self', 'bell'], vs: ['Вдали от колоколов', 'Рядом с колоколами'] },
    master: 'И каждый раз приносит {1.amount:coin}.',
    effects: [
      { when: 'activate', from: { area: 'near', kind: 'bell' }, pay: { goods: 'any', amount: 1 }, do: { type: 'chime', amount: [0.3, 0.5, 0.7] } },
      { master: true, when: 'activate', from: { area: 'near', kind: 'bell' }, do: { type: 'coins', amount: 4 } },
    ] },
  // Сердце перезвона: стоит между тремя колоколами и бьёт в каждый.
  { id: 'carillon', name: 'Карильон', guild: 'ringers', kind: 'bell', rarity: 'silver', note: 14,
    text: 'Добавляет {0.amount:chime} и [[запуск|запускает]] [[сосед|соседние]] колокола.',
    where: { text: 'Ставь вплотную к другим колоколам.', by: 'near', row: ['bell', 'self', 'bell'], vs: ['Вдали от колоколов', 'Рядом с колоколами'] },
    master: 'Запускает и остальных соседей.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: [0.2, 0.4, 0.6] } },
      { when: 'activate', to: { area: 'near', kind: 'bell' }, do: { type: 'launch' } },
      { master: true, when: 'activate', to: { area: 'near', kind: ['garden', 'workshop', 'shop', 'device', 'house'] }, do: { type: 'launch' } },
    ] },
  // После всех колоколов и перед всеми лавками.
  { id: 'greatbell', name: 'Царь-колокол', guild: 'ringers', kind: 'bell', rarity: 'gold', note: 5,
    text: 'Раз за ход умножает накопленный [[звон]] на {0.amount}.',
    where: { text: 'Ставь после всех колоколов, но раньше лавок.', by: 'way', row: ['bell', 'self', 'shop'], vs: ['До колоколов', 'После колоколов'] },
    master: '[[запуск|Запускает]] [[сосед|соседние]] колокола.',
    effects: [
      { when: 'activate', limit: 1, do: { type: 'chimeTimes', amount: [1.4, 1.7, 2] } },
      { master: true, when: 'activate', limit: 1, to: { area: 'near', kind: 'bell' }, do: { type: 'launch' } },
    ] },
]
