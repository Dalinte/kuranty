import type { Opens, WheelDef } from '../core/types.ts'

const third: readonly WheelDef[] = [
  { id: 'alchemists', name: 'Алхимики', cost: 16, parent: 'smugglers', angle: 170, teeth: 24, needs: 'guilds', opens: { guilds: ['alchemists'] },
    text: 'Открывает гильдию алхимиков: они превращают товар и сами здания.' },
  { id: 'ghosts', name: 'Призраки', cost: 18, parent: 'alchemists', angle: 100, teeth: 24, needs: 'guilds', opens: { guilds: ['ghosts'] },
    text: 'Открывает гильдию призраков: снесённые здания продолжают им служить.' },
  { id: 'moresigns', name: 'Ящик гравёра', cost: 10, parent: 'station', angle: 145, teeth: 16, needs: 'signs', opens: { signs: ['magnet', 'trade', 'busy', 'solid', 'tailwind', 'hungry'] },
    text: 'Добавляет на циферблат ещё шесть знаков.' },
  { id: 'craftbox', name: 'Ящик ремесленника', cost: 11, parent: 'paperbox', angle: 220, teeth: 18, needs: 'gears', opens: { gears: ['maul', 'thirdeye', 'seal', 'awning', 'bellows'] },
    text: 'Добавляет на витрину Кувалду, Третий глаз, Сургучную печать, Второй навес и Меха.' },
]

const second: readonly WheelDef[] = [
  { id: 'lunatics', name: 'Лунатики', cost: 12, parent: 'clockmakers', angle: 95, teeth: 24, needs: 'guilds', opens: { guilds: ['lunatics'] },
    text: 'Открывает гильдию лунатиков: они копят днём и тратят [[ночь|ночью]].' },
  { id: 'smugglers', name: 'Контрабандисты', cost: 14, parent: 'lunatics', angle: 80, teeth: 24, needs: 'guilds', opens: { guilds: ['smugglers'] },
    text: 'Открывает гильдию контрабандистов: они любят пустые улицы.' },
  { id: 'astro', name: 'Астрономические часы', cost: 20, parent: 'station', angle: 25, teeth: 30, needsWin: 'station', opens: { towers: ['astro'] },
    text: 'Открывает башню, где кольца каждый полдень поворачиваются сами.' },
  { id: 'moon', name: 'Лунная стрелка', cost: 12, parent: 'reverse', angle: 85, teeth: 18, needs: 'gears', opens: { hands: ['moon'] },
    text: 'Открывает стрелку, которая дважды проходит [[ночь|ночную]] половину.' },
  { id: 'nightbox', name: 'Ночной ящик', cost: 10, parent: 'toolbox', angle: 215, teeth: 18, needs: 'gears', opens: { gears: ['moonstone', 'sunbeam', 'emptypocket', 'lockpick'] },
    text: 'Добавляет на витрину Лунный камень, Солнечный зайчик, Дырявый карман и Отмычку.' },
  { id: 'paperbox', name: 'Ящик с бумагами', cost: 9, parent: 'suburb', angle: 250, teeth: 18, needs: 'gears', opens: { gears: ['penny', 'ledger', 'draft', 'bobbin'] },
    text: 'Добавляет на витрину Медный грош, Расписку, Черновик и Катушку.' },
  { id: 'steelbox', name: 'Стальной ящик', cost: 14, parent: 'secretbox', angle: 250, teeth: 20, needs: 'gears', opens: { gears: ['temper', 'dynamo'] },
    text: 'Добавляет на витрину золото: Закалённую сталь и Динамо.' },
]

// Сердце башни: прокачка между забегами. Колесо покупается за рубины, встаёт на ось и цепляется зубьями за родителя.
// Каждое колесо открывает новое в игре. Прибавок к числам здесь нет.

/** Модуль зуба: радиус колеса равен teeth × toothModule / 2, расстояние до родителя равно сумме радиусов. */
export const toothModule = 0.1

/** Открыто с самого начала. Здания гильдии открываются вместе с гильдией. */
export const startOpen: Opens = {
  guilds: ['bakers', 'ringers'],
  towers: ['kitchen'],
  hands: ['hour'],
  buildings: ['house', 'market', 'pier', 'chapel', 'tavern', 'post', 'square', 'keymaker', 'fountain', 'watchtower'],
  gears: ['butterfly', 'fork', 'loupe', 'scales', 'oil', 'ladle', 'rattle', 'trowel', 'rooster', 'clapper', 'can', 'moneybox', 'knocker', 'gong'],
  signs: ['double', 'golden', 'booming', 'lavish', 'blooming', 'desert'],
}

