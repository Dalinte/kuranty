import type { BuildingDef } from '../core/types.ts'

// Пекари: длинная цепочка товара. Сила в порядке: поле, мельница, пекарня, лавка. Ломается, если звенья перепутать.
// Каждое звено приносит немного и само по себе: иначе до готовой цепочки ни одно из них не хочется ставить.
export const bakers: readonly BuildingDef[] = [
  // Поставленное рано кормит всю цепочку: к концу ратуши одно поле кладёт одиннадцать зёрен вместо трёх.
  { id: 'field', name: 'Поле', guild: 'bakers', kind: 'garden', rarity: 'copper', note: 0,
    text: 'Кладёт в [[корзина|корзину]] {0.amount.base:grain}.',
    growth: 'Кладёт ещё {0.amount.per} за каждые {0.amount.step} единицы [[рост|роста]].',
    where: { text: 'Ставь в начале круга, раньше мельницы.', by: 'way', row: ['self', 'mill', 'market'], vs: ['После мельницы', 'До мельницы'] },
    master: 'Когда срабатывает [[сосед|соседний]] сад, кладёт ещё {1.amount:grain}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'grain', amount: { base: [3, 6, 9], per: 1, step: 3, count: { of: 'growth', in: { area: 'self' } } } } },
      { master: true, when: 'activate', from: { area: 'near', kind: 'garden' }, do: { type: 'put', good: 'grain', amount: 2 } },
    ] },
  { id: 'mill', name: 'Мельница', guild: 'bakers', kind: 'workshop', rarity: 'copper', note: 2,
    text: 'Мелет зерно в муку.',
    where: { text: 'Ставь после полей и перед пекарней.', by: 'way', row: ['field', 'self', 'bakery'], vs: ['До поля', 'После поля'] },
    master: '[[запуск|Запускает]] следующий цех.',
    effects: [
      { when: 'activate', do: { type: 'convert', goods: 'grain', into: 'flour', amount: [6, 12, 18] } },
      { master: true, when: 'activate', to: { area: 'next', kind: 'workshop' }, do: { type: 'launch' } },
    ] },
  { id: 'bakery', name: 'Пекарня', guild: 'bakers', kind: 'workshop', rarity: 'copper', note: 4,
    text: 'Печёт из муки хлеб и сама приносит {0.amount:coin}.',
    where: { text: 'Ставь после мельницы и перед рынком.', by: 'way', row: ['mill', 'self', 'market'], vs: ['До мельницы', 'После мельницы'] },
    master: 'Добавляет {2.amount.per:chime} за каждый испечённый хлеб.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 4, 6] } },
      { when: 'activate', do: { type: 'convert', goods: 'flour', into: 'bread', amount: [6, 12, 18] } },
      { master: true, when: 'convert', do: { type: 'chime', amount: { per: 0.1, count: { of: 'event' } } } },
    ] },
  // Между полями и мельницей: чем больше полей уже сработало, тем больше он добавит.
  { id: 'barn', name: 'Амбар', guild: 'bakers', kind: 'house', rarity: 'copper', note: 1,
    text: 'Кладёт {0.amount.base:grain} и ещё столько, сколько зерна уже едет в [[корзина|корзине]].',
    where: { text: 'Ставь после полей и перед мельницей.', by: 'way', row: ['field', 'self', 'mill'], vs: ['До поля', 'После поля'] },
    master: 'Сохраняет непроданное зерно на следующий ход.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'grain', amount: { base: [2, 4, 6], per: 1, count: { of: 'goods', goods: 'grain' }, max: [6, 12, 18] } } },
      { master: true, when: 'noon', do: { type: 'keep', goods: 'grain', amount: 12 } },
    ] },
  // Рынок пекарей: с хлебом заменяет три рынка, без хлеба торгует как обычный.
  { id: 'bakeshop', name: 'Булочная', guild: 'bakers', kind: 'shop', rarity: 'copper', note: 6,
    text: 'Продаёт весь хлеб и все пироги на {0.extra:coin} дороже, потом остальной товар.',
    where: { text: 'Ставь после рынка: продаст хлеб, который остался.', by: 'way', row: ['bakery', 'market', 'self'], vs: ['До рынка', 'После рынка'], bad: ['bakery', 'self', 'market'] },
    master: 'Добавляет {2.amount.per:chime} за каждую проданную штуку.',
    effects: [
      { when: 'activate', do: { type: 'sell', goods: ['bread', 'pie'], extra: [1, 2, 3] } },
      { when: 'activate', do: { type: 'sell', amount: [4, 8, 12] } },
      { master: true, when: 'sell', do: { type: 'chime', amount: { per: 0.1, count: { of: 'event' } } } },
    ] },
  // Место на круге ей не важно: берёт монеты с каждой ступени, даже если стрелка до неё ещё не дошла.
  { id: 'weighhouse', name: 'Весовая', guild: 'bakers', kind: 'house', rarity: 'copper', note: 3,
    text: 'Приносит {0.amount.per:coin} за каждый товар, который делает любой цех города.',
    where: { text: 'Ставь куда угодно: мельница и пекарня помогают издалека.', by: 'any', row: ['mill', 'self', 'bakery'] },
    master: 'И ещё {1.amount.per:coin} за каждый товар, который продаёт любая лавка.',
    effects: [
      { when: 'convert', from: { area: 'all' }, do: { type: 'coins', amount: { per: [1, 2, 3], count: { of: 'event' } } } },
      { master: true, when: 'sell', from: { area: 'all' }, do: { type: 'coins', amount: { per: 1, count: { of: 'event' } } } },
    ] },
  { id: 'confectionery', name: 'Кондитерская', guild: 'bakers', kind: 'workshop', rarity: 'silver', note: 7,
    text: 'Печёт из хлеба пироги и сама приносит {0.amount:coin}.',
    where: { text: 'Ставь после пекарни и перед рынком.', by: 'way', row: ['bakery', 'self', 'market'], vs: ['До пекарни', 'После пекарни'] },
    master: 'Печёт пироги и из яблок, до {2.amount} за раз.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [3, 6, 9] } },
      { when: 'activate', do: { type: 'convert', goods: 'bread', into: 'pie', amount: [3, 6, 9] } },
      { master: true, when: 'activate', do: { type: 'convert', goods: 'apple', into: 'pie', amount: 4 } },
    ] },
  // Свой звон пекарей: два съеденных хлеба удваивают всё, что продадут дальше.
  { id: 'canteen', name: 'Столовая', guild: 'bakers', kind: 'house', rarity: 'silver', note: 5,
    text: 'Добавляет {0.amount:chime} и съедает хлеб. Каждый съеденный добавляет ещё {1.amount.per}.',
    where: { text: 'Ставь после пекарни и перед рынком.', by: 'way', row: ['bakery', 'self', 'market'], vs: ['До пекарни', 'После пекарни'] },
    master: '[[запуск|Запускает]] [[сосед|соседние]] дома.',
    effects: [
      { when: 'activate', do: { type: 'chime', amount: [0.3, 0.6, 0.9] } },
      { when: 'activate', pay: { goods: 'bread', amount: [2, 4, 6] }, do: { type: 'chime', amount: { per: 0.5, count: { of: 'paid' } } } },
      { master: true, when: 'activate', to: { area: 'near', kind: 'house' }, do: { type: 'launch' } },
    ] },
  // Стоит между мельницей и пекарней после полей: обе работают вдвое больше.
  { id: 'apprentice', name: 'Подмастерье', guild: 'bakers', kind: 'house', rarity: 'silver', note: 8,
    text: 'Приносит {0.amount:coin} и [[запуск|запускает]] [[сосед|соседние]] цеха.',
    where: { text: 'Ставь между мельницей и пекарней.', by: 'near', row: ['mill', 'self', 'bakery'], vs: ['Вдали от цехов', 'Рядом с цехами'] },
    master: 'Запускает и соседние лавки.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 4, 6] } },
      { when: 'activate', to: { area: 'near', kind: 'workshop' }, do: { type: 'launch' } },
      { master: true, when: 'activate', to: { area: 'near', kind: 'shop' }, do: { type: 'launch' } },
    ] },
  // Вся цепочка в одном здании. С возвратами стрелки зерно доходит до пирога за три прохода.
  { id: 'oven', name: 'Большая печь', guild: 'bakers', kind: 'workshop', rarity: 'gold', note: 4,
    text: 'Делает товар на ступень дороже: зерно в муку, муку в хлеб, хлеб в пирог.',
    where: { text: 'Ставь после полей и перед рынком.', by: 'way', row: ['field', 'self', 'market'], vs: ['До поля', 'После поля'] },
    master: 'Раз за ход [[запуск|запускает]] сама себя.',
    effects: [
      { when: 'activate', do: { type: 'convert', goods: ['grain', 'flour', 'bread'], into: 'next', amount: [6, 12, 18] } },
      { master: true, when: 'activate', limit: 1, do: { type: 'launch' } },
    ] },
]
