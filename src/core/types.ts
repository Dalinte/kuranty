// Контракт игры «Куранты». Здесь только описания: ни одной функции и ни одного числа баланса.
// Ядро (src/core) считает, содержимое (src/content) описывает данными, сцена, интерфейс и звук проигрывают журнал.
// Правила словами и порядок срабатывания: docs/GDD.md. Запись текстов с числами и терминами: docs/TEXTS.md.

// ── 1. Имена ─────────────────────────────────────────────────────────────────────────────────────────────

export type GuildId = 'bakers' | 'ringers' | 'clockmakers' | 'gardeners' | 'lunatics' | 'smugglers' | 'alchemists' | 'ghosts'
/** Вид здания: по нему здания узнают друг друга. У здания один вид. */
export type Kind = 'garden' | 'workshop' | 'shop' | 'bell' | 'device' | 'house'
export type GoodId = 'grain' | 'flour' | 'bread' | 'pie' | 'fish' | 'apple' | 'honey' | 'watch' | 'dream' | 'herb' | 'elixir' | 'gold'
/** Металл корпуса: медь, серебро, золото. */
export type Rarity = 'copper' | 'silver' | 'gold'
export type Level = 1 | 2 | 3
export type TowerId = 'kitchen' | 'townhall' | 'station' | 'astro'
export type HandId = 'hour' | 'minute' | 'heavy' | 'lame' | 'reverse' | 'generous' | 'moon'
/** Имена содержимого. Существование каждого имени проверяет тест. id здания совпадает с именем модели в .glb. */
export type BuildingId = string
export type GearId = string
export type SignId = string
/** Бонус арки: держится на секторе до конца раунда. */
export type BonusId = 'coins' | 'again' | 'chime' | 'star'
/** Сторона арки. С неё подъезжает сектор, её бонус он и получает. */
export type Side = 'left' | 'right'
export type HourRuleId = string
export type RewardId = 'gear' | 'goldGear' | 'blueprint' | 'master' | 'spring' | 'sign' | 'tooth'
export type WheelId = string

// ── 2. Кирпичики эффектов ────────────────────────────────────────────────────────────────────────────────
// Эффект отвечает на четыре вопроса: когда (when, from, by), при каком условии (if, every, limit, pay),
// на кого действует (to) и что делает (do). Здания, шестерни, знаки, стрелки и особые часы пишутся одинаково.

/** Одно число на все уровни или тройка: первый, второй, третий. У шестерён и знаков всегда одно число. */
export type ByLevel = number | readonly [number, number, number]

/** Итог: base + per × (count, делённое на step без остатка), но не больше max. */
export interface Amount {
  base?: ByLevel
  per?: ByLevel
  count?: Count
  step?: ByLevel
  max?: ByLevel
}
export type Num = ByLevel | Amount

/** Группа товаров: raw это зерно, рыба и яблоки; any это всё подряд. */
export type Goods = 'any' | 'raw' | GoodId | readonly GoodId[]

export type Area =
  | 'self'      // само здание
  | 'near'      // соседи: до четырёх участков с общей границей
  | 'left'      // сосед по кольцу, до которого стрелка доходит раньше
  | 'right'     // сосед по кольцу, до которого стрелка доходит позже
  | 'inner'     // сосед в том же секторе ближе к центру
  | 'outer'     // сосед в том же секторе ближе к краю
  | 'sector'    // другие здания того же сектора; у знака это все здания его сектора
  | 'ring'      // другие здания того же кольца
  | 'opposite'  // здание напротив: то же кольцо, половина круга; у знака и шестерни напротив здания из события
  | 'across'    // все здания сектора напротив, кроме opposite
  | 'next'      // следующие по пути стрелки до двенадцати; без take берётся одно
  | 'prev'      // здание, которое сработало прямо перед этим
  | 'source'    // здание, которое вызвало событие
  | 'first'     // первое здание на пути стрелки, подходящее под отбор
  | 'last'      // последнее здание на пути стрелки
  | 'all'       // все здания города, кроме самого владельца эффекта

/** Отбор зданий. Без order здания идут по пути стрелки: сектор за сектором, от центра к краю. */
export interface Select {
  area: Area
  kind?: Kind | readonly Kind[]
  guild?: GuildId
  id?: BuildingId
  minLevel?: Level
  maxLevel?: Level
  /** Только здания, которые за этот оборот ни разу не сработали. */
  idle?: true
  /** level: сначала самый высокий уровень. random: поток случайности hour. */
  order?: 'way' | 'level' | 'random'
  /** Сколько зданий взять. По умолчанию все. */
  take?: ByLevel
}

/** Что считаем. */
export type Count =
  | { of: 'buildings'; in: Select }              // сколько зданий
  | { of: 'kinds'; in: Select }                  // сколько разных видов среди них
  | { of: 'growth'; in: Select }                 // сумма их роста
  | { of: 'levels'; in: Select }                 // сумма их уровней
  | { of: 'empty'; in: 'near' | 'sector' | 'all' } // сколько пустых участков; у шестерни sector это сектор события
  | { of: 'goods'; goods?: Goods }               // сколько товара в корзине
  | { of: 'goodKinds' }                          // сколько разных товаров в корзине
  | { of: 'chime' }                              // целые единицы звона: при ×2,7 это 2
  | { of: 'coils' }                              // витки в запасе
  | { of: 'runs' }                               // какое это срабатывание здания за оборот: 1, 2, 3… У шестерни считается здание события
  | { of: 'fired'; kind?: Kind; time?: 'day' | 'night' } // сколько срабатываний было за оборот до этого; time без kind
  | { of: 'emptySectors' }                       // сколько секторов без единого здания
  | { of: 'event' }                              // размер события: штук товара, пропущенных участков
  | { of: 'paid' }                               // сколько товара забрал pay этого эффекта
  | { of: 'rotations' }                          // сколько раз игрок повернул город в этот ход
  | { of: 'built' }                              // сколько зданий игрок поставил или улучшил в этот ход
  | { of: 'revolution' }                         // номер оборота с начала забега
  | { of: 'demolished' }                         // сколько зданий игрок снёс за забег, побеги и привидения не в счёт

