import type { BuildingDef } from '../core/types.ts'

// Общие здания: 14. Выпадают в любом забеге и дают городу основу: товар, продажу, монеты, звон, витки, запуск.
// Строка над зданием отвечает на вопрос «когда оно лучшее». Если боты её не подтвердят, здание надо чинить.
export const common: readonly BuildingDef[] = [
  // Квартал: одинокий дом даёт 2 монеты, а среди трёх соседей 8. На нём игрок узнаёт, что такое соседи.
  { id: 'house', name: 'Доходный дом', guild: null, kind: 'house', rarity: 'copper', note: 2,
    text: 'Приносит {0.amount.base:coin} и ещё {0.amount.per} за каждый [[сосед|соседний]] дом.',
    where: { text: 'Ставь вплотную к другим домам.', by: 'near', row: ['house', 'self', 'house'], vs: ['Вдали от домов', 'Рядом с домами'] },
    master: 'Соседние лавки продают каждый товар на {1.amount.per:coin} дороже.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { base: [2, 4, 6], per: [2, 4, 6], count: { of: 'buildings', in: { area: 'near', kind: 'house' } } } } },
      { master: true, when: 'sell', from: { area: 'near' }, do: { type: 'coins', amount: { per: 1, count: { of: 'event' } } } },
    ] },
  // Конец любой цепочки товара. Чем позже стоит, тем больше звона собрал город.
  { id: 'market', name: 'Рынок', guild: null, kind: 'shop', rarity: 'copper', note: 5,
    text: 'Продаёт товар из [[корзина|корзины]], начиная с самого дорогого.',
    where: { text: 'Ставь в конце круга, когда корзина полная.', by: 'way', row: ['field', 'mill', 'self'], vs: ['В начале круга', 'В конце круга'] },
    master: 'Продаёт каждый товар на {1.amount.per:coin} дороже.',
    effects: [
      { when: 'activate', do: { type: 'sell', amount: [4, 8, 12] } },
      { master: true, when: 'sell', do: { type: 'coins', amount: { per: 1, count: { of: 'event' } } } },
    ] },
  // Товар для города без пекарей: кормит рынок, трактир и ярмарку с первого хода.
  { id: 'pier', name: 'Причал', guild: null, kind: 'house', rarity: 'copper', note: 0,
    text: 'Кладёт в [[корзина|корзину]] {0.amount:fish}.',
    where: { text: 'Ставь раньше рынка.', by: 'way', row: ['self', 'market'], vs: ['После рынка', 'До рынка'] },
    master: 'Когда любая лавка продаёт товар, кладёт ещё {1.amount:fish}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'fish', amount: [2, 4, 6] } },
      { master: true, when: 'sell', from: { area: 'all' }, do: { type: 'put', good: 'fish', amount: 1 } },
    ] },
  // Простой звон для всех. Лучшая в начале круга, когда после неё стоит весь город.
  { id: 'chapel', name: 'Часовня', guild: null, kind: 'bell', rarity: 'copper', note: 10,
    text: 'Добавляет {0.amount:chime}: все монеты после неё дороже.',
    where: { text: 'Ставь в начале круга, раньше рынка.', by: 'way', row: ['self', 'house', 'market'], vs: ['После рынка', 'До рынка'] },
    master: 'Добавляет ещё {1.amount.per:chime} за каждый [[сосед|соседний]] дом.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: [0.5, 1, 1.5] } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'buildings', in: { area: 'near', kind: 'house' } } } } },
    ] },
  // Стоит перед рынком: корзина полна, а трактир её не тратит.
  { id: 'tavern', name: 'Трактир', guild: null, kind: 'house', rarity: 'copper', note: 4,
    text: 'Приносит {0.amount.per:coin} за каждый товар, который едет в [[корзина|корзине]]. Товар остаётся в ней.',
    where: { text: 'Ставь прямо перед рынком, пока корзина полная.', by: 'way', row: ['bakery', 'self', 'market'], vs: ['Корзина пустая', 'Корзина полная'] },
    master: 'Добавляет {1.amount.per:chime} за каждый вид товара в корзине.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], count: { of: 'goods' }, max: [10, 20, 30] } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.1, count: { of: 'goodKinds' } } } },
    ] },
  // Будит ранний колокол поздно или поздний рынок рано. Поворот города пару не разлучает.
  { id: 'post', name: 'Почта', guild: null, kind: 'house', rarity: 'copper', note: 6,
    text: 'Приносит {0.amount:coin} и [[запуск|запускает]] здание напротив.',
    where: { text: 'Ставь напротив часовни, но раньше рынка.', by: 'across', row: ['self', 'chapel'], vs: ['Напротив рынка', 'Напротив часовни'], bad: ['self', 'market'] },
    master: 'Запускает и остальные здания сектора напротив.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [1, 5, 9] } },
      { when: 'activate', to: { area: 'opposite' }, do: { type: 'launch' } },
      { master: true, when: 'activate', to: { area: 'across' }, do: { type: 'launch' } },
    ] },
  // Пустой город первых ходов: 8 монет, если вокруг никого. Потом место можно отдать.
  { id: 'square', name: 'Сквер', guild: null, kind: 'garden', rarity: 'copper', note: 1,
    text: 'Приносит {0.amount.per:coin} за каждый пустой участок рядом.',
    where: { text: 'Ставь подальше от других зданий.', by: 'near', row: ['empty', 'self', 'empty'], vs: ['Рядом со зданиями', 'Вдали от зданий'] },
    master: 'Добавляет {1.amount.per:chime} за каждый пустой участок рядом.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [2, 3, 4], count: { of: 'empty', in: 'near' } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'empty', in: 'near' } } } },
    ] },
  // Поставленный рано, окупается шестернями: лишний виток каждый ход это шестерня в два часа.
  { id: 'keymaker', name: 'Ключник', guild: null, kind: 'house', rarity: 'copper', note: 7,
    text: 'Приносит {0.amount:coin} и раз за ход даёт {1.amount:coil}.',
    where: { text: 'Ставь куда угодно, но пораньше: витки копятся.', by: 'any', row: ['self'] },
    master: 'Приносит ещё {2.amount.per:coin} за каждый виток в запасе.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 4, 6] } },
      { when: 'activate', limit: 1, do: { type: 'coils', amount: [1, 2, 3] } },
      { master: true, when: 'activate', do: { type: 'coins', amount: { per: 1, count: { of: 'coils' } } } },
    ] },
  // Конец круга в городе, где много запусков: считает каждое срабатывание.
  { id: 'fountain', name: 'Фонтан', guild: null, kind: 'house', rarity: 'silver', note: 8,
    text: 'Приносит {0.amount.per:coin} за каждые {0.amount.step} срабатывания, которые были до него.',
    where: { text: 'Ставь в самом конце круга.', by: 'way', row: ['house', 'chapel', 'self'], vs: ['В начале круга', 'В конце круга'] },
    master: 'Добавляет {1.amount:chime}, если до него было {1.if.0.min:run} или больше.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], step: 3, count: { of: 'fired' } } } },
      { master: true, when: 'activate', if: [{ count: { of: 'fired' }, min: 20 }], do: { type: 'chime', amount: 1 } },
    ] },
  // Корзина, в которой всего понемногу: каждый новый вид товара приносит ещё 3 монеты.
  { id: 'fair', name: 'Ярмарка', guild: null, kind: 'shop', rarity: 'silver', note: 9,
    text: 'Приносит {1.amount.per:coin} за каждый вид товара в [[корзина|корзине]] и продаёт по {2.amount:pieceEach} каждого.',
    where: { text: 'Ставь после зданий с разным товаром.', by: 'way', row: ['field', 'pier', 'self'], vs: ['Один товар', 'Разный товар'], bad: ['field', 'field', 'self'] },
    master: 'Сначала добавляет {0.amount.per:chime} за каждый вид товара.',
    effects: [
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'goodKinds' } } } },
      { when: 'activate', do: { type: 'coins', amount: { per: [3, 6, 9], count: { of: 'goodKinds' } } } },
      { when: 'activate', do: { type: 'sell', each: true, amount: [1, 2, 3] } },
    ] },
  // Закваска: оставь непроданной пару пирогов, и завтра их будет вдвое больше.
  { id: 'warehouse', name: 'Склад', guild: null, kind: 'house', rarity: 'silver', note: 3,
    text: 'В конце хода прячет до {1.amount:goodGen}, а в начале следующего возвращает вдвое больше.',
    where: { text: 'Ставь куда угодно: он прячет непроданное.', by: 'any', row: ['self'] },
    master: 'В конце хода приносит {0.amount.per:coin} за каждый непроданный товар.',
    effects: [
      { master: true, when: 'noon', do: { type: 'coins', amount: { per: 2, count: { of: 'goods' } } } },
      { when: 'noon', do: { type: 'keep', amount: [2, 4, 6], times: 2 } },
    ] },
  // Одно выращенное здание третьего уровня рядом срабатывает лишний раз каждый оборот.
  { id: 'watchtower', name: 'Каланча', guild: null, kind: 'house', rarity: 'silver', note: 5,
    text: 'Приносит {0.amount:coin} и [[запуск|запускает]] [[сосед|соседа]] самого высокого уровня.',
    where: { text: 'Ставь вплотную к самому сильному зданию.', by: 'near', row: ['self', 'market'], vs: ['Вдали от сильных', 'Рядом с сильным'] },
    master: 'И добавляет {2.amount:chime}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [1, 5, 9] } },
      { when: 'activate', to: { area: 'near', order: 'level', take: 1 }, do: { type: 'launch' } },
      { master: true, when: 'activate', do: { type: 'chime', amount: 0.4 } },
    ] },
  // Пёстрое место: четыре соседа четырёх видов дают 12 монет без товара.
  { id: 'theatre', name: 'Театр', guild: null, kind: 'house', rarity: 'silver', note: 6,
    text: 'Приносит {0.amount.per:coin} за каждый вид зданий по [[сосед|соседству]].',
    where: { text: 'Ставь между зданиями разных видов.', by: 'near', row: ['house', 'self', 'market'], vs: ['Соседи одинаковые', 'Соседи разные'], bad: ['house', 'self', 'house'] },
    master: 'Добавляет {1.amount.per:chime} за каждый вид зданий по соседству.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [2, 4, 6], count: { of: 'kinds', in: { area: 'near' } } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.2, count: { of: 'kinds', in: { area: 'near' } } } } },
    ] },
  // Сразу после кондитерской: каждая копия это ещё один пирог.
  { id: 'booth', name: 'Балаган', guild: null, kind: 'house', rarity: 'silver', note: 9,
    text: 'Кладёт {0.amount:copy} самого дорогого товара из [[корзина|корзины]].',
    where: { text: 'Ставь сразу после самого дорогого товара.', by: 'way', row: ['bakery', 'self', 'market'], vs: ['До пекарни', 'После пекарни'] },
    master: '[[запуск|Запускает]] следующую лавку.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'dearest', amount: [1, 2, 3] } },
      { master: true, when: 'activate', to: { area: 'next', kind: 'shop' }, do: { type: 'launch' } },
    ] },
]
