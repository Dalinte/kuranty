// Договор между приложением, сценой, интерфейсом и звуком. Правит только координатор игры.
//
// Игра (src/app/game.ts) одна знает состояние и правила ввода. Сцена, интерфейс и звук её слушают:
//   sync(view)    привести картинку к состоянию сразу, без движения: начало забега, загрузка, отмена, конец показа
//   event(e)      событие журнала в свой момент: анимация, счётчик, нота
// Во время показа view.run уже новый, а на экране старое меняется событиями. После показа приходит sync.
// Сами они состояние не меняют и правил не считают: зовут методы Game и рисуют то, что в view.
import type {
  Anchor, BuildingId, Cell, Goal, Choice, Forecast, GameEvent, GearId, Log, Preview, Profile, Refusal, Rules, RunSetup, RunState, SignId, TowerId, WheelId,
} from '../core/types.ts'
import type { Place } from '../ui/tip.ts'

/** Что игрок держит в руке. Пока рука занята, участки циферблата отвечают на наведение. */
export type Tool =
  /** sector: единственный сектор, куда здание можно поставить. null: любой. */
  | { type: 'build'; offer: number | 'pocket'; id: BuildingId; sector: number | null }
  | { type: 'demolish' }
  /** Город тянут рукой. to: на каком месте обода встанет сектор 0, если отпустить сейчас. */
  | { type: 'city'; to: number }
  /** Шестерня с витрины ждёт, какую шестерню на полном валу она сменит. */
  | { type: 'gear'; item: number }
  /** Выбор награды, которой нужно место в городе. */
  | { type: 'blueprint'; option: number; id: BuildingId }
  /** Мастер из награды или за витки: щёлкает здание. */
  | { type: 'master' }
  | { type: 'sign'; option: number; id: SignId }

export interface View {
  run: RunState | null
  /** Действующие числа правил: цены, запас, число построек. */
  rules: Rules | null
  /** Прогноз, если завести ключ сейчас. null вне стройки. */
  forecast: Forecast | null
  /** Прогноз города, каким он стоял в начале хода: с ним сравнивают порядок, пока город крутят. null вне стройки. */
  origin: Forecast | null
  /** Что принесёт ход, который сейчас показывают. По нему над зданиями, мимо которых стрелка проезжает, загорается прибавка. */
  result: Forecast | null
  tool: Tool | null
  /** Участок под мышью. */
  hover: Cell | null
  /** Здание, на часы которого смотрит мышь: такие же здания в городе, которые оно улучшит, светятся ещё до щелчка. */
  eyed: BuildingId | null
  /** Город сейчас можно крутить: арка пришла, гололёда нет, показ не идёт. */
  turns: boolean
  /** Лучшее из положений, которые игрок пробовал в этот ход, и сколько монет оно даст. null: нынешнее не хуже или прогноз скрыт. */
  best: { to: number; coins: number } | null
  /** Участки, куда сейчас можно применить то, что в руке. */
  allowed: readonly Cell[]
  /** Лучшие участки для незнакомого здания в руке: они светятся. Пусто, если здание знакомо или ему везде одинаково. */
  good: readonly Cell[]
  /** Примерка: что будет, если отпустить здесь. null, если примерять нечего. */
  preview: Preview | null
  /** Идёт показ журнала: ввод закрыт, кроме пропуска, скорости и паузы. */
  playing: boolean
  /** Зажат Tab: показать номера цепочки, вклад зданий и путь товара. */
  chain: boolean
  canUndo: boolean
  /** Монет уже хватает, можно заплатить досрочно. */
  canPayEarly: boolean
  /** Награда или развилка, которую ждёт игра. */
  choice: Choice | null
  /** Учебный раунд: его имя и цель картинками. done: звено уже работает как надо. null в обычном забеге. */
  lesson: { title: string; goal: Omit<Goal, 'items'> & { items: readonly { id: BuildingId; done: boolean }[] } } | null
  /** Монет на цель не хватило: раунд можно переиграть с того же города, забег кончается, только когда игрок закончит его сам. again: что сказать игроку. */
  failed: { again: string } | null
  /** Хотя бы один ход раунда сыгран: раунд можно начать с первого хода. */
  canRetry: boolean
  /** Уровень, который игрок проходит сейчас: первая открытая башня, которую он ещё не покорил. */
  next: TowerId
  /** Здания, которые игрок видит в этот ход впервые: на их часах лента «Новое». */
  fresh: ReadonlySet<BuildingId>
  profile: Profile
}