export type Test =
  | { count: Count; min?: ByLevel; max?: ByLevel; multiple?: ByLevel }
  /** День это правая половина циферблата, от двенадцати до шести, ночь левая. Смотрим туда, где случилось событие. */
  | { time: 'day' | 'night' }

/** Событие, на которое откликается эффект. */
export type When =
  | 'start'     // стрелка трогается с двенадцати
  | 'sector'    // стрелка вошла в сектор, здания ещё не сработали
  | 'activate'  // здание сработало
  | 'put'       // здание положило товар в корзину
  | 'convert'   // здание превратило товар
  | 'sell'      // здание продало товар
  | 'hand'      // манёвр: стрелка задержалась, отступила или прыгнула
  | 'twelve'    // последний сектор пройден, звон и корзина ещё целы
  | 'noon'      // полдень: последние эффекты оборота, потом корзина и звон сбрасываются
  | 'build'     // игрок поставил здание
  | 'demolish'  // игрок снёс здание, оно ещё стоит на месте
  | 'level'     // здание получило уровень
  | 'hour'      // начался новый час
  | 'short'     // на плату не хватило монет

export interface Effect {
  when: When
  /** Чьё событие интересует. У здания по умолчанию self, у шестерни, стрелки и часа all, у знака sector. */
  from?: Select
  /** Только для activate: сработало от стрелки или от запуска. */
  by?: 'hand' | 'launch'
  /** Только для put, convert, sell: какой товар интересует. */
  goods?: Goods
  /** Откликаться на каждое N-е подходящее событие. Счёт начинается заново каждый ход. */
  every?: ByLevel
  /** Сработать не больше N раз за ход. */
  limit?: ByLevel
  /** Все условия должны выполниться. */
  if?: readonly Test[]
  /** Забрать из корзины до amount товаров, начиная с дешёвых, порциями по by. Не нашлось ни одной порции: эффект не случается. */
  pay?: { goods: Goods; amount: ByLevel; by?: number }
  /** На какие здания действует. У здания по умолчанию self, у шестерни, знака, стрелки и часа source. */
  to?: Select
  do: Action
  /** Свойство мастера: работает только у здания третьего уровня. */
  master?: true
  /** Один раз за забег. Потом шестерня ломается, а знак стирается. */
  once?: true
}

export type Action =
  /** Приносит монеты. Звон умножает. */
  | { type: 'coins'; amount: Num }
  /** Кладёт товар. dearest: копия самого дорогого в корзине. same: такой же, как в событии. */
  | { type: 'put'; good: GoodId | 'dearest' | 'same'; amount: Num }
  /**
   * Превращает товар, начиная с дорогого. next: каждый товар становится на ступень выше (GoodDef.next).
   * dearest: самые дешёвые товары становятся самым дорогим из корзины.
   */
  | { type: 'convert'; goods: Goods; into: GoodId | 'next' | 'dearest'; amount: Num }
  /**
   * Продаёт, начиная с дорогих. Без amount продаёт всё подходящее. each: amount штук каждого вида.
   * extra прибавляется к цене каждой штуки, times умножает выручку. Звон умножает итог.
   */
  | { type: 'sell'; goods?: Goods; amount?: Num; each?: true; extra?: Num; times?: Num }
  /** Прибавляет звон: 0.5 превращает ×1 в ×1,5. */
  | { type: 'chime'; amount: Num }
  /** Умножает накопленный звон. */
  | { type: 'chimeTimes'; amount: ByLevel }
  | { type: 'coils'; amount: Num }
  /** Ставит здания из to в очередь срабатывания, каждое times раз. */
  | { type: 'launch'; times?: Num }
  /** Прибавляет рост зданиям из to. */
  | { type: 'grow'; amount: Num }
  /**
   * Команда стрелке. stay: сектор срабатывает ещё раз. back: отойти на sectors назад и идти снова.
   * jump: перепрыгнуть sectors секторов. pass: не трогать здания этого сектора.
   * leap: перелететь через пустые секторы до ближайшего здания, если впереди пусто.
   * over: после двенадцати пройти ещё sectors секторов с начала пути. again: ещё раз пройти последние sectors секторов.
   */
  | { type: 'hand'; move: 'stay' | 'back' | 'jump' | 'leap' | 'pass' | 'over' | 'again'; sectors?: ByLevel }
  /** В полдень прячет товар, начиная с дорогого, и возвращает его в начале следующего оборота. times: во сколько раз больше. */
  | { type: 'keep'; goods?: Goods; amount: Num; times?: number }
  /** Поднимает цену товара до конца забега. dearestSold: самый дорогой из проданных за оборот. */
  | { type: 'price'; good: GoodId | 'dearestSold'; amount: Num }
  /** Ставит здание на пустой соседний участок. Порядок поиска: right, outer, left, inner. */
  | { type: 'sprout'; building: BuildingId }
  /** На месте снесённого здания ставит другое того же уровня. Имеет смысл только вместе с событием demolish. */
  | { type: 'haunt'; building: BuildingId }
  /** Поднимает уровень зданиям из to. */
  | { type: 'level' }
  /** Прячет здания из to до конца часа: они стоят на месте, но не срабатывают и не откликаются. */
  | { type: 'hide' }
  /** Поворачивает кольца по ходу стрелки: все или одно, ring 0 у центра. */
  | { type: 'rotate'; by: number; ring?: number }
  /** Товар выпадает из корзины, начиная с дешёвого. */
  | { type: 'lose'; amount: Num }
  /** Башня ждёт ещё один оборот. Имеет смысл только вместе с событием short. */
  | { type: 'delay' }

