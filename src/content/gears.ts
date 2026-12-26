import type { GearDef } from '../core/types.ts'

// Шестерни: 30. Сидят на валу слева направо и в этом порядке откликаются на события.
// Простые прибавки помечены словом «простая», их ровно шесть. Остальные меняют то, что выгодно строить.
export const gears: readonly GearDef[] = [
  // ── медь ──
  // простая
  { id: 'butterfly', name: 'Ключ-бабочка', rarity: 'copper',
    text: 'Каждый ход даёт ещё 1 [[виток]].',
    mods: { coilsPerTurn: { add: 1 } } },
  // простая
  { id: 'fork', name: 'Камертон', rarity: 'copper',
    text: 'Каждый оборот начинается со [[звон|звоном]] на 0,5 выше.',
    mods: { chimeStart: { add: 0.5 } } },
  // простая
  { id: 'loupe', name: 'Лупа', rarity: 'copper',
    text: 'Первое обновление каждый ход бесплатное.',
    mods: { freeRefreshes: { add: 1 } } },
  // простая
  { id: 'scales', name: 'Весы', rarity: 'copper',
    text: 'Лавки продают каждый товар на {0.amount.per:coin} дороже.',
    effects: [{ when: 'sell', do: { type: 'coins', amount: { per: 1, count: { of: 'event' } } } }] },
  // Поворотный круг, знаки, хромая стрелка: повороты становятся ресурсом.
  { id: 'oil', name: 'Капля масла', rarity: 'copper',
    text: 'Два поворота колец каждый ход бесплатные.',
    mods: { freeRotations: { add: 2 } } },
  // Дорогой первый товар: мастерская или пасека в первом секторе.
  { id: 'ladle', name: 'Ковш', rarity: 'copper',
    text: 'Первое здание, которое кладёт товар, кладёт ещё {0.amount} таких же.',
    effects: [{ when: 'put', limit: 1, do: { type: 'put', good: 'same', amount: 2 } }] },
  // Город без лавок: полная корзина к полудню, и весь звон уже собран.
  { id: 'broom', name: 'Метёлка', rarity: 'copper',
    text: 'В полдень каждый непроданный товар приносит {0.amount.per:coin}.',
    effects: [{ when: 'noon', do: { type: 'coins', amount: { per: 1, count: { of: 'goods' } } } }] },
  // Чем больше запусков и возвратов стрелки, тем чаще трещит.
  { id: 'rattle', name: 'Трещотка', rarity: 'copper',
    text: 'Каждое {0.every}-е срабатывание добавляет {0.amount:chime}.',
    effects: [{ when: 'activate', every: 6, do: { type: 'chime', amount: 0.3 } }] },
  // Игра в высоту: каждое улучшение оплачивает следующее обновление.
  { id: 'trowel', name: 'Мастерок', rarity: 'copper',
    text: 'Когда здание получает уровень, даёт {0.amount:coil}.',
    effects: [{ when: 'level', do: { type: 'coils', amount: 3 } }] },
  // Плотная застройка вместо длинной.
  { id: 'lattice', name: 'Решётка', rarity: 'copper',
    text: 'Целиком застроенный сектор приносит {0.amount:coin}, когда в него входит стрелка.',
    effects: [{ when: 'sector', if: [{ count: { of: 'empty', in: 'sector' }, max: 0 }], do: { type: 'coins', amount: 6 } }] },
  // Маленький город: пустота тоже звенит. Во второй волне это хлеб контрабандистов.
  { id: 'vane', name: 'Флюгер', rarity: 'copper',
    text: 'Каждый пустой сектор добавляет {0.amount:chime}, когда в него входит стрелка.',
    effects: [{ when: 'sector', if: [{ count: { of: 'buildings', in: { area: 'sector' } }, max: 0 }], do: { type: 'chime', amount: 0.2 } }] },
  // Первым ставят то, что хочется втрое: поле, обитель или печь.
  { id: 'rooster', name: 'Петушок', rarity: 'copper',
    text: 'Первое здание на пути стрелки срабатывает трижды.',
    effects: [{ when: 'activate', by: 'hand', limit: 1, do: { type: 'launch', times: 2 } }] },

  // ── серебро ──
  // простая
  { id: 'clapper', name: 'Медный язык', rarity: 'silver',
    text: 'Каждый колокол звонит громче на {0.amount}.',
    effects: [{ when: 'activate', from: { area: 'all', kind: 'bell' }, do: { type: 'chime', amount: 0.1 } }] },
  // простая
  { id: 'can', name: 'Лейка', rarity: 'silver',
    text: 'В полдень сады [[рост|растут]] ещё на 1.',
    mods: { growth: { add: 1 } } },
  // Длинная цепочка пекарей: на каждой ступени товара становится больше.
  { id: 'plane', name: 'Рубанок', rarity: 'silver',
    text: 'Когда цех превращает товар, каждая {0.amount.step}-я штука удваивается.',
    effects: [{ when: 'convert', do: { type: 'put', good: 'same', amount: { per: 1, step: 3, count: { of: 'event' } } } }] },
  // Перезвон и возвраты: доход с самого факта повтора.
  { id: 'ratchet', name: 'Храповик', rarity: 'silver',
    text: 'Каждое повторное срабатывание здания приносит {0.amount:coin}.',
    effects: [{ when: 'activate', if: [{ count: { of: 'runs' }, min: 2 }], do: { type: 'coins', amount: 3 } }] },
  // Полный запас витков даёт целую единицу звона: копить или тратить?
  { id: 'moneybox', name: 'Копилка', rarity: 'silver',
    text: 'В начале оборота добавляет {0.amount.per:chime} за каждый виток в запасе.',
    effects: [{ when: 'start', do: { type: 'chime', amount: { per: 0.1, count: { of: 'coils' } } } }] },
  // Город домов.
  { id: 'knocker', name: 'Дверной молоток', rarity: 'silver',
    text: 'Каждый {0.every}-й дом срабатывает дважды.',
    effects: [{ when: 'activate', by: 'hand', from: { area: 'all', kind: 'house' }, every: 3, do: { type: 'launch' } }] },
  // Несколько маленьких лавок по кругу лучше одной большой в конце.
  { id: 'gong', name: 'Гонг', rarity: 'silver',
    text: 'Каждая продажа добавляет {0.amount:chime}.',
    effects: [{ when: 'sell', do: { type: 'chime', amount: 0.3 } }] },
  // Механизмы начинают кормить себя сами.
  { id: 'cam', name: 'Кулачок', rarity: 'silver',
    text: 'Каждый [[манёвр]] стрелки приносит {0.amount:coin}.',
    effects: [{ when: 'hand', do: { type: 'coins', amount: 8 } }] },
  // В конец круга просится самое дорогое здание города.
  { id: 'mirror', name: 'Зеркальце', rarity: 'silver',
    text: 'Последнее здание на пути стрелки срабатывает ещё дважды.',
    effects: [{ when: 'twelve', to: { area: 'last' }, do: { type: 'launch', times: 2 } }] },
  // Редкие здания для тех, кто собирает одно большое сочетание.
  { id: 'compass', name: 'Циркуль', rarity: 'silver',
    text: 'Серебряные и золотые здания выпадают вдвое чаще.',
    mods: { rareFactor: { times: 2 } } },
  // Маленький сильный город: можно ничего не строить и всё равно расти.
  { id: 'mug', name: 'Кружка чая', rarity: 'silver',
    text: 'Если в этот ход ты ничего не построил, оборот начинается со [[звон|звоном]] на {0.amount} выше.',
    effects: [{ when: 'start', if: [{ count: { of: 'built' }, max: 0 }], do: { type: 'chime', amount: 1.5 } }] },
  // Товар, положенный после лавок, работает на следующий оборот.
  { id: 'bottom', name: 'Двойное дно', rarity: 'silver',
    text: 'В полдень прячет {0.amount} самых дорогих товаров до следующего оборота.',
    effects: [{ when: 'noon', do: { type: 'keep', amount: 5 } }] },

  // ── золото ──
  { id: 'twin', name: 'Двойник', rarity: 'gold',
    text: 'Делает то же, что шестерня слева от него.',
    copies: 'left' },
  { id: 'flywheel', name: 'Маховик', rarity: 'gold',
    text: 'Четверть накопленного [[звон|звона]] переходит в следующий оборот.',
    mods: { chimeCarry: { add: 0.25 } } },
  { id: 'crown', name: 'Корона', rarity: 'gold',
    text: 'Здания третьего уровня срабатывают дважды.',
    effects: [{ when: 'activate', by: 'hand', from: { area: 'all', minLevel: 3 }, do: { type: 'launch' } }] },
  { id: 'cookbook', name: 'Книга рецептов', rarity: 'gold',
    text: 'Каждый полдень самый дорогой из проданных товаров дорожает на {0.amount:coin}.',
    effects: [{ when: 'noon', do: { type: 'price', good: 'dearestSold', amount: 1 } }] },
  { id: 'fuse', name: 'Запасная пружина', rarity: 'gold',
    text: 'Если на плату не хватило монет, даёт ещё один оборот и ломается.',
    effects: [{ when: 'short', once: true, do: { type: 'delay' } }] },
  { id: 'chisel', name: 'Резец', rarity: 'gold',
    text: 'В начале каждого часа поднимает уровень первого здания на пути стрелки.',
    effects: [{ when: 'hour', to: { area: 'first', maxLevel: 2 }, do: { type: 'level' } }] },
]
