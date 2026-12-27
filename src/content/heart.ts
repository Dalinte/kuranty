import type { Opens, WheelDef, WheelId } from '../core/types.ts'

const third: readonly WheelDef[] = [
  { id: 'alchemists', name: 'Алхимики', cost: 16, parent: 'smugglers', angle: 170, teeth: 24, needs: 'guilds', opens: { guilds: ['alchemists'] },
    text: 'Приводит алхимиков. Они превращают дешёвый товар в дорогой.' },
  { id: 'ghosts', name: 'Призраки', cost: 18, parent: 'alchemists', angle: 100, teeth: 24, needs: 'guilds', opens: { guilds: ['ghosts'] },
    text: 'Приводит призраков. Снесённые здания продолжают им служить.' },
  { id: 'moresigns', name: 'Ящик гравёра', cost: 10, parent: 'signs', angle: 35, teeth: 16, needs: 'signs', opens: { signs: ['magnet', 'trade', 'busy', 'solid', 'tailwind', 'hungry'] },
    text: 'Приносит ещё шесть знаков.' },
  { id: 'craftbox', name: 'Ящик ремесленника', cost: 11, parent: 'paperbox', angle: 220, teeth: 18, needs: 'gears', opens: { gears: ['maul', 'thirdeye', 'seal', 'awning', 'bellows'] },
    text: 'Кладёт на витрину Кувалду, Третий глаз, Сургучную печать, Второй навес и Меха.' },
]

const second: readonly WheelDef[] = [
  { id: 'lunatics', name: 'Лунатики', cost: 12, parent: 'clockmakers', angle: 95, teeth: 24, needs: 'guilds', opens: { guilds: ['lunatics'] },
    text: 'Приводит лунатиков. Днём они копят, а [[ночь|ночью]] тратят всё сразу.' },
  { id: 'smugglers', name: 'Контрабандисты', cost: 14, parent: 'lunatics', angle: 80, teeth: 24, needs: 'guilds', opens: { guilds: ['smugglers'] },
    text: 'Приводит контрабандистов. Чем больше пустых мест в городе, тем они богаче.' },
  { id: 'moon', name: 'Лунная стрелка', cost: 12, parent: 'reverse', angle: 85, teeth: 18, needs: 'gears', opens: { hands: ['moon'] },
    text: 'Даёт новую стрелку: [[ночь|ночная]] половина города срабатывает дважды.' },
  { id: 'nightbox', name: 'Ночной ящик', cost: 10, parent: 'toolbox', angle: 215, teeth: 18, needs: 'gears', opens: { gears: ['moonstone', 'sunbeam', 'emptypocket', 'lockpick'] },
    text: 'Кладёт на витрину Лунный камень, Солнечный зайчик, Дырявый карман и Отмычку.' },
  { id: 'paperbox', name: 'Ящик с бумагами', cost: 9, parent: 'suburb', angle: 250, teeth: 18, needs: 'gears', opens: { gears: ['penny', 'ledger', 'draft', 'bobbin'] },
    text: 'Кладёт на витрину Медный грош, Расписку, Черновик и Катушку.' },
  { id: 'steelbox', name: 'Стальной ящик', cost: 14, parent: 'secretbox', angle: 250, teeth: 20, needs: 'gears', opens: { gears: ['temper', 'dynamo'] },
    text: 'Кладёт на витрину золото: Закалённую сталь и Динамо.' },
]

// Сердце башни: прокачка между забегами. Колесо покупается за рубины, встаёт на ось и цепляется зубьями за родителя.
// Каждое колесо открывает новое в игре. Прибавок к числам здесь нет.

/** Модуль зуба: радиус колеса равен teeth × toothModule / 2, расстояние до родителя равно сумме радиусов. */
export const toothModule = 0.1

/** Открыто с самого начала. Здания гильдии открываются вместе с гильдией. */
export const startOpen: Opens = {
  guilds: ['bakers', 'ringers'],
  hands: ['hour'],
  buildings: ['house', 'market', 'pier', 'chapel', 'tavern', 'post', 'square', 'keymaker', 'fountain', 'watchtower'],
  gears: ['butterfly', 'fork', 'loupe', 'scales', 'oil', 'ladle', 'rattle', 'trowel', 'rooster', 'clapper', 'can', 'moneybox', 'knocker', 'gong'],
  signs: ['double', 'golden', 'booming', 'lavish', 'blooming', 'desert'],
}

/** Колёса, которых больше нет, и сколько рубинов за них вернуть: башни теперь открываются победой. */
export const retired: Readonly<Record<WheelId, number>> = { townhall: 5, station: 15, astro: 20 }