/** Числа правил. Исходные значения лежат в src/content/rules.ts, их меняют башня, стрелка, шестерни и час. */
export interface Rules {
  turnsPerHour: number     // оборотов до платы
  offers: number           // часов с зданиями на выбор
  builds: number           // зданий за ход
  coilsPerTurn: number     // витков каждый ход
  coilsMax: number         // запас пружины
  frozen: number           // 1 не даёт крутить город
  refreshCost: number      // цена первого обновления за ход, каждое следующее дороже на 1
  freeRefreshes: number    // бесплатных обновлений за ход
  demolishCost: number
  masterCost: number       // витки за мастера сейчас, 0 значит «ещё не приходит»; каждый следующий дороже на 1
  crank: number            // звон за виток на последнем обороте часа, 0 значит «сейчас нельзя»
  idleCoils: number        // витки за ход без стройки
  earlyCoils: number       // витки за каждый оборот, от которого отказались ради досрочной платы
  gearSlots: number        // мест на валу
  standSize: number        // шестерён на витрине
  standExtra: number       // надбавка к цене шестерни
  rareFactor: number       // во сколько раз чаще выпадают серебро и золото
  runsMax: number          // срабатываний одного здания за оборот
  basketMax: number        // сколько товара держит корзина, лишний не ложится
  chimeStart: number       // звон в начале оборота
  chimeGain: number        // множитель любой прибавки звона
  chimeCarry: number       // доля звона сверх единицы, которая переходит в следующий оборот
  growth: number           // рост каждого сада в полдень
  skipEvery: number        // стрелка проходит мимо каждого N-го сектора, 0 выключает
  cutoff: number           // сколько последних секторов стрелка проходит мимо
  payFactor: number        // множитель платы
  anyTime: number          // 1 разрешает ставить серебро и золото в любой сектор
  brief: number            // 1 гасит бонусы арки в конце хода, а не раунда
  noForecast: number       // 1 прячет прогноз
}
/** Порядок сложения поправок: сначала все set, потом все add, потом все times. */
export type Mods = { readonly [K in keyof Rules]?: { set?: number; add?: number; times?: number } }

// ── 3. Описание содержимого ──────────────────────────────────────────────────────────────────────────────
// Текст это шаблон с терминами и числами: 'Кладёт {0.amount:grain}.' Правила записи: docs/TEXTS.md.

export interface GoodDef {
  id: GoodId
  name: string
  price: number
  raw?: true
  /** Во что превращается на ступень выше. */
  next?: GoodId
}

export interface GuildDef {
  id: GuildId
  name: string
  /** Одной фразой: чем гильдия живёт. */
  text: string
  /** Здание, которое гильдия ставит в город перед первым ходом. */
  starter: BuildingId
  colors: { main: string; accent: string }
}

export interface BuildingDef {
  id: BuildingId
  name: string
  /** null у общих зданий. */
  guild: GuildId | null
  kind: Kind
  rarity: Rarity
  /** Что делает на любом уровне, без пределов и без роста: предел стоит на карточке табличкой, см. GlyphRow. Числа берутся из effects. */
  text: string
  /** Что прибавляет рост: «Кладёт ещё 1 зерно за каждые 3 единицы роста.» Пока игрок не знает роста, карточка об этом молчит. */
  growth?: string
  /** Куда ставить, чтобы здание работало в полную силу. */
  where?: Where
  /** Что добавляет третий уровень. */
  master: string
  effects: readonly Effect[]
  /** Ступень общего лада, см. docs/ART.md, раздел «Звук». */
  note: number
  /** Не выпадает на выбор, его ставят другие здания. На его месте можно строить без сноса. */
  token?: true
}

/** Куда ставить здание. На карточке это отдельная строка со своей картинкой, при первой встрече её видно крупно. */
export interface Where {
  /** До восьми слов, с глаголом: «Ставь перед рынком, пока корзина полная.» */
  text: string
  /** way: одно за другим по ходу стрелки. near: вплотную. across: напротив. day и night: на правой или левой половине циферблата. any: место не важно, здание помогает всему городу. */
  by: 'way' | 'near' | 'across' | 'day' | 'night' | 'any'
  /** Та же мысль картинками, слева направо, до четырёх: ['field', 'self', 'bakery']. self это само здание, вид рисуется своим значком, empty это пустой участок. */
  row: readonly (BuildingId | Kind | 'self' | 'empty')[]
  /** Плохое и хорошее место двумя противоположными подписями, до трёх слов: «До пекарни» и «После пекарни». Нет у тех, кому место не важно. */
  vs?: readonly [bad: string, good: string]
  /** Плохое место картинками, если его не получить перестановкой хорошего: её делает src/ui/card.ts. */
  bad?: readonly (BuildingId | Kind | 'self' | 'empty')[]
}

/**
 * Одно дело здания картинками. max: предел за одно срабатывание, рисуется отдельной табличкой «максимум 6» с картинкой того, что ограничено.
 * growth: прибавка от роста. Пока игрок не знает роста, о ней молчим.
 */
export interface GlyphRow { row: readonly Glyph[]; max?: { n: number; icon: string }; growth?: true }