/** Новинка: предмет показывают крупно посреди экрана, потом он улетает на своё место. За раз приходит одна. */
export interface Novelty {
  id: string
  title: string
  /** До восьми слов. */
  text: string
  /** Откуда взялась: «За пройденный забег». Игрок должен понимать, за что получил новое. */
  from: string
  picture: { icon: string } | { building: BuildingId } | { gear: GearId }
  /** Новое здание: вместо text карточка рисует, что оно делает и куда его ставить. Улетает в свои часы. */
  about?: BuildingId
  /** Куда предмет улетает. Без места он просто гаснет. */
  to?: Anchor
}

/** Что игрок выбрал на сборе забега. */
export type RunChoice = Pick<RunSetup, 'tower' | 'hand' | 'guilds'>

/** Почему пришёл новый view. */
export type Change = 'run' | 'state' | 'hover' | 'tool' | 'playing' | 'chain' | 'profile'

export interface Game {
  readonly view: View
  /** Сразу зовёт подписчика с текущим видом. Возвращает отписку. */
  on(listener: (view: View, change: Change) => void): () => void

  // ── рука ──
  /** Взять часы номер offer или здание из кармана. Повторно на те же часы: положить обратно. */
  pick(offer: number | 'pocket'): void
  demolishMode(): void
  /** Взять мастера за витки или отпустить его. */
  hireMode(): void
  /** Подкрутить пружину: виток за звон последнего оборота часа. */
  crank(): void
  /** Снять выбор. Возвращает false, если рука была пуста. */
  drop(): boolean
  hoverCell(cell: Cell | null): void
  /** Мышь смотрит на часы с этим зданием или ушла с них. */
  eye(id: BuildingId | null): void
  /** Щелчок по участку: ставит, сносит, улучшает или кладёт знак, смотря что в руке. */
  clickCell(cell: Cell): void
  /** Город тянут рукой: to это место обода, на котором сектор 0 встал бы сейчас. Прогноз этого положения лежит в preview. shown: тянет обучение, в найденное это не идёт. */
  dragCity(to: number, shown?: true): void
  /** Город отпустили: он остаётся там, куда его дотянули. */
  releaseCity(): void
  /** Повернуть город так, чтобы сектор 0 встал на место to. */
  spin(to: number): void
  /** Повернуть город на один шаг: 1 по ходу стрелки, -1 против. Клавиши Q и E, колесо мыши, кнопки у обода. */
  nudge(way: 1 | -1): void

  // ── действия хода ──
  refresh(): void
  /** Обновить витрину: за витки приходят другие шестерни. */
  restock(): void
  stash(offer: number): void
  /** Купить шестерню. На полном валу она ложится в руку и ждёт swapGear. */
  buyGear(item: number): void
  /** Щелчок по шестерне на валу: её сменит та, что в руке. */
  swapGear(slot: number): void
  moveGear(from: number, to: number): void
  undo(): void
  /** Завести ключ. Во время показа пропускает его. */
  launch(): void
  payEarly(): void
  /** Поверх города открыт экран: показ оборота замирает, пока его не закроют. */
  still(on: boolean): void
  /** Награда или створка. Чертёж, мастер и знак берутся в руку и ждут щелчка по циферблату. -1: отказаться. */
  choose(option: number): void
  showChain(on: boolean): void

