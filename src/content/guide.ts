import type { Anchor, BonusId, BuildingId, Cell, GuildId, LessonAction, OpeningDef, SchoolRound, System, TowerId } from '../core/types.ts'

// Путь новичка. Одна мысль за раунд, одна новая система за забег, в записке не больше восьми слов.
// Учим делом: плата учебного раунда не собирается, пока игрок не поймёт, чему раунд учит.

const at = (ring: number, ...sectors: number[]): Cell[] => sectors.map((sector) => ({ ring, sector }))

/** В начале стоит один рынок: всю цепочку игрок строит сам и видит, как зерно, мука и хлеб втрое дорожают. */
export const schoolStart: readonly { id: BuildingId; at: Cell }[] = [{ id: 'market', at: { ring: 0, sector: 5 } }]

export const school: readonly SchoolRound[] = [
  // Плату проверяет полным перебором tools/school.ts: понявший собирает её из любого города.
  // Ходы приносят 3, 12 и 29 монет, вместе 44. Пекарня до мельницы даёт за раунд 29, поэтому плата 40.
  { title: 'Порядок', payment: 40, goal: { kind: 'order', items: ['field', 'mill', 'bakery', 'market'] },
    again: 'Сначала мука, потом хлеб: пекарню ставь после мельницы.',
    turns: [
      // Поле встаёт сразу после двенадцати: стрелка стоит рядом, и видно, кого она тронет первым. Для часовни место раньше монет останется при любой застройке.
      { offers: ['field'], cells: at(0, 0), notes: [
        { id: 'take', at: 'offer1', until: 'picked', text: 'Возьми поле.' },
        { id: 'place', at: 'cell', until: 'placed', text: 'Поставь сюда: стрелка тронет его первым.' },
        { id: 'wind', at: 'key', until: 'launched', text: 'Поверни ключ.' },
        { id: 'ride', at: 'hand', until: 'noon', text: 'Зерно едет в корзине стрелки на рынок.' },
      ] },
      { offers: ['mill'], cells: at(0, 2, 3), notes: [
        { id: 'target', at: 'coins', text: 'Собери столько монет, иначе раунд начнётся заново.' },
        { id: 'mill', at: 'offer1', until: 'picked', text: 'Мельница смелет зерно в муку.' },
        { id: 'between', at: 'cell', until: 'placed', text: 'Поставь её между полем и рынком.' },
        { id: 'forecast', at: 'forecast', text: 'Столько монет принесёт этот ход.' },
      ] },
      // Первое решение игрока: места есть и до мельницы, и после рынка.
      { offers: ['bakery'], cells: at(0, 1, 2, 3, 4, 6, 7), notes: [
        { id: 'bakery', at: 'offer1', until: 'picked', text: 'Пекарня печёт из муки хлеб.' },
        { id: 'where', at: 'goal', until: 'placed', key: true, text: 'Куда её поставить? Картинка подскажет.' },
      ] },
    ] },
  // Улучшение идёт раньше любого выбора: с третьего раунда на подносе лежат здания, которые уже стоят, и игрок должен знать, что их ставят поверх старых.
  // Учат этому сами ходы, а не плата: в часах лежит одно здание, и встаёт оно только поверх такого же. Любой город приносит 38, 56 и 58, вместе 152.
  { title: 'Улучшение', payment: 150, goal: { kind: 'level', items: ['field', 'market'] },
    again: 'Поставь такое же здание поверх старого.',
    turns: [
      // Зерна становится вдвое больше, и над рынком видно «4 из 6»: зачем улучшать рынок, игрок понимает сам.
      { offers: ['field'], cells: at(0, 0), notes: [
        { id: 'level', at: 'offer1', until: 'picked', text: 'Такое же поле сделает старое сильнее.' },
        { id: 'over', at: 'cell', until: 'placed', key: true, text: 'Поставь новое поле поверх старого.' },
      ] },
      { offers: ['market'], cells: at(0, 5), notes: [
        { id: 'crowded', at: 'offer1', until: 'picked', text: 'Рынок не успевает продать весь хлеб.' },
        { id: 'over-market', at: 'cell', until: 'placed', text: 'Поставь новый рынок поверх старого.' },
      ] },
      { offers: ['house'], cells: [...at(0, 6, 7), ...at(1, 5, 6)], notes: [
        { id: 'house', at: 'offer1', until: 'picked', text: 'Дом сам приносит монеты.' },
        { id: 'home', at: 'cell', until: 'placed', text: 'Поставь его на свободное место.' },
        { id: 'undo', at: 'undo', arrives: true, text: 'Передумал? Отмени ход.' },
      ] },
    ] },
  // Два дома вплотную с первого хода дают за раунд от 196, врозь обычно 186, поэтому плата 195.
  { title: 'Соседи', payment: 195, goal: { kind: 'near', items: ['house', 'house'] },
    again: 'Ставь дома вплотную: каждый сосед приносит монеты.',
    turns: [
      { offers: ['house'], notes: [
        { id: 'near', at: 'offer1', until: 'picked', text: 'Соседние дома приносят больше.' },
        { id: 'beside', at: 'cell', until: 'placed', key: true, text: 'Поставь второй дом вплотную к первому.' },
      ] },
      { offers: ['house', 'bakery'], notes: [{ id: 'choose', at: 'offers', until: 'picked', text: 'Улучшай старое или строй новое.' }] },
      { offers: ['house', 'mill', 'field'], notes: [] },
    ] },
  // Самый слабый город с часовней вовремя собирает 291, поэтому плата 290. Часовня после рынка даёт обычно 219 и дотягивает только в самом богатом городе.
  { title: 'Звон', payment: 290, goal: { kind: 'order', items: ['chapel', 'market'] },
    again: 'Звон помогает только тем, кто стоит после часовни.',
    turns: [
      { offers: ['chapel'], notes: [
        { id: 'chime', at: 'chime', arrives: true, text: 'Звон это множитель: монеты после него дороже.' },
        { id: 'early-bell', at: 'cell', until: 'placed', key: true, text: 'Поставь часовню в начало круга.' },
      ] },
      { offers: ['chapel', 'house'], notes: [] },
      { offers: ['chapel', 'house', 'bakery'], notes: [] },
    ] },
]