/**
 * Кусочек строки значков на карточке: что здание делает, без слов. icon: картинка из public/ui/icons, n: число при ней.
 * into: превращается в. each: за каждый. near, next, prev, opposite, all: сосед, следующее, предыдущее, напротив, весь город.
 */
export type Glyph = { icon: string; n?: string } | { sign: 'into' | 'plus' | 'each' | 'near' | 'next' | 'prev' | 'opposite' | 'all' }

export interface GearDef {
  id: GearId
  name: string
  rarity: Rarity
  text: string
  effects?: readonly Effect[]
  mods?: Mods
  /** Делает всё то же, что шестерня слева. */
  copies?: 'left'
  /** Ей есть чем заняться, только когда в городе стоят такие здания: этого вида, этой гильдии или с манёвром стрелки (hand). Пока их нет, она приходит вчетверо реже. */
  wants?: Kind | GuildId | 'hand'
}

/**
 * Путь стрелки по городу, эти шесть случаев считает ядро:
 * round: один круг, все кольца. rim: круг, потом ещё раз только внешнее кольцо.
 * tall: в каждом секторе касается одного здания, самого высокого уровня (при равенстве ближнего к центру).
 * lame: в нечётный оборот нечётные секторы, в чётный чётные.
 * moon: круг, потом ещё раз ночная половина.
 * swing: в нечётный оборот вперёд, в чётный назад; в полдень нечётного оборота корзина и звон не сбрасываются.
 */
export type Path = 'round' | 'rim' | 'tall' | 'lame' | 'swing' | 'moon'

/** Бонус арки пишется теми же эффектами, что знак сектора, только живёт один раунд. Порядок в списке это порядок знакомства. */
export interface BonusDef {
  id: BonusId
  name: string
  /** Что он делает с сектором. Числа берутся из effects и coins. */
  text: string
  /** Картинка из public/ui/icons без расширения, одна и та же на арке, у сектора и в подсказке. */
  icon: string
  /** Число на медальоне рядом с картинкой: «×2», «+1». */
  badge: string
  /** Цвет медальона и сектора, который держит бонус. */
  tint: string
  effects?: readonly Effect[]
  /** Во сколько раз дороже монеты, которые заработали здания сектора. */
  coins?: number
  /** Не горит, а сразу и навсегда поднимает уровень одному зданию сектора. */
  level?: true
}

export interface HandDef {
  id: HandId
  name: string
  text: string
  path: Path
  effects?: readonly Effect[]
  mods?: Mods
}

export interface SignDef { id: SignId; name: string; text: string; effects: readonly Effect[] }

/** Особый час. */
export interface HourRuleDef {
  id: HourRuleId
  name: string
  text: string
  effects?: readonly Effect[]
  mods?: Mods
  /** Поправка к цели, когда она зависит от числа ходов в раунде: без одного хода из трёх раунд теряет треть, из двух половину. */
  payBy?: Readonly<Record<number, number>>
}

export interface TowerDef {
  id: TowerId
  name: string
  text: string
  sectors: number
  rings: number
  /** На каждой следующей башне зданий за ход больше: начинаем с одного. */
  flow: Flow
  /** Плата за каждый час. Длина списка это длина забега. */
  payments: readonly number[]
  /** Плата первого знакомства: действует, пока системы ещё приходят посреди забега (open.later). Город новичка другой: новинок меньше, зато незнакомое серебро приходит в лучший сектор. */
  first?: readonly number[]
  /** Номера часов, которые всегда особые. */
  special: readonly number[]
  /** Сколько секторов получают знаки в начале забега. */
  signs: number
  /** Куда встают первые здания: гильдия A, гильдия B, рынок. */
  start: readonly [Cell, Cell, Cell]
  rubies: { hour: number; special: number; win: number }
  mods?: Mods
  /** Свойство башни, откликается сразу после стрелки. */
  effects?: readonly Effect[]
  /** Башня открывается сама, когда покорена эта. Нет имени: открыта с самого начала. */
  needsWin?: TowerId
}

export interface RewardDef {
  id: RewardId
  name: string
  text: string
  /** Только за особый час. */
  rich?: true
  weight: number
}

/** Колесо в сердце башни. Положение считается от родителя: радиус это teeth × toothModule / 2, колёса касаются зубьями. */
export interface WheelDef {
  id: WheelId
  name: string
  text: string
  cost: number
  /** Колесо, с которым сцепляется. null только у главной пружины. */
  parent: WheelId | null
  /** Угол от родителя в градусах: 0 вправо, 90 вверх. */
  angle: number
  teeth: number
  /** Без этой победы купить нельзя. */
  needsWin?: TowerId
  /** Пока система не открыта, колеса в сердце башни не видно: рано говорить о том, чего в игре ещё нет. */
  needs?: System
  opens: Opens
}
export interface Opens {
  guilds?: readonly GuildId[]
  towers?: readonly TowerId[]
  hands?: readonly HandId[]
  buildings?: readonly BuildingId[]
  gears?: readonly GearId[]
  signs?: readonly SignId[]
  feature?: Feature
}
/**
 * pocket: карман для одного отложенного здания. wideStand: третья шестерня на витрине.
 * signPick: выбор раскладки знаков из двух. firstGear: медная шестерня в начале забега. freeLook: первое обновление часа бесплатное.
 */
export type Feature = 'pocket' | 'wideStand' | 'signPick' | 'firstGear' | 'freeLook'

/**
 * Система, которая появляется у новичка со временем.
 * gifts: подарок после раунда. growth: сады растут. coils: пружина с витками, обновление часов и молоток. spin: кручение. guilds: вторая гильдия в забеге.
 */