export const wheels: readonly WheelDef[] = [
  // На первые пять рубинов есть выбор: садовники, минутная стрелка или два новых здания. Все три играют уже в следующем забеге,
  // поэтому садовников видно до второй гильдии: она приходит вместе с этим забегом.
  { id: 'mainspring', name: 'Главная пружина', cost: 0, parent: null, angle: 0, teeth: 34, opens: {},
    text: 'Приводит в ход всё остальное.' },

  // гильдии
  { id: 'gardeners', name: 'Садовники', cost: 5, parent: 'mainspring', angle: 165, teeth: 24, opens: { guilds: ['gardeners'] },
    text: 'Приводит садовников. Их сады растут каждый ход и приносят всё больше.' },
  { id: 'clockmakers', name: 'Часовщики', cost: 10, parent: 'gardeners', angle: 135, teeth: 24, needs: 'guilds', opens: { guilds: ['clockmakers'] },
    text: 'Приводит часовщиков. Они задерживают стрелку и отправляют её назад.' },

  // стрелки
  { id: 'minute', name: 'Минутная стрелка', cost: 5, parent: 'mainspring', angle: 15, teeth: 18, needs: 'gears', opens: { hands: ['minute'] },
    text: 'Даёт новую стрелку: здания у края циферблата срабатывают дважды.' },
  { id: 'heavy', name: 'Тяжёлая стрелка', cost: 7, parent: 'minute', angle: 50, teeth: 20, needs: 'gears', opens: { hands: ['heavy'] },
    text: 'Даёт новую стрелку: здания высокого уровня срабатывают дважды.' },
  { id: 'generous', name: 'Щедрая стрелка', cost: 8, parent: 'minute', angle: -20, teeth: 18, needs: 'gears', opens: { hands: ['generous'] },
    text: 'Даёт новую стрелку: за ход ставишь сразу два здания.' },
  { id: 'reverse', name: 'Обратная стрелка', cost: 10, parent: 'heavy', angle: 65, teeth: 18, needs: 'gears', opens: { hands: ['reverse'] },
    text: 'Даёт новую стрелку: она ходит туда и обратно.' },
  { id: 'lame', name: 'Хромая стрелка', cost: 10, parent: 'generous', angle: 10, teeth: 18, needs: 'gears', opens: { hands: ['lame'] },
    text: 'Даёт новую стрелку: она шагает через один, зато здания срабатывают трижды.' },

  // шестерни
  { id: 'copperbox', name: 'Медный ящик', cost: 4, parent: 'mainspring', angle: 225, teeth: 16, needs: 'gears', opens: { gears: ['lattice', 'vane', 'broom'] },
    text: 'Кладёт на витрину три новые шестерни: Решётку, Флюгер и Метёлку.' },
  { id: 'silverbox', name: 'Серебряный ящик', cost: 7, parent: 'copperbox', angle: 200, teeth: 18, needs: 'gears', opens: { gears: ['plane', 'ratchet', 'cam', 'mirror'] },
    text: 'Кладёт на витрину Рубанок, Храповик, Кулачок и Зеркальце.' },
  { id: 'toolbox', name: 'Ящик с инструментом', cost: 7, parent: 'silverbox', angle: 250, teeth: 16, needs: 'gears', opens: { gears: ['compass', 'mug', 'bottom'] },
    text: 'Кладёт на витрину Циркуль, Кружку чая и Двойное дно.' },
  { id: 'goldbox', name: 'Золотой ящик', cost: 12, parent: 'silverbox', angle: 165, teeth: 20, needs: 'gears', opens: { gears: ['twin', 'crown', 'cookbook'] },
    text: 'Кладёт на витрину золото: Двойника, Корону и Книгу рецептов.' },
  { id: 'secretbox', name: 'Потайной ящик', cost: 12, parent: 'goldbox', angle: 215, teeth: 20, needs: 'gears', opens: { gears: ['flywheel', 'fuse', 'chisel'] },
    text: 'Кладёт на витрину золото: Маховик, Запасную пружину и Резец.' },
  { id: 'widestand', name: 'Широкая витрина', cost: 8, parent: 'copperbox', angle: 280, teeth: 16, needs: 'gears', opens: { feature: 'wideStand' },
    text: 'Витрина показывает три шестерни вместо двух.' },
  { id: 'firstgear', name: 'Подарок часовщика', cost: 12, parent: 'widestand', angle: 255, teeth: 20, needs: 'gears', opens: { feature: 'firstGear' },
    text: 'Забег начинается с подарка: одной медной шестерни из двух.' },

  // город
  { id: 'fairground', name: 'Площадь', cost: 5, parent: 'mainspring', angle: 305, teeth: 18, needs: 'silver', opens: { buildings: ['fair', 'theatre'] },
    text: 'Добавляет в часы два новых здания: ярмарку и театр.' },
  { id: 'suburb', name: 'Окраина', cost: 6, parent: 'fairground', angle: 262, teeth: 18, needs: 'silver', opens: { buildings: ['warehouse', 'booth'] },
    text: 'Добавляет в часы два новых здания: склад и балаган.' },
  { id: 'pocket', name: 'Карман', cost: 8, parent: 'fairground', angle: 342, teeth: 20, needs: 'silver', opens: { feature: 'pocket' },
    text: 'Одно здание можно отложить на потом. Из кармана оно встанет куда угодно.' },
  { id: 'freelook', name: 'Щедрый мастер', cost: 7, parent: 'pocket', angle: 300, teeth: 16, needs: 'silver', opens: { feature: 'freeLook' },
    text: 'В начале каждого раунда первое обновление часов бесплатное.' },

  // знаки
  { id: 'signs', name: 'Новые знаки', cost: 6, parent: 'mainspring', angle: 90, teeth: 18, needs: 'signs', opens: { signs: ['rusty', 'winding', 'mirrored', 'lucky'] },
    text: 'Приносит четыре новых знака: ржавый, заводной, зеркальный и счастливый.' },
  { id: 'signpick', name: 'Гравёр', cost: 8, parent: 'signs', angle: 115, teeth: 16, needs: 'signs', opens: { feature: 'signPick' },
    text: 'Перед забегом ты сам выбираешь, какие знаки лягут на циферблат.' },
  ...second,
  ...third,
]
