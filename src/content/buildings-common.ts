import type { BuildingDef } from '../core/types.ts'

// Общие здания: 14. Выпадают в любом забеге и дают городу основу: товар, продажу, монеты, звон, витки, запуск.
// Строка над зданием отвечает на вопрос «когда оно лучшее». Если боты её не подтвердят, здание надо чинить.
export const common: readonly BuildingDef[] = [
  // Квартал: одинокий дом даёт 2 монеты, а среди трёх соседей 8. На нём игрок узнаёт, что такое соседи.
  { id: 'house', name: 'Доходный дом', guild: null, kind: 'house', rarity: 'copper', note: 2,
    text: 'Приносит {0.amount.base:coin} и ещё {0.amount.per} за каждый [[сосед|соседний]] дом.',
    master: 'Соседние лавки продают каждый товар на {1.amount.per:coin} дороже.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { base: [2, 4, 6], per: [2, 4, 6], count: { of: 'buildings', in: { area: 'near', kind: 'house' } } } } },
      { master: true, when: 'sell', from: { area: 'near' }, do: { type: 'coins', amount: { per: 1, count: { of: 'event' } } } },
    ] },
  // Конец любой цепочки товара. Чем позже стоит, тем больше звона собрал город.
  { id: 'market', name: 'Рынок', guild: null, kind: 'shop', rarity: 'copper', note: 5,
    text: 'Продаёт до {0.amount:goodGen}, начиная с самых дорогих.',
    master: 'Продаёт каждый товар на {1.amount.per:coin} дороже.',
    effects: [
      { when: 'activate', do: { type: 'sell', amount: [4, 8, 12] } },
      { master: true, when: 'sell', do: { type: 'coins', amount: { per: 1, count: { of: 'event' } } } },
    ] },
  // Товар для города без пекарей: кормит рынок, трактир и ярмарку с первого хода.
  { id: 'pier', name: 'Причал', guild: null, kind: 'house', rarity: 'copper', note: 0,
    text: 'Кладёт {0.amount:fish}.',
    master: 'Когда любая лавка продаёт товар, кладёт ещё {1.amount:fish}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'fish', amount: [2, 4, 6] } },
      { master: true, when: 'sell', from: { area: 'all' }, do: { type: 'put', good: 'fish', amount: 1 } },
    ] },
  // Простой звон для всех. Лучшая в начале круга, когда после неё стоит весь город.
  { id: 'chapel', name: 'Часовня', guild: null, kind: 'bell', rarity: 'copper', note: 10,
    text: 'Добавляет {0.amount:chime}.',
    master: 'Добавляет ещё {1.amount.per:chime} за каждый [[сосед|соседний]] дом.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: [0.5, 1, 1.5] } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'buildings', in: { area: 'near', kind: 'house' } } } } },
    ] },
  // Стоит перед рынком: корзина полна, а трактир её не тратит.
  { id: 'tavern', name: 'Трактир', guild: null, kind: 'house', rarity: 'copper', note: 4,
    text: 'Приносит {0.amount.per:coin} за каждый товар в корзине, но не больше {0.amount.max}.',
    master: 'Добавляет {1.amount.per:chime} за каждый вид товара в корзине.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], count: { of: 'goods' }, max: [10, 20, 30] } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.1, count: { of: 'goodKinds' } } } },
    ] },
  // Будит ранний колокол поздно или поздний рынок рано. Пара в одном кольце не расстаётся при повороте.
  { id: 'post', name: 'Почта', guild: null, kind: 'house', rarity: 'copper', note: 6,
    text: '{0.times:twice} [[запуск|запускает]] здание напротив.',
    master: 'Запускает и остальные здания сектора напротив.',
    effects: [
      { when: 'activate', to: { area: 'opposite' }, do: { type: 'launch', times: [1, 2, 2] } },
      { master: true, when: 'activate', to: { area: 'across' }, do: { type: 'launch' } },
    ] },
  // Пустой город первых ходов: 8 монет, если вокруг никого. Потом место можно отдать.
  { id: 'square', name: 'Сквер', guild: null, kind: 'garden', rarity: 'copper', note: 1,
    text: 'Приносит {0.amount.per:coin} за каждый пустой участок рядом.',
    master: 'Добавляет {1.amount.per:chime} за каждый пустой участок рядом.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [2, 3, 4], count: { of: 'empty', in: 'near' } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'empty', in: 'near' } } } },
    ] },
  // Поставленный рано, окупается шестернями: лишний виток каждый ход это шестерня в два часа.
  { id: 'keymaker', name: 'Ключник', guild: null, kind: 'house', rarity: 'copper', note: 7,
    text: 'Приносит {0.amount:coin} и раз за ход даёт {1.amount:coil}.',
    master: 'Приносит ещё {2.amount.per:coin} за каждый виток в запасе.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 4, 6] } },
      { when: 'activate', limit: 1, do: { type: 'coils', amount: [1, 2, 3] } },
      { master: true, when: 'activate', do: { type: 'coins', amount: { per: 1, count: { of: 'coils' } } } },
    ] },
  // Конец круга в городе, где много запусков: считает каждое срабатывание.
  { id: 'fountain', name: 'Фонтан', guild: null, kind: 'house', rarity: 'silver', note: 8,
    text: 'Приносит {0.amount.per:coin} за каждые {0.amount.step} срабатывания, которые были до него.',
    master: 'Добавляет {1.amount:chime}, если до него было {1.if.0.min:run} или больше.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], step: 3, count: { of: 'fired' } } } },
      { master: true, when: 'activate', if: [{ count: { of: 'fired' }, min: 20 }], do: { type: 'chime', amount: 1 } },
    ] },
  // Корзина, в которой всего понемногу: каждый новый вид товара приносит ещё 3 монеты.
  { id: 'fair', name: 'Ярмарка', guild: null, kind: 'shop', rarity: 'silver', note: 9,
    text: 'Приносит {1.amount.per:coin} за каждый вид товара в корзине и продаёт по {2.amount:pieceEach} каждого.',
    master: 'Сначала добавляет {0.amount.per:chime} за каждый вид товара.',
    effects: [
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'goodKinds' } } } },
      { when: 'activate', do: { type: 'coins', amount: { per: [3, 6, 9], count: { of: 'goodKinds' } } } },
      { when: 'activate', do: { type: 'sell', each: true, amount: [1, 2, 3] } },
    ] },
  // Закваска: оставь непроданной пару пирогов, и завтра их будет вдвое больше.
  { id: 'warehouse', name: 'Склад', guild: null, kind: 'house', rarity: 'silver', note: 3,
    text: 'В конце хода прячет до {1.amount:goodGen}, а в начале следующего возвращает вдвое больше.',
    master: 'В конце хода приносит {0.amount.per:coin} за каждый непроданный товар.',
    effects: [
      { master: true, when: 'noon', do: { type: 'coins', amount: { per: 2, count: { of: 'goods' } } } },
      { when: 'noon', do: { type: 'keep', amount: [2, 4, 6], times: 2 } },
    ] },
  // Одно выращенное здание третьего уровня рядом срабатывает лишний раз каждый оборот.
  { id: 'watchtower', name: 'Каланча', guild: null, kind: 'house', rarity: 'silver', note: 5,
    text: 'Приносит {0.amount:coin} и [[запуск|запускает]] [[сосед|соседа]] самого высокого уровня.',
    master: 'Запускает его дважды.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [1, 2, 3] } },
      { when: 'activate', to: { area: 'near', order: 'level', take: 1 }, do: { type: 'launch', times: [1, 1, 2] } },
    ] },
  // Пёстрое место: четыре соседа четырёх видов дают 12 монет без товара.
  { id: 'theatre', name: 'Театр', guild: null, kind: 'house', rarity: 'silver', note: 6,
    text: 'Приносит {0.amount.per:coin} за каждый вид зданий по [[сосед|соседству]].',
    master: 'Добавляет {1.amount.per:chime} за каждый вид зданий по соседству.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [2, 4, 6], count: { of: 'kinds', in: { area: 'near' } } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'kinds', in: { area: 'near' } } } } },
    ] },
  // Сразу после кондитерской: каждая копия это ещё один пирог.
  { id: 'booth', name: 'Балаган', guild: null, kind: 'house', rarity: 'silver', note: 9,
    text: 'Кладёт {0.amount:copy} самого дорогого товара из корзины.',
    master: '[[запуск|Запускает]] следующую лавку.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'dearest', amount: [1, 2, 3] } },
      { master: true, when: 'activate', to: { area: 'next', kind: 'shop' }, do: { type: 'launch' } },
    ] },
]