export type System = 'gifts' | 'growth' | 'heart' | 'coils' | 'spin' | 'gears' | 'guilds' | 'silver' | 'forks' | 'signs' | 'special'
/** Порядок в списке это порядок появления. Забег берёт из очереди подряд всё, что в него помещается: номера раундов внутри забега растут. */
export interface OpeningDef {
  system: System
  /** Когда приходит: в начале этого раунда, вместе с забегом (start) или в меню после забега (menu). */
  when: number | 'start' | 'menu'
  /** Имя новинки: «Подарок башни». */
  title: string
  /** Что она даёт, до восьми слов. */
  text: string
  /** Картинка из public/ui/icons без расширения. */
  icon: string
  /** Имя карточки, если оно не совпадает с системой: правило сменилось, и тот, кто читал прежнюю карточку, прочтёт и новую. */
  card?: string
}

/** Шаг обучения. at это имя предмета на экране, until это действие игрока; без until есть кнопка «Понятно». */
export interface LessonDef {
  id: string
  /** До восьми слов. */
  text: string
  at: Anchor
  until?: LessonAction
  /** До этого шага предмета нет на экране: он въезжает вместе со своей запиской. */
  arrives?: true
  /** Здесь решается мысль раунда. На повторе вместо этой записки стоит фраза again и показано лучшее место. */
  key?: true
}
/** Чему учит раунд. order: стрелка проходит здания в этом порядке. near: они стоят рядом. level: здание второго уровня. */
export interface Goal { kind: 'order' | 'near' | 'level'; items: readonly BuildingId[] }
/** Раунд учебного забега: одна мысль, цель картинками и короткие записки на каждый ход. */
export interface SchoolRound {
  /** Чему учит: «Порядок», «Соседи», «Звон», «Уровни». */
  title: string
  /** Плата подобрана так, что без мысли раунда её не собрать. */
  payment: number
  goal: Goal
  turns: readonly (ScriptTurn & { notes: readonly LessonDef[] })[]
  /** Что сказать, когда плата не собралась. */
  again: string
}
/** cell, hand, noon, arch и sign показывает сцена, остальное интерфейс. noon: место, откуда стрелка начинает. turns: три ключа раунда. silver: часы с серебряным зданием. heart лежит в меню. */
export type Anchor =
  | 'cell' | 'hand' | 'noon' | 'arch' | 'sign'
  | 'offers' | 'offer1' | 'offer2' | 'offer3' | 'offer4' | 'offer5' | 'offer6' | 'builds' | 'silver' | 'forecast' | 'key' | 'turns' | 'goal' | 'rule' | 'spring' | 'refresh' | 'demolish' | 'master' | 'undo' | 'speed' | 'book' | 'coins' | 'early' | 'crank' | 'chime' | 'stand' | 'shaft' | 'doors' | 'heart' | 'guilds'
/** caught: город повернули так, что под аркой стоит здание. */
export type LessonAction = 'picked' | 'placed' | 'launched' | 'noon' | 'caught' | 'refreshed' | 'bought' | 'leveled' | 'paid'

// ── 4. Состояние забега ──────────────────────────────────────────────────────────────────────────────────
// Обычный объект без функций: его можно сохранить, сравнить и повторить. apply() никогда не меняет переданное состояние.

/** ring: 0 у центра. sector: 0 сразу после двенадцати. */
export interface Cell { ring: number; sector: number }

/** Состояние генератора из src/core/rng.ts. */
export type RngState = [number, number, number, number]
/** Отдельный поток на каждую цель: лишнее обновление не меняет витрину и развилки. */
export type Stream = 'offers' | 'stand' | 'fork' | 'signs' | 'reward' | 'hour'

/** Ход учебного забега: что лежит в часах и куда это можно поставить. */
export interface ScriptTurn {
  offers: readonly BuildingId[]
  /** Нет списка: куда угодно. Улучшать в уроке тоже можно только эти участки. */
  cells?: readonly Cell[]
}
/** Учебный забег задан целиком: что стоит в начале, плата каждого раунда и все ходы. Случайности, наград и развилок в нём нет. */
export interface Script { start: readonly { id: BuildingId; at: Cell }[]; payments: readonly number[]; turns: readonly ScriptTurn[] }

/** Темп: сколько ходов в раунде, зданий за ход, зданий на подносе и витков за ход. */
export interface Flow { turns: number; builds: number; offers: number; coils: number }

export interface RunSetup {
  seed: string
  tower: TowerId
  hand: HandId
  guilds: readonly [GuildId, GuildId]
  /** Издание правил, по которым начат забег. Забег прошлого издания переводит src/core/legacy.ts. */
  edition?: number
  /** Что открыто на начало забега. Покупки в сердце башни текущий забег не меняют. */
  open: {
    buildings: readonly BuildingId[]; gears: readonly GearId[]; signs: readonly SignId[]; hourRules: readonly HourRuleId[]; systems: readonly System[]; features: readonly Feature[]
    /** Здания, которых игрок ещё не видел. Каждый раунд добавляет к выпадающим одно следующее, и оно приходит первым ходом раунда. */
    queue?: readonly BuildingId[]
    /** Первый забег на новой башне: в первом раунде незнакомых часов нет, очередь начинается со второго. */
    calm?: true
    /** Системы, которые откроются посреди забега: в начале раунда hour система встаёт в systems. Список за забег не меняется, по нему видно, что было закрыто раньше. */
    later?: readonly { system: System; hour: number }[]
    /** Виды бонусов арки, знакомые с начала забега. Нет поля: известны все. */
    bonuses?: readonly BonusId[]
    /** Виды, которые придут посреди забега: в начале раунда hour новый бонус сразу висит на арке. */
    laterBonuses?: readonly { bonus: BonusId; hour: number }[]
    /** До этого раунда арка одна: игрок с ней только знакомится. Нет поля: арок две, как только известны два бонуса. */
    secondGate?: number
  }
  script?: Script
  /** Темп башни и цели раундов до поправок. Забег запоминает их в начале: новая версия игры не меняет правил начатого. */
  flow?: Flow
  goals?: readonly number[]
  /** Раскладка знаков, если игрок выбирал её сам. */
  signs?: readonly (SignId | null)[]
}

