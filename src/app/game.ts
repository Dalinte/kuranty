// Управление игрой: рука игрока, отмена, показ, сохранение, профиль. Правила считает ядро, картинку рисуют другие.
import type { Anchor, BuildingId, Cell, Command, Core, GameEvent, Log, Preview, Profile, Refusal, RunSetup, RunState, SignId, System, TowerId, WheelId } from '../core/types.ts'
import { wideOf } from '../core/arch.ts'
import { turnOf } from '../core/defs.ts'
import type { Change, Game, RunChoice, Tool, UiSound, View } from './contract.ts'
import { lessonOf, whyLost } from './lesson.ts'
import type { Slot } from './save.ts'

export interface ProfileRules {
  fresh(): Profile
  /** Профиль прошлой версии: исчезнувшие колёса возвращают рубины. */
  adopt(p: Profile): Profile
  unlocked(p: Profile): { open: RunSetup['open'] }
  /** Уровень, который пора проходить. */
  nextTower(p: Profile): TowerId
  canBuy(p: Profile, id: WheelId): string
  buyWheel(p: Profile, id: WheelId): Profile
  firstRun(seed: string): RunSetup
  finishRun(p: Profile, run: RunState): { profile: Profile; rubies: number; opened: System[] }
  remember(p: Profile, run: RunState): Profile
}

export interface Deps {
  core: Core
  profiles: ProfileRules
  /** round: город в начале раунда, к нему возвращает переигровка. */
  slots: { run: Slot<RunState>; profile: Slot<Profile>; round: Slot<RunState> }
  signLayouts(setup: RunSetup): readonly (readonly (SignId | null)[])[]
  /** Показать оборот. Обещание исполняется, когда показ закончен или пропущен. */
  play(log: Log): Promise<void>
  skip(): void
  /** Остановить или продолжить время показа. */
  still(on: boolean): void
  /** Разослать событие стройки сцене и интерфейсу. */
  emit(e: GameEvent): void
  /** Картинку надо привести к состоянию без движения. */
  sync(): void
  refuse(why: Refusal): void
  sound(s: UiSound): void
  seed(): string
  /** Обычная скорость: показ идёт не спеша. */
  slow(): boolean
  later(f: () => void, ms: number): ReturnType<typeof setTimeout>
}

const same = (a: Cell | null, b: Cell | null) => a === b || (!!a && !!b && a.ring === b.ring && a.sector === b.sector)
const key = (c: Cell) => c.ring * 100 + c.sector
const SOUNDS: Partial<Record<Command['type'], UiSound>> = { spin: 'spin', refresh: 'refresh', restock: 'refresh', demolish: 'demolish', buyGear: 'gear', moveGear: 'gearDrop', stash: 'drop', payEarly: 'paid', crank: 'coils' }

/**
 * hints: сохранить показанные подсказки. skipLessons: игрок отказался от обучения, все системы открыты сразу.
 * lock: обучение ещё не рассказало об этих предметах, их действия молчат.
 */
export interface GameHost { game: Game; hints(seen: string[]): void; skipLessons(all: readonly System[]): void; lock(parts: ReadonlySet<Anchor>): void }

