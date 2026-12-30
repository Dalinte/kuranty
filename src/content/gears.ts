import type { GearDef } from '../core/types.ts'

const third: readonly GearDef[] = [
  // Призракам снос становится доходом, остальным дешёвой перестройкой.
  { id: 'maul', name: 'Кувалда', rarity: 'copper', wants: 'ghosts',
    text: 'Снос ничего не стоит и каждый раз даёт {0.amount:coil}.',
    mods: { demolishCost: { set: 0 } },
    effects: [{ when: 'demolish', do: { type: 'coils', amount: 1 } }] },
  { id: 'thirdeye', name: 'Третий глаз', rarity: 'copper',
    text: 'Каждое здание второго уровня приносит ещё {0.amount:coin}.',
    effects: [{ when: 'activate', from: { area: 'all', minLevel: 2, maxLevel: 2 }, do: { type: 'coins', amount: 3 } }] },
  { id: 'seal', name: 'Сургучная печать', rarity: 'silver',
    text: 'В начале каждого раунда поднимает уровень одного случайного здания.',
    effects: [{ when: 'hour', to: { area: 'all', maxLevel: 2, order: 'random', take: 1 }, do: { type: 'level' } }] },
  { id: 'awning', name: 'Второй навес', rarity: 'silver',
    text: 'Каждая вторая лавка срабатывает дважды.',
    effects: [{ when: 'activate', by: 'hand', from: { area: 'all', kind: 'shop' }, every: 2, to: { area: 'source' }, do: { type: 'launch' } }] },
  { id: 'bellows', name: 'Меха', rarity: 'silver', wants: 'workshop',
    text: 'Каждый третий цех срабатывает дважды.',
    effects: [{ when: 'activate', by: 'hand', from: { area: 'all', kind: 'workshop' }, every: 3, to: { area: 'source' }, do: { type: 'launch' } }] },
]

/** Вторая волна: 10 шестерён под ночь, пустоту и новые способы играть. */
const second: readonly GearDef[] = [
  { id: 'moonstone', name: 'Лунный камень', rarity: 'copper',
    text: '[[ночь|Ночью]] каждое сработавшее здание приносит ещё {0.amount:coin}.',
    effects: [{ when: 'activate', if: [{ time: 'night' }], do: { type: 'coins', amount: 1 } }] },
  // Широкий город из простых зданий вместо одной высокой башни.
  { id: 'penny', name: 'Медный грош', rarity: 'copper',
    text: 'Каждое здание первого уровня приносит ещё {0.amount:coin}.',
    effects: [{ when: 'activate', from: { area: 'all', maxLevel: 1 }, do: { type: 'coins', amount: 1 } }] },
  // Для тех, кто платит досрочно.
  { id: 'ledger', name: 'Расписка', rarity: 'copper',
    text: 'Когда раунд закончен раньше срока, каждый лишний ход приносит ещё 4 [[виток|витка]].',
    mods: { earlyCoils: { add: 4 } } },
  // Собирать товар выгодно на правой половине, до шести часов.
  { id: 'sunbeam', name: 'Солнечный зайчик', rarity: 'silver',
    text: 'Днём здание, которое кладёт товар, кладёт ещё {0.amount} такой же.',
    effects: [{ when: 'put', if: [{ time: 'day' }], do: { type: 'put', good: 'same', amount: 1 } }] },
  { id: 'emptypocket', name: 'Дырявый карман', rarity: 'silver',
    text: 'Когда стрелка трогается, добавляет {0.amount.per:chime} за каждые {0.amount.step} пустых участка города.',
    effects: [{ when: 'start', do: { type: 'chime', amount: { per: 0.1, step: 3, count: { of: 'empty', in: 'all' } } } }] },
  // Серебро и золото перестают спорить с порядком.
  { id: 'lockpick', name: 'Отмычка', rarity: 'silver',
    text: 'Серебряные и золотые здания можно ставить в любой сектор.',
    mods: { anyTime: { set: 1 } } },
  { id: 'draft', name: 'Черновик', rarity: 'silver',
    text: 'Каждый ход приносит на поднос ещё одно здание.',
    mods: { offers: { add: 1 } } },
  // Один большой удар: копишь витки, потом тратишь все на обновление и повороты.
  { id: 'bobbin', name: 'Катушка', rarity: 'silver',
    text: 'Пружина хранит на 6 [[виток|витков]] больше и каждый ход получает ещё 1.',
    mods: { coilsMax: { add: 6 }, coilsPerTurn: { add: 1 } } },
  { id: 'temper', name: 'Закалённая сталь', rarity: 'gold',
    text: 'За ход каждое здание может сработать на один раз больше.',
    mods: { runsMax: { add: 1 } } },
  // Город, которому не нужны колокола: каждая продажа ещё и ставит здания на ноги.
  { id: 'dynamo', name: 'Динамо', rarity: 'gold',
    text: 'Каждая продажа [[запуск|запускает]] последнее здание на пути стрелки.',
    effects: [{ when: 'sell', limit: 2, to: { area: 'last' }, do: { type: 'launch' } }] },
]