/** Арка на ободе. place: место, считая от двенадцати по ходу стрелки. На вокзале арка стоит над двумя узкими местами, здесь первое. */
export interface Gate { place: number; bonus: BonusId }

/**
 * Арки стоят на ободе, а город крутится под ними. Кто стоит под аркой, когда завели ключ, держит её бонус до конца раунда.
 * Каждый ход арки встают в новых местах с новыми бонусами.
 */
export interface Arch {
  /** Арки этого хода. Пусто, пока выбирают подарок или развилку. */
  gates: readonly Gate[]
  /** Кто уже держит бонус: секторы города, они едут вместе с ним. */
  lit: readonly { sector: number; bonus: BonusId }[]
  /** В этом раунде под аркой уже стояло хоть одно здание. */
  caught: boolean
  /** Где арки стояли в прошлый ход: два хода подряд на одном месте они не стоят. */
  past: readonly number[]
  /** Мешок: каждый вид приходит по разу, потом мешок набирают заново. */
  bag: readonly BonusId[]
  rng: RngState
}

export interface Building {
  /** Номер постройки в забеге, не меняется при повороте кольца и улучшении. */
  uid: number
  id: BuildingId
  level: Level
  /** Сад начинает с 1 и растёт каждый полдень. Прочие здания начинают с 0 и растут только от эффектов. */
  growth: number
  /** Спрятано до конца часа. */
  hidden?: true
}

/** Карманные часы со зданием. sector: куда его можно поставить, null у медных: куда угодно. */
export interface Offer { id: BuildingId; sector: number | null }
export interface Gear { uid: number; id: GearId }
export interface StandItem { id: GearId; price: number; sold?: true }

/** Час на дороге забега. */
export interface HourPlan {
  /** Уже умножена на все поправки, это число видит игрок. */
  payment: number
  /** Пусто у обычного часа. */
  rules: readonly HourRuleId[]
  /** Последний час награды не даёт. */
  reward: RewardId | null
}

export type Basket = Partial<Record<GoodId, number>>

/** Что игрок выбирает прямо сейчас вместо стройки. */
export type Choice =
  | { type: 'gear'; options: readonly GearId[] }
  | { type: 'blueprint'; options: readonly BuildingId[] } // после выбора здание сразу ставится в город
  | { type: 'master'; instead?: true }                    // выбрать здание ниже третьего уровня. instead: пришёл вместо шестерни, на валу нет места
  | { type: 'sign'; options: readonly SignId[] }          // выбрать знак и сектор
  | { type: 'fork'; options: readonly [HourPlan, HourPlan] }

export interface RunState {
  setup: RunSetup
  rng: Record<Stream, RngState>
  phase: 'build' | 'choice' | 'won' | 'lost'
  /** Очередь выборов между часами: сначала награда, потом развилка. Первый в списке показан сейчас. */
  choices: readonly Choice[]
  /** Час с 1, ход внутри часа с 1, оборот с начала забега с 1. */
  hour: number
  turn: number
  revolution: number
  /** Монеты в башне. */
  coins: number
  /** Сколько принёс каждый сыгранный ход этого раунда. */
  taken: readonly number[]
  coils: number
  /** Счётчики текущего хода: от них зависят цены и число построек. */
  built: number
  /** 1, если город стоит не так, как в начале хода. */
  rotations: number
  refreshes: number
  /** Снесено за весь забег. */
  demolished: number
  /** Сколько раз за забег звали мастера. В старых сохранениях поля нет. */
  hired?: number
  /** rings[ring][sector]. Секторы считаются в городе: когда город крутят, здания остаются на своих участках. */
  rings: readonly (readonly (Building | null)[])[]
  /** Как стоит город: сектор i виден на месте обода (i + turned) % n. Стрелка всегда начинает с места 0. Нет поля: город стоит прямо. */
  turned?: number
  /** Как он стоял в начале хода. */
  stood?: number
  /** null на месте выбранного здания. */
  offers: readonly (Offer | null)[]
  /** Кого этот ход уже показал до обновления, по порядку: за виток приходят другие. */
  passed?: readonly BuildingId[]
  /** Отложенное здание, если открыт карман. В кармане часы стоят: такое здание можно поставить в любой сектор. */
  pocket: BuildingId | null
  stand: readonly StandItem[]
  /** Обновления витрины в этом раунде: каждое следующее дороже. И шестерни, которые она уже показала. */
  restocks?: number
  unsold?: readonly GearId[]
  /** Шестерни, которые в этом забеге уже показывали. Невзятая приходит ещё раз рядом с новой: читать каждый раз надо одну. */
  shown?: readonly GearId[]
  /** Слева направо: в этом порядке шестерни откликаются. */
  shaft: readonly Gear[]
  /** Знак каждого сектора. */
  signs: readonly (SignId | null)[]
  /** Нет, пока кручение закрыто. */
  arch?: Arch
  /** Текущий час и всё, что о дороге уже известно: у постоянных особых часов правило видно заранее. */
  plan: HourPlan
  road: readonly (HourPlan | null)[]
  /** Поправка к цене товара до конца забега. */
  prices: Partial<Record<GoodId, number>>
  /** Товар и звон, которые переходят в следующий оборот. */
  kept: Basket
  carried: number
  /** Уровень и монеты каждого здания на прошлом ходу: по ним показ узнаёт, что в городе нового. В старых сохранениях поля нет. */
  last?: Readonly<Record<number, readonly [level: number, coins: number]>>
  /** Лишние места на валу из награды. */
  extraSlots: number
  nextUid: number
  stats: RunStats
}