export function createGame(d: Deps): GameHost {
  const { core, profiles, slots } = d
  const listeners = new Set<(view: View, change: Change) => void>()
  /** Состояния этого хода для отмены. Обновление часов и запуск их стирают. */
  let history: RunState[] = []
  /** Последним действием был поворот: следующий поворот продолжает его. */
  let rolling = false
  /** Примерка каждого участка для того, что в руке: считается один раз, наведение только достаёт готовое. */
  let tries = new Map<number, Preview>()
  /** Забег прошлой версии доигрывается дальше. Забег, который не прочитать, не мешает открыть игру: профиль с рубинами лежит отдельно. */
  const load = (from: Slot<RunState>) => { const s = from.load(); try { return s && core.adopt(s) } catch (e) { console.warn('Забег не прочитать', e); return null } }
  let saved = load(slots.run)
  /** Что было в руке до того, как взялись за город: здание остаётся в руке. */
  let held: Tool | null = null
  let locked: ReadonlySet<Anchor> = new Set()
  /** Кого игрок знал к началу этого хода: остальные приходят с лентой «Новое». */
  let met: ReadonlySet<BuildingId> = new Set(), metAt = 0
  /** Какой раунд лежит в сохранении для переигровки. */
  let kept = ''
  /** Игрок согласился с поражением: переигрывать больше нечего. */
  let given = false

  const view: View = {
    run: null, rules: null, forecast: null, origin: null, result: null, tool: null, hover: null, turns: false, best: null, allowed: [], good: [], preview: null,
    eyed: null, playing: false, chain: false, canUndo: false, canPayEarly: false, choice: null, lesson: null, failed: null, canRetry: false, fresh: new Set(), next: 'kitchen', profile: profiles.adopt(slots.profile.load() ?? profiles.fresh()),
  }
  view.next = profiles.nextTower(view.profile)
  // Раунды урока переставили: начатый по прежнему порядку урок спорил бы с записками. Он короткий, поэтому начинается сначала.
  if (saved?.setup.script && String(saved.setup.script.payments) !== String(profiles.firstRun('').script!.payments)) { slots.run.clear(); slots.round.clear(); saved = null }
  // Страницу закрыли во время последнего оборота: забег уже решён, рубины ещё не выданы.
  // Проигранный раунд ждёт переигровки, а без его начала возвращаться некуда.
  if (saved && failed(saved)) saved = load(slots.round) ?? saved
  if (saved && (saved.phase === 'won' || saved.phase === 'lost')) { finish(saved); saved = null }

  const tell = (change: Change) => { for (const l of [...listeners]) l(view, change) }
  const cells = (run: RunState) => run.rings.flatMap((r, ring) => r.map((_, sector): Cell => ({ ring, sector })))

  /** Проигранный раунд проходят ещё раз. Забег кончается, только когда игрок сам его закончит. */
  function failed(s: RunState) { return s.phase === 'lost' && !given }
  function over(s: RunState) { return s.phase === 'won' || (s.phase === 'lost' && given) }
  function finish(s: RunState) {
    slots.run.clear()
    slots.round.clear()
    setProfile(profiles.finishRun(profiles.remember(view.profile, s), s).profile)
  }
  /** Начатый забег бросают ради другого: рубины за пройденные раунды остаются. Урок в счёт не идёт. */
  function abandon(s: RunState) { if (!s.setup.script) finish({ ...s, phase: 'lost' }) }
  function setProfile(p: Profile) { view.profile = p; view.next = profiles.nextTower(p); slots.profile.save(p) }

  /** Пересчитать всё, что зависит от состояния. */
  function refreshView() {
    const run = view.run
    view.rules = run ? core.rules(run) : null
    // Чертёж из награды тоже ставят по прогнозу, а проигравшему по нему дают совет.
    view.forecast = run && run.phase !== 'won' && !view.playing ? core.forecast(run) : null
    view.choice = !view.playing && run?.phase === 'choice' ? run.choices[0] ?? null : null
    view.canUndo = history.length > 0 && !view.playing
    const taught = run?.setup.script && !view.playing ? lessonOf(run, view.forecast) : null
    view.lesson = taught && { title: taught.title, goal: taught.goal }
    view.failed = run && !view.playing && failed(run) ? { again: taught?.again ?? whyLost(run, view.forecast!) } : null
    view.canRetry = !!run && (!!view.failed || (run.phase === 'build' && run.turn > 1))
    view.fresh = new Set(run ? run.offers.flatMap((o) => (o && !met.has(o.id) ? [o.id] : [])) : [])
    view.canPayEarly = !!run && !view.playing && core.apply(run, { type: 'payEarly' }).ok
    retry()
  }

  /** Что будет, если применить руку к участку. null: к этому участку она не относится. */
  function command(tool: Tool, at: Cell): Command | null {
    switch (tool.type) {
      case 'build': return { type: 'build', offer: tool.offer, at }
      case 'demolish': return { type: 'demolish', at }
      case 'blueprint': return { type: 'choose', option: tool.option, at }
      case 'master': return view.choice ? { type: 'choose', option: 0, at } : { type: 'hire', at }
      case 'sign': return { type: 'choose', option: tool.option, sector: at.sector }
      case 'city': case 'gear': return null
    }
  }
  function retry() {
    tries = new Map()
    const run = view.run, tool = view.tool
    view.allowed = view.good = []
    view.turns = loose()
    view.best = found()
    const stood = run?.stood ?? 0, home = run?.arch && run.phase === 'build' && !view.playing && stood !== (run.turned ?? 0) ? pose(run, stood) : null
    view.origin = home?.ok ? home.forecast : view.forecast
    if (run && tool && tool.type !== 'city' && tool.type !== 'gear') {
      const ok: Cell[] = []
      for (const at of cells(run)) {
        const c = command(tool, at)!, p = core.preview(run, [c])
        tries.set(key(at), p)
        if (p.ok) ok.push(at)
      }
      view.allowed = ok
      if (tool.type === 'build' && view.fresh.has(tool.id) && !run.setup.script) view.good = places(ok)
    }
    look()
  }
  /** Где незнакомому зданию лучше всего. Почти везде одинаково: светить нечего. В уроке место ищет сам игрок. */
  function places(ok: readonly Cell[]): Cell[] {
    const worth = ok.map((at) => { const p = tries.get(key(at)); return p?.ok ? p.diff : 0 }), top = Math.max(...worth, 0), good = ok.filter((_, i) => worth[i]! > 0 && worth[i]! >= top * 0.8)
    return good.length * 3 <= ok.length ? good : []
  }
  function look() {
    const { run, tool } = view
    view.preview = tool?.type === 'city' ? (run && tool.to !== (run.turned ?? 0) ? pose(run, tool.to) : null) : view.hover ? tries.get(key(view.hover)) ?? null : null
  }

  /** В уроке каждое здание чему-то учит: без него ключ не заводится. */
  function untaught(): boolean {
    const s = view.run
    if (!s?.setup.script || s.built) return false
    d.refuse('buildFirst')
    d.sound('refuse')
    return true
  }

  /** Город, в котором игрок подтвердил ход без постройки. */
  let idle: RunState | null = null
  /** Хоть одно здание с подноса ещё можно поставить. */
  const fits = (s: RunState) => s.offers.some((o) => o && s.rings.some((r) => r.some((b, sector) => (b ? b.id === o.id && b.level < 3 : o.sector === null || o.sector === sector))))
  /** Лишний пробел не сжигает ход: недостроенный ход заводят вторым нажатием, и не раньше чем через полсекунды. */
  function empty(s: RunState): boolean {
    if (s.built >= core.rules(s).builds || idle === s || !fits(s)) return false
    d.refuse(s.built ? 'more' : 'idle')
    d.sound('refuse')
    d.later(() => { idle = s }, 500)
    return true
  }

  /** Город можно взять в руку. */
  const loose = () => { const s = view.run; return !!s?.arch && !view.playing && s.phase === 'build' && !locked.has('arch') && !view.rules?.frozen }
  /** Что принесёт город, если повернуть его так. Считаем один раз на каждое положение: перетаскивание и отметка лучшего достают готовое. */
  let poses: { run: RunState; list: Map<number, Preview> } | null = null
  function pose(s: RunState, to: number): Preview {
    if (poses?.run !== s) poses = { run: s, list: new Map() }
    let p = poses.list.get(to)
    if (!p) poses.list.set(to, (p = core.preview(s, [{ type: 'spin', to }])))
    return p
  }
  /** Положения, которые игрок пробовал в этот ход. Лучшее из них видно, где бы город ни стоял. */
  let tried = new Set<number>(), triedAt = 0
  const seen = (to: number) => { const s = view.run!; if (triedAt !== turnOf(s)) { triedAt = turnOf(s); tried = new Set([s.turned ?? 0]) } tried.add(to) }
  function found(): View['best'] {
    const s = view.run
    if (!s || !view.forecast || view.forecast.hidden || !view.turns || triedAt !== turnOf(s)) return null
    // Город в руке сравниваем там, где он сейчас, а не там, откуда его взяли.
    const worth = (to: number) => { const p = to === (s.turned ?? 0) ? null : pose(s, to); return p ? (p.ok ? p.forecast.coins : 0) : view.forecast!.coins }, at = view.tool?.type === 'city' ? view.tool.to : s.turned ?? 0
    let best: View['best'] = null, top = worth(at)
    for (const to of tried) { const coins = worth(to); if (coins > top) { top = coins; best = { to, coins } } }
    return best
  }
  /** Город не крутится: говорим почему, если игрок вправе этого ждать. */
  function stuck(): boolean {
    if (loose()) return false
    if (view.run?.arch && !view.playing && view.run.phase === 'build' && !locked.has('arch')) { d.refuse('frozen'); d.sound('ringStuck') }
    return true
  }
  /** Рука занялась другим: город остаётся там, куда его дотянули. */
  function settle() { if (view.tool?.type === 'city') game.releaseCity() }

  function hold(tool: Tool | null) { view.tool = tool; retry(); tell('tool') }

  const roundOf = (s: RunState) => `${s.setup.seed} ${s.hour}`
  function run(next: RunState | null) {
    view.run = next
    if (!next) { slots.run.clear(); return }
    slots.run.save(next)
    if (turnOf(next) !== metAt) { metAt = turnOf(next); met = new Set(view.profile.seen.buildings) }
    // Переигрывают с первого состояния раунда: часы ещё не обновляли и ничего не покупали.
    const mark = roundOf(next)
    if (next.turn === 1 && next.phase === 'build' && mark !== kept) { kept = mark; slots.round.save(next) }
  }

  /** Команда стройки: события сразу уходят на экран. */
  function act(c: Command, sound = SOUNDS[c.type]): boolean {
    if (c.type !== 'spin') settle()
    const before = view.run
    if (!view.run || view.playing) return false
    const r = core.apply(view.run, c)
    if (!r.ok) { d.refuse(r.why); d.sound('refuse'); return false }
    // Обновление показывает новое, а выбор меняет час: обратно не возвращаемся. Город крутят по шагу, но отменяют все шаги разом.
    if (c.type === 'refresh' || c.type === 'restock' || c.type === 'choose' || c.type === 'payEarly' || c.type === 'surrender') history = []
    else if (c.type !== 'spin' || !rolling) history.push(before!)
    rolling = c.type === 'spin'
    if (rolling && (r.state.turned ?? 0) === (history.at(-1)?.turned ?? 0)) { history.pop(); rolling = false }
    if (c.type === 'spin') seen(c.to)
    run(r.state)
    const leveled = r.log.events.some((e) => e.type === 'leveled' && 'player' in e.source)
    const s = c.type === 'build' ? (leveled ? 'levelUp' : 'place') : sound
    if (s) d.sound(s)
    if (c.type !== 'spin') view.tool = null
    refreshView()
    for (const e of r.log.events) d.emit(e)
    tell('state')
    after()
    return true
  }

  /** Забег закончился: рубины и открытия уходят в профиль ровно один раз. */
  function after() {
    const now = view.run
    if (!now) return
    if (!over(now)) { setProfile(profiles.remember(view.profile, now)); return }
    if (slots.run.load() === null) return
    finish(now)
    d.sound(now.phase === 'won' ? 'won' : 'lost')
    tell('profile')
  }

  function begin(state: RunState, log: Log | null) {
    history = []
    triedAt = 0
    saved = null
    given = false
    metAt = 0
    const round = load(slots.round)
    kept = round ? roundOf(round) : ''
    rolling = false
    Object.assign(view, { tool: null, hover: null, playing: false, chain: false, result: null })
    run(state)
    refreshView()
    d.sync()
    tell('run')
    for (const e of log?.events ?? []) if (e.type !== 'built') d.emit(e)
    after()
  }

  /** Первый забег на новой башне начинается спокойно: сперва игрок осматривается, незнакомые часы приходят потом. */
  const complete = (c: RunChoice, seed: string, signs?: RunSetup['signs']): RunSetup => {
    const { open } = profiles.unlocked(view.profile), calm = c.tower !== 'kitchen' && !view.profile.hints.includes('new-tower-' + c.tower)
    return { tower: c.tower, hand: c.hand, guilds: c.guilds, seed, open: calm ? { ...open, calm } : open, ...(signs ? { signs } : {}) }
  }

  const game: Game = {
    view,
    get saved() { return saved },
    on(l) { listeners.add(l); l(view, 'run'); return () => { listeners.delete(l) } },

    pick(offer) {
      settle()
      const s = view.run
      if (!s || view.playing || s.phase !== 'build') return
      if (view.tool?.type === 'build' && view.tool.offer === offer) { game.drop(); return }
      const o = offer === 'pocket' ? (s.pocket ? { id: s.pocket, sector: null } : null) : s.offers[offer]
      if (!o) return
      d.sound('pick')
      hold({ type: 'build', offer, id: o.id, sector: o.sector })
    },
    demolishMode() {
      settle()
      if (!view.run || view.playing || view.run.phase !== 'build' || locked.has('demolish')) return
      if (view.tool?.type === 'demolish') { game.drop(); return }
      d.sound('pick')
      hold({ type: 'demolish' })
    },
    hireMode() {
      settle()
      if (!view.rules?.masterCost || view.playing || view.run?.phase !== 'build') return
      if (view.tool?.type === 'master') { game.drop(); return }
      if (view.rules.masterCost > view.run.coils) { d.refuse('noCoils'); d.sound('refuse'); return }
      d.sound('pick')
      hold({ type: 'master' })
    },
    drop() {
      // Город в руке: отпустить значит вернуть его на место.
      if (view.tool?.type === 'city') { view.tool = held; held = null; retry(); d.sync(); tell('tool'); return true }
      if (!view.tool) return false
      d.sound('drop')
      hold(null)
      return true
    },
    hoverCell(cell) {
      if (same(cell, view.hover)) return
      view.hover = cell
      look()
      if (view.tool && view.preview?.ok) d.sound('hover')
      tell('hover')
    },
    eye(id) {
      if (id === view.eyed) return
      view.eyed = id
      tell('hover')
    },
    clickCell(cell) {
      const tool = view.tool
      if (!tool || view.playing) return
      const c = command(tool, cell)
      if (c) act(c, tool.type === 'blueprint' ? 'place' : tool.type === 'master' ? 'levelUp' : 'reward')
    },
    dragCity(to, shown) {
      const was = view.tool
      if (was?.type === 'city' ? was.to === to : stuck()) return
      if (was?.type !== 'city') held = was
      view.tool = { type: 'city', to }
      view.allowed = view.good = []
      if (!shown) seen(to)
      view.best = found()
      look()
      d.sound('ringClick')
      tell('tool')
    },
    releaseCity() {
      const tool = view.tool
      if (tool?.type !== 'city') return
      view.tool = held
      held = null
      if (tool.to !== (view.run?.turned ?? 0) && act({ type: 'spin', to: tool.to })) return
      retry()
      tell('tool')
    },
    spin(to) { settle(); if (!stuck() && to !== (view.run!.turned ?? 0)) act({ type: 'spin', to }) },
    nudge(way) {
      const s = view.run
      if (!s?.arch || view.tool?.type === 'city' || stuck()) return
      const n = s.rings[0]!.length
      act({ type: 'spin', to: ((s.turned ?? 0) + way * wideOf(s) + n) % n }, 'ringClick')
    },

    refresh() { if (!locked.has('refresh') && !untaught()) act({ type: 'refresh' }) },
    restock() { if (!locked.has('stand')) act({ type: 'restock' }) },
    stash(offer) { act({ type: 'stash', offer }) },
    buyGear(item) {
      const s = view.run, ware = s?.stand[item]
      if (!s || !ware || view.playing || s.phase !== 'build' || locked.has('stand')) return
      if (view.tool?.type === 'gear' && view.tool.item === item) { game.drop(); return }
      // На полном валу сначала показывают, какую шестерню сменит новая.
      if (s.shaft.length >= view.rules!.gearSlots && !ware.sold && !s.stand.some((x) => x.sold)) { settle(); d.sound('pick'); hold({ type: 'gear', item }); return }
      act({ type: 'buyGear', item })
    },
    swapGear(slot) { if (view.tool?.type === 'gear') act({ type: 'buyGear', item: view.tool.item, slot }) },
    moveGear(from, to) { if (from !== to) act({ type: 'moveGear', from, to }) },
    undo() {
      settle()
      const back = view.playing || locked.has('undo') ? undefined : history.pop()
      if (!back) return
      rolling = false
      run(back)
      view.tool = null
      refreshView()
      d.sound('drop')
      d.sync()
      tell('state')
    },
    launch() {
      settle()
      if (view.playing) { d.skip(); return }
      const s = view.run
      if (!s || s.phase !== 'build' || untaught() || empty(s)) return
      const r = core.apply(s, d.slow() ? { type: 'launch', slow: true } : { type: 'launch' })
      if (!r.ok) { d.refuse(r.why); return }
      history = []
      rolling = false
      d.sound('key')
      view.tool = null
      // В уроке о каждом здании рассказывает сам показ.
      view.result = s.setup.script ? null : view.forecast
      view.playing = true
      // Состояние сохраняется до показа: перезагрузка посреди оборота откроет следующий ход.
      run(r.state)
      refreshView()
      tell('playing')
      void d.play(r.log).then(() => {
        view.playing = false
        view.result = null
        refreshView()
        d.sync()
        tell('playing')
        tell('state')
        after()
      })
    },
    // Закончить раунд сразу можно и до стройки, но здания этого хода тогда пропадут: сперва говорим об этом.
    payEarly() { if (view.run && view.canPayEarly && !empty(view.run)) act({ type: 'payEarly' }) },
    crank() { act({ type: 'crank' }) },
    still(on) { d.still(on && view.playing) },
    choose(option) {
      const c = view.choice
      if (!c || view.playing) return
      if (option >= 0 && c.type === 'blueprint') { hold({ type: 'blueprint', option, id: c.options[option]! }); return }
      if (option >= 0 && c.type === 'sign') { hold({ type: 'sign', option, id: c.options[option]! }); return }
      if (option >= 0 && c.type === 'master') { hold({ type: 'master' }); return }
      act({ type: 'choose', option }, c.type === 'fork' ? 'door' : option < 0 ? 'close' : 'reward')
    },
    showChain(on) { if (view.chain !== on) { view.chain = on; tell('chain') } },

    signLayouts(setup) {
      const seed = d.seed(), full = complete(setup, seed)
      return full.open.features.includes('signPick') && full.open.systems.includes('signs') ? { seed, layouts: d.signLayouts(full) } : null
    },
    newRun(setup) {
      const going = view.run ?? saved
      if (going && !over(going)) abandon(going)
      const seed = setup.seed ?? d.seed(), { runs, systems } = view.profile
      // Обучение идёт первым забегом. Кто от него отказался, получает все системы сразу.
      const full = runs === 0 && !systems.length ? profiles.firstRun(seed) : complete(setup, seed, setup.signs)
      const { state, log } = core.start(full)
      begin(state, log)
    },
    resume() { if (saved) begin(saved, null) },
    prize() {
      const going = view.run ?? saved
      if (!going || going.setup.script || over(going) || !view.profile.systems.includes('heart')) return 0
      return profiles.finishRun(view.profile, { ...going, phase: 'lost' }).rubies
    },
    retry() {
      const back = view.canRetry && !view.playing && load(slots.round)
      if (back) begin(core.rewind(back, d.seed()), null)
    },
    anew() {
      const now = view.run
      if (!now || view.playing || over(now)) return
      const { tower, hand, guilds, signs } = now.setup
      settle()
      game.newRun({ tower, hand, guilds, ...(signs && { signs }) })
    },
    restart() {
      slots.round.clear()
      run(null)
      setProfile(profiles.fresh())
      game.leave()
      tell('profile')
    },
    surrender() {
      const now = view.run
      if (!now || (now.phase !== 'build' && now.phase !== 'choice' && !view.failed)) return
      // Урок нельзя проиграть: из него просто выходят, а начинают снова с первого раунда.
      if (now.setup.script) { run(null); game.leave(); return }
      given = true
      if (now.phase !== 'lost') { act({ type: 'surrender' }); return }
      refreshView()
      tell('state')
      after()
    },
    leave() {
      settle()
      saved = view.run && !over(view.run) ? (failed(view.run) ? load(slots.round) : view.run) : null
      view.run = null
      history = []
      view.tool = null
      refreshView()
      d.sync()
      tell('run')
    },
    buyWheel(id) {
      if (profiles.canBuy(view.profile, id) !== 'yes') { d.sound('refuse'); return false }
      setProfile(profiles.buyWheel(view.profile, id))
      d.sound('wheel')
      tell('profile')
      return true
    },
  }
  return {
    game,
    hints(seen) { setProfile({ ...view.profile, hints: seen }) },
    lock(parts) {
      const was = locked.has('arch')
      locked = parts
      // Об арке рассказали посреди хода: город можно крутить сразу.
      if (was !== parts.has('arch') && view.run) { retry(); tell('hover') }
    },
    skipLessons(all) { setProfile({ ...view.profile, systems: all, gates: 2 }); tell('profile') },
  }
}
