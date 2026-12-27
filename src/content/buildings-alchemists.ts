import type { BuildingDef } from '../core/types.ts'

// Алхимики: дешёвое становится дорогим. Меняют товар, цены и сами здания. Долгая игра: каждый уровень соседа им в плюс.
export const alchemists: readonly BuildingDef[] = [
  // Дешёвое сырьё, которое ждёт куба или тигля. Растёт, как любой сад.
  { id: 'herbalist', name: 'Травник', guild: 'alchemists', kind: 'garden', rarity: 'copper', note: 1,
    text: 'Кладёт в [[корзина|корзину]] {0.amount.base:herb}.',
    growth: 'Кладёт ещё {0.amount.per} за каждые {0.amount.step} единицы [[рост|роста]].',
    where: { text: 'Ставь в начале круга, раньше цехов.', by: 'way', row: ['self', 'workshop', 'market'], vs: ['После цехов', 'До цехов'] },
    master: 'Когда срабатывает [[сосед|соседний]] цех, кладёт ещё {1.amount:herb}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'herb', amount: { base: [3, 6, 9], per: [1, 2, 3], step: 4, count: { of: 'growth', in: { area: 'self' } } } } },
      { master: true, when: 'activate', from: { area: 'near', kind: 'workshop' }, do: { type: 'put', good: 'herb', amount: 3 } },
    ] },
  // Любое сырьё: трава, рыба, яблоки, зерно. Пара к садам и причалам.
  { id: 'still', name: 'Перегонный куб', guild: 'alchemists', kind: 'workshop', rarity: 'copper', note: 3,
    text: 'Перегоняет любое сырьё в эликсир.',
    where: { text: 'Ставь после садов и перед лавками.', by: 'way', row: ['garden', 'self', 'shop'], vs: ['До садов', 'После садов'] },
    master: '[[запуск|Запускает]] следующий цех.',
    effects: [
      { when: 'activate', do: { type: 'convert', goods: 'raw', into: 'elixir', amount: [3, 6, 9] } },
      { master: true, when: 'activate', to: { area: 'next', kind: 'workshop' }, do: { type: 'launch' } },
    ] },
  // После всех, кто кладёт мелочь: три зерна становятся слитком.
  { id: 'crucible', name: 'Тигель', guild: 'alchemists', kind: 'workshop', rarity: 'copper', note: 5,
    text: 'Сплавляет каждые {0.pay.by} самых дешёвых товара в слиток золота.',
    where: { text: 'Ставь после всех, кто кладёт дешёвый товар.', by: 'way', row: ['field', 'pier', 'self', 'market'], vs: ['До поля', 'После поля'] },
    master: 'Каждый слиток добавляет {1.amount.per:chime}.',
    effects: [
      { when: 'activate', pay: { goods: 'any', amount: [3, 6, 9], by: 3 }, do: { type: 'put', good: 'gold', amount: { per: 1, step: 3, count: { of: 'paid' } } } },
      { master: true, when: 'put', goods: 'gold', do: { type: 'chime', amount: { per: 0.3, count: { of: 'event' } } } },
    ] },
  { id: 'pharmacy', name: 'Аптека', guild: 'alchemists', kind: 'shop', rarity: 'copper', note: 7,
    text: 'Продаёт эликсиры. Каждый добавляет {1.amount.per:chime}.',
    where: { text: 'Ставь после цехов, но раньше других лавок.', by: 'way', row: ['workshop', 'self', 'market'], vs: ['До цехов', 'После цехов'] },
    master: 'Приносит ещё {2.amount.per:coin} за каждый эликсир.',
    effects: [
      { when: 'activate', do: { type: 'sell', goods: 'elixir', amount: [4, 8, 12] } },
      { when: 'sell', do: { type: 'chime', amount: { per: [0.1, 0.2, 0.2], count: { of: 'event' } } } },
      { master: true, when: 'sell', do: { type: 'coins', amount: { per: 3, count: { of: 'event' } } } },
    ] },
  // Корзина, в которой побывало всё понемногу.
  { id: 'laboratory', name: 'Лаборатория', guild: 'alchemists', kind: 'house', rarity: 'copper', note: 4,
    text: 'Приносит {0.amount.per:coin} за каждый вид товара в [[корзина|корзине]].',
    where: { text: 'Ставь после зданий с разным товаром.', by: 'way', row: ['field', 'pier', 'self'], vs: ['Один товар', 'Разный товар'], bad: ['field', 'field', 'self'] },
    master: 'Кладёт {1.amount:elixir}, если в корзине не меньше {1.if.0.min} видов товара.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [3, 6, 9], count: { of: 'goodKinds' } } } },
      { master: true, when: 'activate', if: [{ count: { of: 'goodKinds' }, min: 4 }], do: { type: 'put', good: 'elixir', amount: 3 } },
    ] },
  // Единственное здание, которому важна сторона: сильный сосед должен стоять раньше по кольцу.
  { id: 'mirrorer', name: 'Зеркальщик', guild: 'alchemists', kind: 'house', rarity: 'copper', note: 9,
    text: 'Приносит {0.amount:coin} и [[запуск|запускает]] здание, стоящее перед ним на кольце.',
    where: { text: 'Ставь сразу за сильным зданием своего кольца.', by: 'near', row: ['market', 'self'], vs: ['Перед сильным', 'За сильным'], bad: ['self', 'market'] },
    master: 'Запускает и здание за собой.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 4, 6] } },
      { when: 'activate', to: { area: 'left' }, do: { type: 'launch' } },
      { master: true, when: 'activate', to: { area: 'right' }, do: { type: 'launch' } },
    ] },
  // Ставка на весь забег: через десять оборотов эликсир стоит как пирог.
  { id: 'academy', name: 'Академия', guild: 'alchemists', kind: 'house', rarity: 'silver', note: 8,
    text: 'Каждый ход эликсиры дорожают на {0.amount:coin}.',
    where: { text: 'Ставь куда угодно, но пораньше в забеге.', by: 'any', row: ['self'] },
    master: 'И слитки золота дорожают на {1.amount:coin}.',
    effects: [
      { when: 'noon', do: { type: 'price', good: 'elixir', amount: [1, 2, 3] } },
      { master: true, when: 'noon', do: { type: 'price', good: 'gold', amount: 3 } },
    ] },
  // Рядом с тем, что хочется довести до третьего уровня без копий.
  { id: 'opus', name: 'Великое делание', guild: 'alchemists', kind: 'workshop', rarity: 'silver', note: 6,
    text: 'Раз в {0.if.0.multiple:revolution} поднимает уровень одного [[сосед|соседа]].',
    where: { text: 'Ставь вплотную к самым сильным зданиям.', by: 'near', row: ['house', 'self', 'market'], vs: ['Вдали от сильных', 'Рядом с сильными'] },
    master: 'Каждый [[сосед]] третьего уровня приносит {1.amount.per:coin}.',
    effects: [
      { when: 'noon', if: [{ count: { of: 'revolution' }, multiple: [4, 3, 2] }], to: { area: 'near', maxLevel: 2, take: 1 }, do: { type: 'level' } },
      { master: true, when: 'activate', do: { type: 'coins', amount: { per: 12, count: { of: 'buildings', in: { area: 'near', minLevel: 3 } } } } },
    ] },
  // Среди соседей третьего уровня: четыре таких дают 24 монеты уже на первом уровне гомункула.
  { id: 'homunculus', name: 'Гомункул', guild: 'alchemists', kind: 'house', rarity: 'silver', note: 11,
    text: 'Приносит {0.amount.per:coin} за каждый уровень [[сосед|соседей]].',
    where: { text: 'Ставь среди соседей высокого уровня.', by: 'near', row: ['house', 'self', 'market'], vs: ['Вдали от сильных', 'Рядом с сильными'] },
    master: 'Добавляет {1.amount.per:chime} за каждый уровень соседей.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [2, 4, 6], count: { of: 'levels', in: { area: 'near' } } } } },
      { master: true, when: 'activate', do: { type: 'chime', amount: { per: 0.1, count: { of: 'levels', in: { area: 'near' } } } } },
    ] },
  { id: 'philosopher', name: 'Философский камень', guild: 'alchemists', kind: 'workshop', rarity: 'gold', note: 2,
    text: 'Превращает самые дорогие товары в слитки золота.',
    where: { text: 'Ставь прямо перед лавкой.', by: 'way', row: ['field', 'self', 'shop'], vs: ['После лавки', 'Перед лавкой'], bad: ['field', 'shop', 'self'] },
    master: 'Каждый ход слитки золота дорожают на {1.amount:coin}.',
    effects: [
      { when: 'activate', do: { type: 'convert', goods: ['grain', 'flour', 'bread', 'pie', 'fish', 'apple', 'honey', 'watch', 'dream', 'herb', 'elixir'], into: 'gold', amount: [4, 7, 10] } },
      { master: true, when: 'noon', do: { type: 'price', good: 'gold', amount: 2 } },
    ] },
]