/** Мысль раунда понята на последнем ходу, когда плату уже не спасти. */
export const late = 'Теперь верно. Сделай так с первого хода.'

/** Порядок знакомства со зданиями. Незнакомое приходит по одному в раунд, первым же ходом. */
export const acquaintance: readonly BuildingId[] = [
  'tavern', 'barn', 'keymaker', 'bakeshop', 'pier', 'square', 'weighhouse', 'post', 'canteen', 'confectionery', 'apprentice', 'fountain', 'watchtower', 'oven',
]

/**
 * Порядок открытий. Ходов в раунде два: на первом приходит новая система, на втором новое здание (guestTurn в src/core/draw.ts), больше одной системы за раунд не бывает.
 * Первый раунд ратуши занят вторым зданием за ход. Дальше она учит обновлению, арке, подаркам, росту и шестерням, потом открывается сердце башни,
 * вокзал приносит третье здание, вторую гильдию, серебро и остальное. Обновление идёт сразу следом: игрок дважды просил его.
 */
export const openings: readonly OpeningDef[] = [
  { system: 'coils', when: 2, title: 'Обновить', text: 'За виток на поднос придут другие здания.', icon: 'tool-refresh' },
  { system: 'spin', when: 3, card: 'gate', title: 'Арка', text: 'Здания под ней получат бонус до конца раунда.', icon: 'coin' },
  { system: 'gifts', when: 4, title: 'Подарок башни', text: 'За каждый раунд башня дарит здание.', icon: 'reward-blueprint' },
  { system: 'growth', when: 6, title: 'Рост', text: 'Поле растёт: каждые три хода ещё одно зерно.', icon: 'growth' },
  { system: 'gears', when: 7, title: 'Шестерни', text: 'Шестерня помогает до конца забега.', icon: 'reward-gear' },
  { system: 'heart', when: 'menu', title: 'Сердце башни', text: 'За рубины здесь открывают новое.', icon: 'ruby' },
  { system: 'guilds', when: 'start', title: 'Вторая гильдия', text: 'В забег идут сразу две гильдии.', icon: 'guild-ringers' },
  { system: 'silver', when: 2, title: 'Серебряные здания', text: 'Стрелка на крышке показывает их сектор.', icon: 'watch' },
  { system: 'forks', when: 4, title: 'Развилка', text: 'Следующий раунд ты выбираешь сам.', icon: 'lantern' },
  { system: 'signs', when: 6, title: 'Знаки', text: 'Знак меняет свой сектор.', icon: 'sign-golden' },
  { system: 'special', when: 9, title: 'Особые раунды', text: 'Они мешают, зато награда лучше.', icon: 'hour-cuckoo' },
]