export interface RunStats {
  earned: number
  bestRevolution: number
  bestChime: number
  bestBuilding: { id: BuildingId; coins: number } | null
  launches: number
  specialPaid: number
  hoursPaid: number
}

// ── 5. Команды ───────────────────────────────────────────────────────────────────────────────────────────

export type Command =
  /** offer: номер часов с нуля или 'pocket'. На такое же здание ниже третьего уровня: улучшение. */
  | { type: 'build'; offer: number | 'pocket'; at: Cell }
  | { type: 'stash'; offer: number }
  /** Повернуть город: сектор 0 встаёт на место обода to. Витков не стоит, крутить можно сколько угодно. */
  | { type: 'spin'; to: number }
  /** За витки поднос показывает другие здания, а витрина другие шестерни. */
  | { type: 'refresh' }
  | { type: 'restock' }
  | { type: 'demolish'; at: Cell }
  /** Позвать мастера за витки: он поднимет уровень здания. */
  | { type: 'hire'; at: Cell }
  /** slot: какую шестерню сменит новая, когда вал полон. Половина цены старой идёт в зачёт. */
  | { type: 'buyGear'; item: number; slot?: number }
  | { type: 'moveGear'; from: number; to: number }
  /** Завести ключ: оборот, полдень и плата, если пришло время. slow: неспешный показ, у каждого здания вдвое больше времени. */
  | { type: 'launch'; slow?: true }
  /** Заплатить досрочно, если монет уже хватает. */
  | { type: 'payEarly' }
  /** Последний оборот часа: подкрутить пружину, виток за звон этого оборота. */
  | { type: 'crank' }
  /** Ответ на первый выбор из choices. at нужен чертежу и мастеру, sector знаку. option -1 отказывается от награды. */
  | { type: 'choose'; option: number; at?: Cell; sector?: number }
  | { type: 'surrender' }

/** Почему команда не прошла. Интерфейс показывает готовую фразу из src/content/words.ts. */
export type Refusal =
  | 'notNow' | 'noCoils' | 'noOffer' | 'cellTaken' | 'wrongTime' | 'cellEmpty' | 'topLevel' | 'onlyOne'
  | 'noBuildsLeft' | 'shaftFull' | 'pocketFull' | 'noCoins' | 'badTarget' | 'buildFirst' | 'notHere' | 'idle' | 'more'
  /** Город в этом раунде не крутится. Шестерню в этом раунде уже купили. */
  | 'frozen' | 'oneGear'

export type Result = { ok: true; state: RunState; log: Log } | { ok: false; why: Refusal }

/** Ядро отдаёт наружу только это. Все функции чистые. */
export interface Core {
  start(setup: RunSetup): { state: RunState; log: Log }
  apply(state: RunState, command: Command): Result
  /** Что принесёт оборот, если завести ключ прямо сейчас. Считает тот же код, что и launch. */
  forecast(state: RunState): Forecast
  /** Прогноз после нескольких команд подряд. */
  preview(state: RunState, commands: readonly Command[]): Preview
  /** Действующие числа правил со всеми поправками. */
  rules(state: RunState): Rules
  /** Раунд с первого хода: s это его первое состояние, здания придут другие. */
  rewind(s: RunState, seed: string): RunState
  /** Забег прошлой версии: продолжается с того же места, темп остаётся его собственным, цели не растут. */
  adopt(s: RunState): RunState
}

export type Preview =
  | { ok: false; why: Refusal }
  | {
      ok: true
      forecast: Forecast
      /** На сколько монет изменится оборот. */
      diff: number
      /** Сколько витков это стоит. */
      coils: number
      /** Поставленное или улучшенное здание. */
      uid: number | null
      /** Кого оно запустит за оборот. */
      launches: readonly number[]
      /** Как изменится доход других зданий, только ненулевое. */
      gains: Readonly<Record<number, number>>
    }

/** Что здание даёт за ход: эти числа стоят над его крышей. */
export interface Yield {
  runs: number
  coins: number
  chime: number
  coils?: number
  /** Товар, который здание положило или сделало. */
  made?: Basket
  /** Цех и лавка: сколько подходящего товара ехало в корзине, когда до здания дошла стрелка, и сколько из него пошло в дело. came больше took: здание не успевает. */
  came?: number
  took?: number
  /** Сколько раз оно запустило других. */
  launched?: number
}

export interface Forecast {
  /** Скрыт туманом: числа есть, но интерфейс их не показывает. */
  hidden: boolean
  coins: number
  /** Звон к полудню. */
  chime: number
  /** Цепочка по порядку: номера для циферблата и путь товара. */
  steps: readonly { uid: number; by: 'hand' | 'launch'; coins: number; chime: number }[]
  byBuilding: Readonly<Record<number, Yield>>
  /** Товар, который пропадёт в полдень. */
  wasted: Basket
  /** Из чего сложились монеты сверх того, что город принёс бы сам, если бы стоял как в начале хода. order: поворот сменил порядок. arch: все бонусы арок. gates: сколько из них дала каждая нынешняя арка. */
  parts: { order: number; arch: number; gates: readonly number[] }
  log: Log
}