  // ── забег и профиль ──
  /** Есть ли сохранённый забег. */
  readonly saved: RunState | null
  /** Две раскладки знаков на выбор, если куплен Гравёр. Выбранную отдай в newRun вместе с тем же seed. */
  signLayouts(setup: RunChoice): { seed: string; layouts: readonly (readonly (SignId | null)[])[] } | null
  /** Начатый забег при этом заканчивается, рубины за его раунды остаются у игрока. */
  newRun(setup: RunChoice & { seed?: string; signs?: readonly (SignId | null)[] }): void
  /** Сколько рубинов останется, если начатый забег закончить прямо сейчас. Пока сердце башни закрыто, ноль. */
  prize(): number
  resume(): void
  /** Раунд с первого хода: после провала или посреди раунда. Город, витки и шестерни те же, здания приходят другие. */
  retry(): void
  /** Забег с первого раунда: башня, гильдии и стрелка те же, случай другой. */
  anew(): void
  /** Стереть прогресс и начать путь новичка с учебного забега. */
  restart(): void
  /** Закончить забег: сдаться посреди него или согласиться с поражением. */
  surrender(): void
  /** Закрыть итог забега и вернуться в меню. */
  leave(): void
  buyWheel(id: WheelId): boolean
}

/** Общее у сцены, интерфейса и звука. */
export interface Performer {
  sync(view: View): void
  /** skipped: показ пропускают, движение не начинать. */
  event(e: GameEvent, skipped: boolean): void
}

/** src/scene/dial.ts: export function createDial(stage: Stage, game: Game): Promise<Dial>. Ловит мышь на холсте. */
export interface Dial extends Performer {
  /** Где предмет сцены на экране, в пикселях окна. null, если его не видно. Дёшево: зовётся каждый кадр. number: место для нового числа, выше тех, что уже висят над этим домом. */
  place(what: { cell: Cell } | { building: number; number?: true } | { sector: number } | { hand: true } | { tower: true } | { gate: number } | { side: 1 | -1 }): Place | null
  /** Потянуть город, как рукой: на столько радиан по ходу стрелки от места, где он стоит. null: отпустить. Так обучение показывает поворот. */
  pull(turn: number | null): void
  /** На показе прибавка здания уже горит табличкой: второе число над ним не нужно. */
  shows(uid: number): boolean
  /** Показать или убрать циферблат: в меню и в сердце башни его нет. */
  visible(on: boolean): void
  /** Предметы, до которых обучение ещё не дошло. Из сцены это одна арка: убрали из списка, и она вырастает на своём месте. */
  veil(parts: ReadonlySet<Anchor>): void
  /** Механизм повернулся: угол в радианах с начала игры. Приборы крутятся с ним, поэтому в покое, между тактами, страница стоит. */
  turned?(angle: number): void
}

/** src/ui/hud.ts: export function createUi(root: HTMLElement, game: Game, dial: Dial): Ui. Циферблатные приборы и все экраны. */
export interface Ui extends Performer {
  /** Предмет интерфейса для подсказок обучения. */
  anchor(name: Anchor): Place | null
  /** Приборы, до которых обучение ещё не дошло. Убранный из списка прибор въезжает на своё место. */
  veil(parts: ReadonlySet<Anchor>): void
  /** Действие не прошло: показать фразу у руки. */
  refuse(why: Refusal): void
  /** Показать новинку. Обещание исполняется, когда игрок её закрыл и предмет долетел. */
  present(n: Novelty): Promise<void>
  /** Рука обучения: показывает, как тянут город. held: рука сжата. null: убрать. */
  glove(at: Place | null, held?: boolean): void
  /** Открыть главное меню. */
  menu(): void
  /** Открылся сбор забега: там же представляют новую гильдию. */
  bench?(): void
}

/** Звуки интерфейса и стройки. */
export type UiSound =
  | 'hover' | 'pick' | 'drop' | 'place' | 'levelUp' | 'demolish' | 'ringClick' | 'ringStuck' | 'spin' | 'bonus' | 'refresh' | 'gear' | 'gearDrop' | 'coils'
  | 'key' | 'refuse' | 'page' | 'open' | 'close' | 'wheel' | 'door' | 'paid' | 'lost' | 'won' | 'reward'

/** src/audio/music.ts: export function createMusic(game: Game): Music. */
export interface Music extends Performer {
  /** Зовётся перед показом оборота: весь журнал заранее, чтобы разложить мелодию. */
  prepare(log: Log, view: View): void
  ui(sound: UiSound): void
  /** Тихий фон: меню, стройка, показ, сердце башни. */
  mood(where: 'menu' | 'build' | 'play' | 'heart' | 'silent'): void
}

export type { GearId }