export const wheels: readonly WheelDef[] = [
  { id: 'mainspring', name: 'Главная пружина', cost: 0, parent: null, angle: 0, teeth: 34, opens: {},
    text: 'Приводит в ход всё остальное.' },

  // гильдии
  { id: 'gardeners', name: 'Садовники', cost: 6, parent: 'mainspring', angle: 165, teeth: 24, needs: 'guilds', opens: { guilds: ['gardeners'] },
    text: 'Открывает гильдию садовников: их сады растут каждый полдень.' },
  { id: 'clockmakers', name: 'Часовщики', cost: 10, parent: 'gardeners', angle: 135, teeth: 24, needs: 'guilds', opens: { guilds: ['clockmakers'] },
    text: 'Открывает гильдию часовщиков: они управляют стрелкой.' },

  // башни
  { id: 'townhall', name: 'Ратуша', cost: 5, parent: 'mainspring', angle: 90, teeth: 28, needsWin: 'kitchen', opens: { towers: ['townhall'] },
    text: 'Открывает ратушу: двенадцать секторов, три кольца, восемь плат.' },
  { id: 'station', name: 'Вокзал', cost: 15, parent: 'townhall', angle: 90, teeth: 30, needsWin: 'townhall', opens: { towers: ['station'] },
    text: 'Открывает вокзал: двадцать четыре узких сектора и двенадцать плат.' },

  // стрелки
  { id: 'minute', name: 'Минутная стрелка', cost: 5, parent: 'mainspring', angle: 15, teeth: 18, needs: 'gears', opens: { hands: ['minute'] },
    text: 'Открывает стрелку, которая дважды проходит внешнее кольцо.' },
  { id: 'heavy', name: 'Тяжёлая стрелка', cost: 7, parent: 'minute', angle: 50, teeth: 20, needs: 'gears', opens: { hands: ['heavy'] },
    text: 'Открывает стрелку, которая любит здания высокого уровня.' },
  { id: 'generous', name: 'Щедрая стрелка', cost: 8, parent: 'minute', angle: -20, teeth: 18, needs: 'gears', opens: { hands: ['generous'] },
    text: 'Открывает стрелку, с которой строят по два здания за ход.' },
  { id: 'reverse', name: 'Обратная стрелка', cost: 10, parent: 'heavy', angle: 65, teeth: 18, needs: 'gears', opens: { hands: ['reverse'] },
    text: 'Открывает стрелку, которая ходит туда и обратно.' },
  { id: 'lame', name: 'Хромая стрелка', cost: 10, parent: 'generous', angle: 10, teeth: 18, needs: 'gears', opens: { hands: ['lame'] },
    text: 'Открывает стрелку, которая шагает через сектор.' },

  // шестерни
  { id: 'copperbox', name: 'Медный ящик', cost: 4, parent: 'mainspring', angle: 225, teeth: 16, needs: 'gears', opens: { gears: ['lattice', 'vane', 'broom'] },
    text: 'Добавляет на витрину три медные шестерни: Решётку, Флюгер и Метёлку.' },
  { id: 'silverbox', name: 'Серебряный ящик', cost: 7, parent: 'copperbox', angle: 200, teeth: 18, needs: 'gears', opens: { gears: ['plane', 'ratchet', 'cam', 'mirror'] },
    text: 'Добавляет на витрину Рубанок, Храповик, Кулачок и Зеркальце.' },
  { id: 'toolbox', name: 'Ящик с инструментом', cost: 7, parent: 'silverbox', angle: 250, teeth: 16, needs: 'gears', opens: { gears: ['compass', 'mug', 'bottom'] },
    text: 'Добавляет на витрину Циркуль, Кружку чая и Двойное дно.' },
  { id: 'goldbox', name: 'Золотой ящик', cost: 12, parent: 'silverbox', angle: 165, teeth: 20, needs: 'gears', opens: { gears: ['twin', 'crown', 'cookbook'] },
    text: 'Добавляет на витрину золото: Двойника, Корону и Книгу рецептов.' },
  { id: 'secretbox', name: 'Потайной ящик', cost: 12, parent: 'goldbox', angle: 215, teeth: 20, needs: 'gears', opens: { gears: ['flywheel', 'fuse', 'chisel'] },
    text: 'Добавляет на витрину золото: Маховик, Запасную пружину и Резец.' },
  { id: 'widestand', name: 'Широкая витрина', cost: 8, parent: 'copperbox', angle: 280, teeth: 16, needs: 'gears', opens: { feature: 'wideStand' },
    text: 'На витрине лежат четыре шестерни вместо трёх.' },
  { id: 'firstgear', name: 'Подарок часовщика', cost: 12, parent: 'widestand', angle: 255, teeth: 20, needs: 'gears', opens: { feature: 'firstGear' },
    text: 'Забег начинается с выбора одной медной шестерни из трёх.' },

  // город
  { id: 'fairground', name: 'Площадь', cost: 5, parent: 'mainspring', angle: 305, teeth: 18, needs: 'silver', opens: { buildings: ['fair', 'theatre'] },
    text: 'Добавляет в город ярмарку и театр.' },
  { id: 'suburb', name: 'Окраина', cost: 6, parent: 'fairground', angle: 262, teeth: 18, needs: 'silver', opens: { buildings: ['warehouse', 'booth'] },
    text: 'Добавляет в город склад и балаган.' },
  { id: 'pocket', name: 'Карман', cost: 8, parent: 'fairground', angle: 342, teeth: 20, needs: 'silver', opens: { feature: 'pocket' },
    text: 'Одно здание можно отложить. В кармане часы стоят, и потом оно встанет в любой сектор.' },
  { id: 'freelook', name: 'Щедрый мастер', cost: 7, parent: 'pocket', angle: 300, teeth: 16, needs: 'silver', opens: { feature: 'freeLook' },
    text: 'На первом ходу каждого часа одно обновление бесплатное.' },

  // знаки
  { id: 'signs', name: 'Новые знаки', cost: 6, parent: 'townhall', angle: 155, teeth: 18, needs: 'signs', opens: { signs: ['rusty', 'winding', 'mirrored', 'lucky'] },
    text: 'Добавляет на циферблат четыре знака: ржавый, заводной, зеркальный и счастливый.' },
  { id: 'signpick', name: 'Гравёр', cost: 8, parent: 'signs', angle: 110, teeth: 16, needs: 'signs', opens: { feature: 'signPick' },
    text: 'Перед забегом можно выбрать одну раскладку знаков из двух.' },
  ...second,
  ...third,
]