// Шестерни: 30 в первой волне. Сидят на валу слева направо и в этом порядке откликаются на события.
// Простые прибавки помечены словом «простая», их ровно шесть. Остальные меняют то, что выгодно строить.
export const gears: readonly GearDef[] = [
  // ── медь ──
  // простая
  { id: 'butterfly', name: 'Ключ-бабочка', rarity: 'copper',
    text: 'Каждый ход даёт ещё 1 [[виток]].',
    mods: { coilsPerTurn: { add: 1 } } },
  // простая
  { id: 'fork', name: 'Камертон', rarity: 'copper',
    text: 'Каждый ход начинается со [[звон|звоном]] на 0,5 выше.',
    mods: { chimeStart: { add: 0.5 } } },
  // простая
  { id: 'loupe', name: 'Лупа', rarity: 'copper',
    text: 'Первое обновление каждый ход бесплатное.',
    mods: { freeRefreshes: { add: 1 } } },
  // простая
  { id: 'scales', name: 'Весы', rarity: 'copper',
    text: 'Лавки продают каждый товар на {0.amount.per:coin} дороже.',
    effects: [{ when: 'sell', do: { type: 'coins', amount: { per: 1, count: { of: 'event' } } } }] },
  // Город, который крутят каждый ход: масло звонит вместе с ним.
  { id: 'oil', name: 'Капля масла', rarity: 'copper',
    text: 'Если город в этот ход повернули, добавляет {0.amount.per:chime}.',
    effects: [{ when: 'start', do: { type: 'chime', amount: { per: 0.3, count: { of: 'rotations' } } } }] },
  // Дорогой первый товар: мастерская или пасека в первом секторе.
  { id: 'ladle', name: 'Ковш', rarity: 'copper',
    text: 'Первое здание, которое кладёт товар, кладёт ещё {0.amount} таких же.',
    effects: [{ when: 'put', limit: 1, do: { type: 'put', good: 'same', amount: 2 } }] },
  // Город без лавок: полная корзина к полудню, и весь звон уже собран.
  { id: 'broom', name: 'Метёлка', rarity: 'copper',
    text: 'В конце хода каждый непроданный товар приносит {0.amount.per:coin}.',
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
  { id: 'clapper', name: 'Медный язык', rarity: 'silver', wants: 'bell',
    text: 'Каждый колокол звонит громче на {0.amount}.',
    effects: [{ when: 'activate', from: { area: 'all', kind: 'bell' }, do: { type: 'chime', amount: 0.1 } }] },
  // простая
  { id: 'can', name: 'Лейка', rarity: 'silver', wants: 'garden',
    text: 'В конце хода сады [[рост|растут]] ещё на 1.',
    mods: { growth: { add: 1 } } },
  // Длинная цепочка пекарей: на каждой ступени товара становится больше.
  { id: 'plane', name: 'Рубанок', rarity: 'silver', wants: 'workshop',
    text: 'Когда цех превращает товар, каждая {0.amount.step}-я штука удваивается.',
    effects: [{ when: 'convert', do: { type: 'put', good: 'same', amount: { per: 1, step: 3, count: { of: 'event' } } } }] },
  // Перезвон и возвраты: доход с самого факта повтора.
  { id: 'ratchet', name: 'Храповик', rarity: 'silver',
    text: 'Каждое повторное срабатывание здания приносит {0.amount:coin}.',
    effects: [{ when: 'activate', if: [{ count: { of: 'runs' }, min: 2 }], do: { type: 'coins', amount: 3 } }] },
  // Полный запас витков даёт целую единицу звона: копить или тратить?
  { id: 'moneybox', name: 'Копилка', rarity: 'silver',
    text: 'Когда стрелка трогается, добавляет {0.amount.per:chime} за каждый виток в запасе.',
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
  { id: 'cam', name: 'Кулачок', rarity: 'silver', wants: 'hand',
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
    text: 'Если ты ничего не построил, ход начинается со [[звон|звоном]] на {0.amount} выше.',
    effects: [{ when: 'start', if: [{ count: { of: 'built' }, max: 0 }], do: { type: 'chime', amount: 1.5 } }] },
  // Товар, положенный после лавок, работает на следующий оборот.
  { id: 'bottom', name: 'Двойное дно', rarity: 'silver',
    text: 'Сохраняет на следующий ход {0.amount} самых дорогих из непроданных товаров.',
    effects: [{ when: 'noon', do: { type: 'keep', amount: 5 } }] },

  // ── золото ──
  { id: 'twin', name: 'Двойник', rarity: 'gold',
    text: 'Делает то же, что шестерня слева от него.',
    copies: 'left' },
  { id: 'flywheel', name: 'Маховик', rarity: 'gold',
    text: 'Четверть накопленного [[звон|звона]] переходит в следующий ход.',
    mods: { chimeCarry: { add: 0.25 } } },
  { id: 'crown', name: 'Корона', rarity: 'gold',
    text: 'Здания третьего уровня срабатывают дважды.',
    effects: [{ when: 'activate', by: 'hand', from: { area: 'all', minLevel: 3 }, do: { type: 'launch' } }] },
  { id: 'cookbook', name: 'Книга рецептов', rarity: 'gold',
    text: 'Каждый ход самый дорогой из проданных товаров дорожает на {0.amount:coin}.',
    effects: [{ when: 'noon', do: { type: 'price', good: 'dearestSold', amount: 1 } }] },
  { id: 'fuse', name: 'Запасная пружина', rarity: 'gold',
    text: 'Если на цель не хватило монет, даёт ещё один ход и ломается.',
    effects: [{ when: 'short', once: true, do: { type: 'delay' } }] },
  { id: 'chisel', name: 'Резец', rarity: 'gold',
    text: 'В начале каждого раунда поднимает уровень первого здания на пути стрелки.',
    effects: [{ when: 'hour', to: { area: 'first', maxLevel: 2 }, do: { type: 'level' } }] },
  ...second,
  ...third,
]