/** Бонусы арки приходят по одному, номера раундов читаются так же, как у систем. Первый приходит вместе с аркой, звон и уровень ждут вокзала. */
export const boons: readonly { bonus: BonusId; when: number }[] = [
  { bonus: 'coins', when: 3 }, { bonus: 'again', when: 5 }, { bonus: 'chime', when: 3 }, { bonus: 'star', when: 5 },
]

/** Вторая арка. fresh: вместе с ней пришёл незнакомый бонус «Ещё раз». Кто этот бонус знает, читает again. */
export const secondGate = { title: 'Вторая арка', fresh: 'Здания под ней срабатывают дважды.', again: 'Теперь бонус получают сразу два сектора.' }

/** Гильдия представляется в первом забеге с ней: чем живёт, до восьми слов. Пекарей представляет сам урок. */
export const greetings: Readonly<Record<Exclude<GuildId, 'bakers'>, string>> = {
  ringers: 'Поднимают звон и запускают здания ещё раз.',
  gardeners: 'Их сады растут каждый ход.',
  clockmakers: 'Управляют стрелкой: она возвращается и прыгает.',
  lunatics: 'Днём копят, ночью тратят всё сразу.',
  smugglers: 'Любят пустые участки и переправляют товар.',
  alchemists: 'Превращают дешёвый товар в дорогой.',
  ghosts: 'Снесённые здания продолжают им служить.',
}

/** Кто знает башню с прошлой версии, тому о новом темпе говорит своя карточка: ключ это число зданий за ход. */
export const tempos: Readonly<Record<number, { title: string; text: string }>> = {
  2: { title: 'Два здания за ход', text: 'Ставь два здания. Ходов в раунде теперь два.' },
  3: { title: 'Три здания за ход', text: 'Ставь три здания. Ходов в раунде теперь два.' },
}

/** Чем новая башня отличается от прежних, до восьми слов. */
export const arrivals: Readonly<Record<Exclude<TowerId, 'kitchen'>, string>> = {
  townhall: 'Теперь за ход ставишь два здания.',
  station: 'Теперь за ход ставишь три здания.',
  astro: 'Кольца города сами поворачиваются каждый ход.',
}

/**
 * Первое использование. Карточку новинки пролистывают и забывают: витки игрок так и не заметил.
 * Поэтому записка стоит у предмета несколько ходов подряд, пока им не воспользуются. Кому предмет не нужен, тот её закроет.
 */
export const firsts: Partial<Record<System, { text: string; at: Anchor; until: LessonAction }>> = {
  spin: { text: 'Потяни город мышью: подвези здания под арку.', at: 'arch', until: 'caught' },
  coils: { text: 'Нажми «Обновить»: придут другие здания.', at: 'refresh', until: 'refreshed' },
  gears: { text: 'Поставь шестерню на вал: она стоит витков.', at: 'stand', until: 'bought' },
}

/** Подсказки по делу: приходят только тому, кому нужны, и не больше одной за ход. Говорят, что случилось и что с этим делать. */
export const hints = {
  early: 'Цель собрана! Закончи раунд сразу и получи витки.',
  master: 'Витков накопилось много. Мастер улучшит за них здание.',
  crank: 'Монет не хватит. Подкрути пружину: звон вырастет.',
  turn: 'Монет не хватит. Сначала поверни город.',
  /** Незнакомому зданию выгоднее всего под аркой, а совет о порядке зовёт в другое место. */
  boosted: 'Здесь бонус арки: здание принесёт больше.',
  /** Приходит сразу после первого поворота: чем игрок за него платит. */
  order: 'Стрелка начинает сверху: поворот меняет порядок зданий.',
  refresh: 'Эти здания почти не помогут. Нажми «Обновить».',
  demolish: 'Места мало. Молоток снесёт лишнее здание.',
  ghosts: 'Призракам выгоден снос. Возьми молоток.',
  speed: 'Показ можно ускорить.',
  rubies: 'У тебя есть рубины. Открой за них новое.',
  /** Товар остаётся в корзине, а на подносе лежит тот, кто пустит его в дело. good: «зерна», building: «мельница». */
  wasted: (good: string, building: string) => `${good[0]!.toUpperCase() + good.slice(1)} производится больше, чем продаётся. Поможет ${building}.`,
}
