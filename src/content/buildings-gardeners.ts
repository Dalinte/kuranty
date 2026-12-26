import type { BuildingDef } from '../core/types.ts'

// Садовники: рост. Медленно начинают, зато каждый полдень город становится сильнее без новых зданий.
export const gardeners: readonly BuildingDef[] = [
  // Посаженный в первом часу к шестому приносит как шесть домов.
  { id: 'bed', name: 'Огород', guild: 'gardeners', kind: 'garden', rarity: 'copper', note: 1,
    text: 'Приносит {0.amount.base:coin} и ещё {0.amount.per} за каждые {0.amount.step} единицы [[рост|роста]].',
    master: 'В полдень растёт ещё на {1.amount}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { base: [3, 6, 9], per: [1, 2, 3], step: 3, count: { of: 'growth', in: { area: 'self' } } } } },
      { master: true, when: 'noon', do: { type: 'grow', amount: 1 } },
    ] },
  // Товар, который растёт сам: кормит рынок, трактир, амбар и кондитерскую мастера.
  { id: 'appletree', name: 'Яблоня', guild: 'gardeners', kind: 'garden', rarity: 'copper', note: 3,
    text: 'Кладёт {0.amount.base:apple} и ещё {0.amount.per} за каждые {0.amount.step} единицы [[рост|роста]].',
    master: 'Когда срабатывает [[сосед|соседний]] дом, кладёт ещё {1.amount:apple}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'apple', amount: { base: [1, 2, 3], per: [1, 2, 3], step: 3, count: { of: 'growth', in: { area: 'self' } } } } },
      { master: true, when: 'activate', from: { area: 'near', kind: 'house' }, do: { type: 'put', good: 'apple', amount: 2 } },
    ] },
  // Сразу сильна среди садов: четыре соседа дают 16 монет без ожидания. Поля тоже считаются.
  { id: 'apiary', name: 'Пасека', guild: 'gardeners', kind: 'house', rarity: 'copper', note: 5,
    text: 'Кладёт {0.amount.per:honey} за каждый [[сосед|соседний]] сад.',
    master: 'В полдень соседние сады [[рост|растут]] ещё на {1.amount}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'honey', amount: { per: [1, 2, 3], count: { of: 'buildings', in: { area: 'near', kind: 'garden' } } } } },
      { master: true, when: 'noon', to: { area: 'near', kind: 'garden' }, do: { type: 'grow', amount: 1 } },
    ] },
  // Чем раньше поставлена, тем больше успеет налить. С повторами стрелки поливает по два раза.
  { id: 'watertower', name: 'Водокачка', guild: 'gardeners', kind: 'house', rarity: 'copper', note: 4,
    text: 'Раз за оборот поливает [[сосед|соседние]] сады: они [[рост|растут]] на {0.amount}.',
    master: 'Поливает и остальные сады своего кольца.',
    effects: [
      { when: 'activate', limit: 1, to: { area: 'near', kind: 'garden' }, do: { type: 'grow', amount: [1, 2, 3] } },
      { master: true, when: 'activate', limit: 1, to: { area: 'ring', kind: 'garden' }, do: { type: 'grow', amount: 1 } },
    ] },
  // Город, который кладёт больше, чем продаёт: лишнее не пропадает.
  { id: 'compost', name: 'Компост', guild: 'gardeners', kind: 'house', rarity: 'copper', note: 2,
    text: 'В полдень съедает до {1.pay.amount:goodGen}. За каждые {1.amount.step} [[сосед|соседние]] сады [[рост|растут]] на {1.amount.per}.',
    master: 'Сначала приносит {0.amount.per:coin} за каждый непроданный товар.',
    effects: [
      { master: true, when: 'noon', do: { type: 'coins', amount: { per: 1, count: { of: 'goods' } } } },
      { when: 'noon', pay: { goods: 'any', amount: [4, 8, 12] }, to: { area: 'near', kind: 'garden' }, do: { type: 'grow', amount: { per: 1, step: 2, count: { of: 'paid' } } } },
    ] },
  // Угол, где ничего не успели построить: побеги бесплатны и считаются садами.
  { id: 'ivy', name: 'Плющ', guild: 'gardeners', kind: 'garden', rarity: 'copper', note: 0,
    text: 'Приносит {0.amount.per:coin} за каждый [[сосед|соседний]] сад. Раз в {1.if.0.multiple:revolution} пускает побег на пустой участок рядом.',
    master: 'Каждый побег приносит ещё {2.amount:coin}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], count: { of: 'buildings', in: { area: 'near', kind: 'garden' } } } } },
      { when: 'noon', if: [{ count: { of: 'revolution' }, multiple: 2 }], do: { type: 'sprout', building: 'sprout' } },
      { master: true, when: 'activate', from: { area: 'all', id: 'sprout' }, do: { type: 'coins', amount: 2 } },
    ] },
  // Четыре взрослых сада вокруг: город получает второй урожай.
  { id: 'greenhouse', name: 'Теплица', guild: 'gardeners', kind: 'house', rarity: 'silver', note: 8,
    text: 'Приносит {0.amount:coin} и [[запуск|запускает]] [[сосед|соседние]] сады.',
    master: 'Запущенные ею сады [[рост|растут]] на {2.amount}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 4, 6] } },
      { when: 'activate', to: { area: 'near', kind: 'garden' }, do: { type: 'launch' } },
      { master: true, when: 'activate', to: { area: 'near', kind: 'garden' }, do: { type: 'grow', amount: 1 } },
    ] },
  // Свой звон садовников: через десять оборотов стоит двух часовен.
  { id: 'oak', name: 'Старый дуб', guild: 'gardeners', kind: 'garden', rarity: 'silver', note: 6,
    text: 'Добавляет {0.amount.per:chime} за каждую единицу [[рост|роста]], но не больше {0.amount.max}.',
    master: 'Когда срабатывает [[сосед|соседний]] дом, приносит {1.amount:coin}.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: { per: [0.1, 0.2, 0.3], count: { of: 'growth', in: { area: 'self' } }, max: [1.2, 2, 3] } } },
      { master: true, when: 'activate', from: { area: 'near', kind: 'house' }, do: { type: 'coins', amount: 5 } },
    ] },
  // Трамплин, хромая стрелка, отстающие часы: сады под паром догоняют остальных.
  { id: 'scarecrow', name: 'Пугало', guild: 'gardeners', kind: 'house', rarity: 'silver', note: 7,
    text: 'В полдень сады, которые не сработали за оборот, [[рост|растут]] ещё на {1.amount}.',
    master: 'И каждый такой сад приносит {0.amount.per:coin}.',
    effects: [
      { master: true, when: 'noon', do: { type: 'coins', amount: { per: 5, count: { of: 'buildings', in: { area: 'all', kind: 'garden', idle: true } } } } },
      { when: 'noon', to: { area: 'all', kind: 'garden', idle: true }, do: { type: 'grow', amount: [2, 3, 4] } },
    ] },
  // Последний час большого сада: восемь садов по двенадцать ростов дают сто монет до звона.
  { id: 'flowershow', name: 'Выставка цветов', guild: 'gardeners', kind: 'house', rarity: 'gold', note: 9,
    text: 'Приносит {0.amount.per:coin} за каждые {0.amount.step} единицы [[рост|роста]] всех садов города.',
    master: 'Добавляет {1.amount.per:chime} за каждый сад города.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [1, 2, 3], step: 3, count: { of: 'growth', in: { area: 'all', kind: 'garden' } } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.1, count: { of: 'buildings', in: { area: 'all', kind: 'garden' } } } } },
    ] },
  // Побег не выпадает на выбор, его пускает плющ.
  { id: 'sprout', name: 'Побег', guild: 'gardeners', kind: 'garden', rarity: 'copper', note: 0, token: true,
    text: 'Приносит {0.amount:coin}. На его месте можно строить без сноса.',
    master: '',
    effects: [{ when: 'activate', do: { type: 'coins', amount: 1 } }] },
]