// ── 6. Журнал событий ────────────────────────────────────────────────────────────────────────────────────
// t: секунды от начала журнала на скорости ×1. Одинаковое t бывает у событий, которые видны вместе.
// Сцена, счётчики и звук берут всё нужное отсюда и сами ничего не считают.
// Все t оборота лежат на сетке в восьмую часть доли beat, поэтому город играет в ритм (правила темпа: pace в rules.ts).

export interface Log {
  events: readonly GameEvent[]
  duration: number
  /** Длина одной доли в секундах. У журнала стройки 0: там ритма нет. */
  beat: number
}

/** Кто это сделал. */
/** bonus: бонус арки, номер его сектора. */
export type Source = { building: number } | { gear: number } | { sign: number } | { bonus: number } | { hand: true } | { hourRule: HourRuleId } | { player: true }

export type GameEvent = { t: number } & (
  // стройка
  | { type: 'built'; building: Building; at: Cell; source: Source }
  | { type: 'leveled'; uid: number; at: Cell; level: Level; source: Source }
  | { type: 'demolished'; uid: number; at: Cell }
  | { type: 'rotated'; ring: number; by: number; source: Source }
  /** Город повернулся: сектор 0 стоял на месте обода from, теперь стоит на to. */
  | { type: 'spun'; from: number; to: number }
  /** Арки встали в новых местах. fresh: этот вид игрок видит впервые. Прежние бонусы гаснут вместе с paid. */
  | { type: 'gates'; gates: readonly Gate[]; fresh?: BonusId }
  | { type: 'offers'; offers: readonly (Offer | null)[]; refreshed: boolean }
  | { type: 'stashed'; building: BuildingId }
  /** refreshed: витрину обновили за витки. */
  | { type: 'stand'; items: readonly StandItem[]; refreshed?: true }
  | { type: 'gearAdded'; gear: Gear; slot: number }
  | { type: 'gearRemoved'; gear: Gear; slot: number; broken: boolean }
  | { type: 'gearMoved'; from: number; to: number }
  | { type: 'signPlaced'; sector: number; sign: SignId | null }
  | { type: 'coils'; amount: number; total: number; source: Source }
  // оборот
  | { type: 'start'; revolution: number; chime: number; basket: Basket }
  /** Стрелка движется от места обода from к месту to за duration. how: step обычный шаг, остальное манёвр, новый круг или дополнительный участок. */
  | { type: 'hand'; from: number; to: number; duration: number; how: 'step' | 'stay' | 'back' | 'jump' | 'pass' | 'rim' | 'over'; source?: Source }
  /** order: номер в цепочке с 1. runs: какое это срабатывание здания за оборот. span: сколько секунд ему дано. told: здание рассказывает о себе, остальные стрелка проезжает. */
  | { type: 'activate'; uid: number; at: Cell; order: number; runs: number; by: 'hand' | 'launch'; span: number; told: boolean; source?: Source }
  /** Здание не сработало: спрятано или пружина на пределе. */
  | { type: 'blocked'; uid: number; at: Cell; why: 'hidden' | 'worn' }
  /** Отклик на чужое событие: здание, знак или шестерня подаёт знак, что помогла. */
  | { type: 'react'; source: Source }
  | { type: 'put'; good: GoodId; amount: number; basket: Basket; source: Source }
  | { type: 'convert'; from: Basket; into: Basket; basket: Basket; source: Source }
  | { type: 'sell'; goods: Basket; basket: Basket; source: Source }
  | { type: 'take'; goods: Basket; basket: Basket; source: Source; why: 'pay' | 'keep' | 'lose' }
  /** amount = base × chime без дробной части. total: монеты за оборот. */
  | { type: 'coins'; base: number; chime: number; amount: number; total: number; source: Source }
  | { type: 'chime'; before: number; after: number; source: Source }
  | { type: 'grow'; uid: number; at: Cell; amount: number; growth: number; source: Source }
  | { type: 'price'; good: GoodId; price: number; source: Source }
  | { type: 'hidden'; uid: number; at: Cell; hidden: boolean; source: Source }
  | { type: 'twelve' }
  | { type: 'noon'; coins: number; wasted: Basket; total: number }
  // плата и дорога
  | { type: 'paid'; payment: number; coins: number; early: boolean }
  | { type: 'short'; missing: number; delayed: boolean }
  | { type: 'choice'; choice: Choice }
  | { type: 'hour'; hour: number; plan: HourPlan }
  | { type: 'turn'; hour: number; turn: number; revolution: number }
  | { type: 'won'; rubies: number }
  | { type: 'lost'; missing: number; rubies: number }
)

// ── 7. Профиль ───────────────────────────────────────────────────────────────────────────────────────────
// Хранится отдельно от забега. Настройки игрока лежат в src/app/settings.ts.

export interface Profile {
  rubies: number
  /** Купленные колёса. */
  wheels: readonly WheelId[]
  runs: number
  /** Покорённые башни. Нет записи: победы не было. Число осталось от ступеней сложности и больше ничего не значит. */
  wins: Partial<Record<TowerId, number>>
  /** Для справочника: что игрок уже держал в руках. */
  seen: { buildings: readonly BuildingId[]; gears: readonly GearId[]; signs: readonly SignId[]; hourRules: readonly HourRuleId[] }
  /** Пройденные шаги обучения и показанные подсказки. */
  hints: readonly string[]
  systems: readonly System[]
  /** Бонусы арки, которые игрок уже встречал. Нет поля у того, кто открыл всё сразу: он знает все. */
  bonuses?: readonly BonusId[]
  /** Сколько арок сразу игрок уже видел. Нет поля: с нынешней аркой он ещё не знаком. */
  gates?: number
  records: { bestRevolution: number; bestChime: number; fastestWin: Partial<Record<TowerId, number>> }
}
