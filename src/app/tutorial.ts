// Путь новичка на экране: записки учебного забега, показ новинок по одной и подсказки тем, кому они нужны.
// Что говорить, решает src/content/guide.ts, здесь решаем когда.
import { arrivals, bonuses, firsts, goods, greetings, hints, ofGood, openings, school, secondGate, tempos, wheels } from '../content/index.ts'
import { covered, litOf, wideOf } from '../core/arch.ts'
import { buildingDef, goodSet, guildDef, towerDef, turnOf } from '../core/defs.ts'
import { core } from '../core/index.ts'
import { canBuy, unlocked } from '../core/profile.ts'
import type { Anchor, BuildingId, Cell, GoodId, LessonDef, RunState, System } from '../core/types.ts'
import { Guide } from '../ui/guide.ts'
import type { Place } from '../ui/tip.ts'
import type { Dial, Novelty, Ui, UiSound, View } from './contract.ts'
import type { GameHost } from './game.ts'
import { notesOf } from './lesson.ts'
import { onSettings, set, settings } from './settings.ts'
import { fitsOf } from './where.ts'

/** Предметы, которые появляются вместе со своей системой. Пока её нет, их нет и на экране. */
const PARTS: Partial<Record<System, readonly Anchor[]>> = { coils: ['spring', 'refresh', 'demolish', 'early'], spin: ['arch'], gears: ['shaft', 'stand'] }
/** Эти предметы въезжают вместе со своей карточкой: до неё игрок гадал бы, что это такое. */
const CARDED: readonly System[] = ['coils', 'spin', 'gears']
/** Столько ходов подряд записка просит попробовать новинку. Кто не захотел, того больше не держим. */
const PATIENCE = 3
/** Одни часы на подносе: записка смотрит на то здание, о котором говорит. */
const WATCH: readonly Anchor[] = ['offer1', 'offer2', 'offer3', 'offer4', 'offer5', 'offer6']
/** Города осталось мало: пора рассказать про молоток. До этого он лишний на экране. */
const crowded = (run: RunState) => { const all = run.rings.flat(); return all.filter((b) => !b).length * 4 <= all.length }
/** Имя карточки системы. У арки оно своё: правило сменилось, и тот, кто знал прежнюю, читает новую карточку. */
const cardOf = (system: System) => openings.find((o) => o.system === system)?.card ?? system
/** Под какой-нибудь аркой стоит здание. */
const caught = (run: RunState) => (run.arch?.gates ?? []).some((g) => covered(run, g).some((sector) => run.rings.some((r) => r[sector])))
/** Когда новинку пора показать и куда улетает её предмет. null: ещё не время. */
const MOMENT: Record<System, (v: View) => { to?: Anchor } | null> = {
  gifts: ({ choice }) => (choice?.type === 'blueprint' ? {} : null),
  growth: ({ run }) => (run?.phase === 'build' && run.rings.flat().some((b) => b && buildingDef(b.id).kind === 'garden') ? {} : null),
  heart: ({ run }) => (run ? null : { to: 'heart' }),
  coils: ({ run }) => (run?.phase === 'build' ? { to: 'refresh' } : null),
  spin: ({ run }) => (run?.phase === 'build' && run.arch ? { to: 'arch' } : null),
  gears: ({ run, choice }) => (choice?.type === 'gear' || (run?.phase === 'build' && run.stand.length) ? { to: 'shaft' } : null),
  // Вторую гильдию представляет её собственная карточка, см. newcomer.
  guilds: () => null,
  silver: ({ run }) => (run?.phase === 'build' && run.offers.some((o) => o && o.sector !== null) ? { to: 'silver' } : null),
  forks: ({ choice }) => (choice?.type === 'fork' ? { to: 'doors' } : null),
  signs: ({ run }) => (run?.phase === 'build' && run.signs.some(Boolean) ? { to: 'sign' } : null),
  // Правило представляем, когда оно уже действует: до его раунда о нём молчим.
  special: ({ run }) => (run?.phase === 'build' && run.plan.rules.length ? { to: 'rule' } : null),
}

export function createTutorial(host: GameHost, ui: Ui, dial: Dial, sound: (s: UiSound) => void) {
  const { game } = host
  const guide = new Guide([...game.view.profile.hints], (seen) => host.hints(seen))
  /** Новинка на экране: записки ждут, пока игрок её рассмотрит. */
  let showing = false, shown = ''
  /** Какой раунд урока идёт и сколько раз подряд он не собран. */
  let round = 0, fails = 0

  function at(name: Anchor): Place | null {
    const { run, playing } = game.view
    // На показе прогноза уже нет: место хода считает настоящие монеты.
    if (showing || (name === 'forecast' && playing)) return null
    // Часы уже выбраны: совет, какие взять, теперь только закрывает город.
    if (name.startsWith('offer') && game.view.tool) return null
    if (name !== 'hand' && name !== 'noon' && name !== 'cell' && name !== 'arch' && name !== 'sign') return ui.anchor(name)
    // Записка о городе ждёт, если город закрыт экраном или показ ещё не дошёл до стройки. Записка о стрелке, наоборот, живёт во время показа.
    if (!run || !ui.anchor('coins') || (name === 'hand' ? !playing : playing || run.phase !== 'build')) return null
    switch (name) {
      case 'hand': case 'noon': return dial.place({ hand: true })
      case 'arch': return dial.place({ gate: 0 })
      case 'sign': { const sector = run.signs.findIndex(Boolean); return sector < 0 ? null : dial.place({ sector }) }
      case 'cell': { const cell = best(); return cell ? dial.place({ cell }) : null }
    }
  }
  /** Участок, где здание в руке принесёт больше всего. Место записки спрашивают каждый кадр, поэтому ответ помним. */
  let asked: View['allowed'] | null = null, answer: Cell | undefined
  /** Лучший участок хорош бонусом арки, а совет о порядке зовёт в другое место. */
  let boosted = false
  function best(): Cell | undefined {
    const { run, tool, allowed } = game.view
    if (!run || tool?.type !== 'build') return
    if (asked !== allowed) {
      const worth = new Map(allowed.map((at) => { const p = core.preview(run, [{ type: 'build', offer: tool.offer, at }]); return [at, p.ok ? p.forecast.coins : -1] }))
      asked = allowed
      answer = [...allowed].sort((a, b) => worth.get(b)! - worth.get(a)!)[0]
      const fits = answer && litOf(run).some((x) => x.sector === answer!.sector) ? fitsOf(run, tool.id) : null, top = fits ? Math.max(...allowed.map(fits)) : 0
      boosted = !!fits && (!top || fits(answer!) < top)
    }
    return answer
  }

  /** На экране только то, о чём уже рассказано. Прибор въезжает, когда до его записки дошла очередь. */
  let veiled = new Set<Anchor>()
  function veil(run: RunState | null = game.view.run) {
    const hidden = new Set<Anchor>()
    if (run) {
      for (const [system, parts] of Object.entries(PARTS)) if (!run.setup.open.systems.includes(system as System)) for (const p of parts) hidden.add(p)
      if (guide.enabled && !guide.has('demolish') && !crowded(run) && !run.setup.guilds.includes('ghosts')) hidden.add('demolish')
      // Мастер въезжает вместе с запиской о нём, когда витков на него уже хватает: без неё непонятно, что это за щит.
      if (guide.enabled && !guide.has('master') && !guide.holds('master')) hidden.add('master')
      // И пока карточка на экране: предмет вырастает там, куда улетит её картинка.
      if (guide.enabled) for (const s of CARDED) if (!guide.has('new-' + cardOf(s)) || (showing && shown === cardOf(s))) for (const p of PARTS[s]!) hidden.add(p)
      // Быстрый показ приходит со второй башней: за урок игрок уже рассмотрел, кто что кладёт в корзину.
      if (guide.enabled && !guide.has('speed') && run.setup.script) hidden.add('speed')
      if (run.setup.script) {
        hidden.add('book')
        const now = run.revolution - 1
        for (const [turn, { notes }] of school.flatMap((r) => r.turns).entries()) for (const l of notes) if (l.arrives && !guide.has(l.id) && (turn > now || guide.waits(l.id))) hidden.add(l.at)
      }
    }
    // Прибор въезжает со щелчком шестерни: игрок повернётся к нему раньше, чем прочтёт записку.
    if (run && guide.enabled && [...veiled].some((p) => !hidden.has(p))) sound('gear')
    veiled = hidden
    host.lock(hidden)
    ui.veil(hidden)
    dial.veil(hidden)
  }
  /** На повторе раунда решающая записка говорит прямо и показывает место. */
  const note = (l: LessonDef) => (fails && l.key ? { id: l.id, text: school[round - 1]!.again, at: () => at('cell'), until: 'placed' } : { id: l.id, text: l.text, at: () => at(l.at), until: l.until })

  /** Новая башня, потом гильдия, с которой игрок ещё не играл: её первое здание уже стоит в городе. */
  function newcomer({ run, profile }: View): Novelty | null {
    const tower = run?.phase === 'build' && run.setup.tower in arrivals && !guide.has('new-tower-' + run.setup.tower) ? towerDef(run.setup.tower) : null
    // Башню и новый темп показывает одна карточка. Кто башню уже знает, тому о темпе говорит отдельная.
    const builds = run?.setup.flow?.builds ?? 1, tempo = run?.phase === 'build' && !guide.has('new-builds-' + builds) ? tempos[builds] : undefined
    if (tower) { guide.know('new-builds-' + builds); return { id: 'tower-' + tower.id, title: tower.name, text: arrivals[tower.id as keyof typeof arrivals], from: 'За победу', picture: { building: 'tower-' + tower.id }, to: 'builds' } }
    if (tempo) return { id: 'builds-' + builds, ...tempo, from: 'Новое правило', picture: { icon: 'reward-blueprint' }, to: 'builds' }
    // Гильдию из сердца башни представляют там, где их выбирают, а вторую по счёту, которую не выбирали, уже в городе.
    const bench = !run && !!ui.anchor('guilds'), id = (run?.phase === 'build' ? run.setup.guilds : bench ? unlocked(profile).guilds : []).find((g) => g in greetings && !guide.has('new-guild-' + g))
    if (!id) return null
    const { name, starter } = guildDef(id)
    return { id: 'guild-' + id, title: name, text: greetings[id as keyof typeof greetings], from: id === 'ringers' ? 'За пройденный забег' : 'Из сердца башни', picture: { building: starter }, ...(bench && { to: 'guilds' as const }) }
  }
  /** Здание, которое игрок видит впервые: что оно делает и куда его ставить. В уроке об этом говорят записки. */
  function stranger({ run, fresh }: View): Novelty | null {
    const i = run?.phase === 'build' && !run.setup.script ? run.offers.findIndex((o) => o && fresh.has(o.id)) : -1
    if (i < 0) return null
    const { id, name, where } = buildingDef(run!.offers[i]!.id)
    return { id: 'building-' + id, title: name, text: where?.text ?? '', from: 'Новое здание', about: id, picture: { building: id }, to: WATCH[i]! }
  }
  /** Вторая арка, потом новые виды бонусов по одному. Самую первую арку представляет её система. */
  function boon({ run }: View): Novelty | null {
    const gates = run?.phase === 'build' && guide.has('new-gate') ? run.arch?.gates ?? [] : [], fresh = gates.map((g) => bonuses.find((b) => b.id === g.bonus)!).find((b) => b !== bonuses[0] && !guide.has('new-bonus-' + b.id))
    if (gates.length > 1 && !guide.has('new-gates')) {
      const again = fresh?.id === 'again'
      if (again) guide.know('new-bonus-again')
      return { id: 'gates', title: secondGate.title, text: again ? secondGate.fresh : secondGate.again, from: 'За пройденный раунд', picture: { icon: again ? fresh.icon : bonuses[0]!.icon }, to: 'arch' }
    }
    return fresh ? { id: 'bonus-' + fresh.id, title: fresh.name, text: fresh.text, from: 'Новый бонус арки', picture: { icon: fresh.icon }, to: 'arch' } : null
  }
  /** Система открыта для этого места: в забеге его собственный список, в меню список профиля. */
  const open = ({ run, profile }: View, system: System) => (run ? run.setup.open.systems : profile.systems).includes(system)
  function system(view: View): Novelty | null {
    const next = openings.find((o) => open(view, o.system) && !guide.has('new-' + cardOf(o.system)) && MOMENT[o.system](view))
    return next ? { id: cardOf(next.system), title: next.title, text: next.text, from: next.when === 1 ? 'За пройденный урок' : typeof next.when === 'number' ? 'За пройденный раунд' : 'За пройденный забег', picture: { icon: next.icon }, ...MOMENT[next.system](view)! } : null
  }
  /** Ход, на котором уже была новинка: вторая подождёт следующего. */
  let last = ''
  /** Показать самую раннюю новинку, которой пришло время. Больше одной за ход не бывает. */
  function introduce(view: View): boolean {
    if (showing || view.playing || !guide.enabled) return showing
    // На верстаке представляем подряд всех новых: игрок сейчас из них и выбирает.
    const now = view.run ? `${view.run.setup.seed} ${turnOf(view.run)} ${view.run.phase}` : ui.anchor('guilds') ? `верстак ${newcomer(view)?.id}` : 'меню', guest = stranger(view), due = system(view)
    // Серебряное здание не понять без серебряных часов: сперва рассказываем о часах, сразу следом о нём.
    const watch = due?.id === 'silver' && guest ? due : null, next = now === last ? null : newcomer(view) ?? watch ?? guest ?? due ?? boon(view)
    if (!next) return false
    // Запоминаем до показа: перезагрузка второй раз его не начнёт.
    last = next === watch ? '' : now
    showing = true
    shown = next.id
    if (!next.about) guide.know('new-' + next.id)
    sound('reward')
    void ui.present(next).then(async () => {
      // Арка вырастает на своём месте, и рука показывает, что с ней делать. Потом то же самое делает игрок.
      if (next.id === 'gate') { shown = ''; veil(); await demo() }
      showing = false; veil(); look(game.view)
    })
    return true
  }

  /**
   * Рука берёт здание, подвозит его под арку, даёт прочесть прогноз и возвращает город на место. Щелчок, колесо или клавиша прерывают показ.
   * Поворот самый выгодный из ближних: игрок видит, ради чего крутить.
   */
  async function demo() {
    const run = game.view.run, gate = run?.arch?.gates[0]
    if (!run || !gate || settings.calm || !game.view.turns) return
    const n = run.rings[0]!.length, wide = wideOf(run), home = run.turned ?? 0, half = n / wide / 2 - 1
    const tries = Array.from({ length: half * 2 }, (_, i) => (i < half ? i - half : i - half + 1)).flatMap((k) => { const to = (home + k * wide + n) % n, p = core.preview(run, [{ type: 'spin', to }]); return p.ok && caught({ ...run, turned: to }) ? [{ k, to, p }] : [] })
    const best = tries.sort((a, b) => b.p.forecast.coins - a.p.forecast.coins || Math.abs(a.k) - Math.abs(b.k))[0]
    if (!best) return
    const homes = covered({ ...run, turned: best.to }, gate).flatMap((sector) => run.rings.flatMap((r) => (r[sector] ? [r[sector]!.uid] : []))), uid = homes.sort((a, b) => (best.p.forecast.byBuilding[b]?.coins ?? 0) - (best.p.forecast.byBuilding[a]?.coins ?? 0))[0]!
    const far = (best.k * wide * Math.PI * 2) / n, ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)
    // Рука взяла, повезла, подержала, вернула. Времена в миллисекундах от начала.
    const ride = 500 + 420 * Math.abs(best.k), grab = 700, there = grab + ride, hold = there + 1500, back = hold + ride * 0.6, end = back + 300
    let stop = false
    // Город вернулся туда, откуда его взяли: сам показ ничего не меняет. Игрок взялся сам: рука уступает сразу, до того как он потянет.
    const quit = () => { if (stop) return; stop = true; ui.glove(null); if (game.view.tool?.type === 'city') game.drop() }
    for (const e of ['pointerdown', 'wheel', 'keydown'] as const) addEventListener(e, quit, { once: true, capture: true })
    // Арка сначала встаёт на место.
    await new Promise((ok) => setTimeout(ok, 700))
    if (stop) return
    const t0 = performance.now()
    await new Promise<void>((done) => {
      const frame = () => {
        const t = performance.now() - t0
        if (stop || t >= end) { done(); return }
        const turn = t < grab ? 0 : t < there ? ease((t - grab) / (there - grab)) : t < hold ? 1 : t < back ? 1 - ease((t - hold) / (back - hold)) : 0
        if (t >= grab && t < back) dial.pull(turn * far)
        ui.glove(dial.place({ building: uid }), t > grab * 0.75 && t < back)
        requestAnimationFrame(frame)
      }
      frame()
    })
    for (const e of ['pointerdown', 'wheel', 'keydown'] as const) removeEventListener(e, quit, true)
    quit()
  }

  /** Товар пропадает, а на подносе лежит тот, кто пустит его в дело. */
  function wasted({ run, forecast }: View): { text: string; at: Anchor } | null {
    const [good] = Object.entries(forecast?.wasted ?? {}).filter(([, n]) => n! > 2).sort((a, b) => b[1]! - a[1]!)[0] ?? []
    if (!run || !good || forecast?.hidden) return null
    const i = goods.findIndex((g) => g.id === good)
    const slot = run.offers.findIndex((o) => o && buildingDef(o.id).effects.some(({ do: e, when }) => when === 'activate' && (e.type === 'convert' || e.type === 'sell') && goodSet(e.goods)[i]))
    return slot < 0 ? null : { text: hints.wasted(ofGood[good as GoodId], buildingDef(run.offers[slot]!.id).name.toLowerCase()), at: WATCH[slot]! }
  }

  /** На подносе нет ничего, что заметно прибавит монет, а виток на новые часы есть. */
  function dull({ run, rules, forecast }: View): boolean {
    if (!run || !rules || !forecast || forecast.hidden || run.built || !run.setup.open.systems.includes('coils') || run.coils < rules.refreshCost) return false
    const cells = run.rings.flatMap((r, ring) => r.map((_, sector): Cell => ({ ring, sector })))
    return !run.offers.some((o, offer) => o && cells.some((at) => { const p = core.preview(run, [{ type: 'build', offer, at }]); return p.ok && p.diff > forecast.coins * 0.04 }))
  }

  /** Есть поворот, после которого ход принесёт больше. */
  function better({ run, turns, forecast }: View): boolean {
    const wide = run ? wideOf(run) : 1
    return !!run && turns && !!forecast && run.rings[0]!.some((_, to) => { if (to % wide || to === (run.turned ?? 0)) return false; const p = core.preview(run, [{ type: 'spin', to }]); return p.ok && p.diff > 0 })
  }

  let turn = 0
  /** Ходы, на которых записка уже просила попробовать новинку. */
  const begged = new Map<string, Set<number>>()
  function look(view: View) {
    const { run } = view
    if (view.playing) return
    // Сперва прячем то, чего игрок ещё не знает: иначе оно видно под карточкой новинки.
    if (run) veil(run)
    if (introduce(view)) return
    if (!run || run.phase === 'won' || run.phase === 'lost') {
      if (!run) turn = 0
      guide.forget()
      // Первые рубины: записка ждёт у сердца башни, пока не куплено первое колесо.
      if (!run && view.profile.systems.includes('heart') && view.profile.wheels.length < 2 && wheels.some((w) => canBuy(view.profile, w.id) === 'yes')) guide.add({ id: 'rubies', text: hints.rubies, at: () => at('heart'), until: 'wheel' })
      return
    }
    if (run.phase === 'build') {
      if (turnOf(run) !== turn) {
        turn = turnOf(run)
        // Рассказ живёт один ход: дальше у игрока другие дела.
        guide.forget()
        guide.add(...notesOf(run).map(note))
      }
      // Пока в руке здание, важнее совет, куда его ставить.
      const tell = (id: string, text: string, where: Anchor, button = false) => guide.add({ id, text, at: () => (game.view.tool || game.view.playing ? null : at(where)), button })
      const holds = (id: BuildingId) => { const { tool } = game.view; return tool?.type === 'build' && tool.id === id }
      // Незнакомое здание взяли в руку: записка показывает лучший участок и говорит, почему он лучший.
      if (!run.setup.script) for (const id of view.fresh) { const { where } = buildingDef(id); if (where) guide.add({ id: 'where-' + id, text: where.text, at: () => { const cell = holds(id) ? at('cell') : null; return boosted ? null : cell }, until: 'placed' }) }
      // Под аркой ему сейчас выгоднее, чем там, куда зовёт совет: говорим о том участке, который светится.
      if (!run.setup.script && run.arch && view.fresh.size) guide.add({ id: 'boosted', text: hints.boosted, at: () => { const cell = [...view.fresh].some(holds) ? at('cell') : null; return boosted ? cell : null }, until: 'placed' })
      /** Новинку ещё не пробовали: советы подождут, иначе они лягут поверх её записки. */
      let untried = false
      for (const [system, { text, at: where, until }] of Object.entries(firsts)) {
        const card = cardOf(system as System), id = 'first-' + card, ready = open(view, system as System) && guide.has('new-' + card) && (system === 'coils' ? !run.built && run.coils >= (view.rules?.refreshCost ?? 0) : system === 'spin' ? view.turns && !caught(run) : !run.stand.some((x) => x.sold) && run.stand.some((x) => x.price <= run.coils))
        if (ready && !guide.has(id)) {
          const turns = (begged.get(id) ?? new Set<number>()).add(turnOf(run))
          begged.set(id, turns)
          if (turns.size > PATIENCE) { guide.know(id); guide.forget((x) => x === id) }
          // В руке здание: теперь важнее, куда его ставить.
          else { guide.add({ id, text, at: () => (game.view.tool ? null : at(where)), until, button: true }); untried = true }
        } else guide.forget((x) => x === id)
      }
      // Здание уже поставлено: советы, какое взять, до следующего хода ни к чему.
      const done = run.built >= (view.rules?.builds ?? 1)
      if (done) guide.forget((x) => x === 'refresh' || x.startsWith('wasted-'))
      // Чем платят за поворот, игрок узнаёт сразу после первого: стрелка стоит на месте, а здания уехали. Пока порядок сбит, товар пропадает из-за него, и совет поставить рынок врал бы.
      const upset = !!run.rotations && (view.forecast?.parts.order ?? 0) < 0, price = !!run.rotations && guide.has('first-gate') && !guide.has('order')
      const fee = view.rules?.masterCost ?? 0, helped = run.setup.script || done || upset || price ? null : wasted(view)
      if (upset || price) guide.forget((x) => x.startsWith('wasted-'))
      if (price) guide.add({ id: 'order', text: hints.order, at: () => (game.view.tool || game.view.playing ? null : at('noon')), button: true })
      if (untried || price) guide.forget((x) => x === 'speed' || x.startsWith('wasted-'))
      // В первом раунде новой башни хватает и второго здания.
      else if (!guide.has('speed') && !veiled.has('speed') && !run.setup.script && run.hour > 1) tell('speed', hints.speed, 'speed')
      else if (helped) tell('wasted-' + helped.text, helped.text, helped.at)
      else if (view.canPayEarly && done) tell('early', hints.early, 'early')
      // Поворот бесплатный: сперва он, потом витки.
      else if (ui.anchor('crank') && !view.forecast?.hidden && better(view)) tell('turn', hints.turn, 'arch')
      else if (ui.anchor('crank') && !view.forecast?.hidden) tell('crank', hints.crank, 'crank')
      // Незнакомое здание только что представили: сказать следом, что оно не поможет, было бы странно.
      else if (!guide.has('refresh') && guide.has('first-coils') && !view.fresh.size && dull(view)) tell('refresh', hints.refresh, 'refresh')
      else if (fee && run.coils >= fee) tell('master', hints.master, 'master')
      else if (crowded(run) && run.setup.open.systems.includes('coils')) tell('demolish', hints.demolish, 'demolish')
      else if (run.setup.guilds.includes('ghosts') && run.revolution > 2) tell('ghosts', hints.ghosts, 'demolish')
    }
    veil(run)
  }

  /** Сколько колёс было куплено: первая покупка закрывает записку о рубинах. */
  let owned = game.view.profile.wheels.length
  // Кто сам включил быстрый показ, о нём уже знает.
  onSettings((s) => { if (s.speed === 2 && !guide.has('speed')) { guide.know('speed'); guide.forget((id) => id === 'speed') } })
  guide.onChange = () => veil()
  ui.bench = () => look(game.view)
  game.on((view, change) => {
    // Путь начали заново: всё, что рассказано, снова не рассказано. Кто выключал подсказки, на уроке без них не поймёт ничего.
    if (change === 'profile' && !view.profile.runs && !view.profile.hints.length) {
      guide.forget(); guide.reset(); begged.clear()
      last = ''; round = fails = turn = 0
      set({ hints: true, speed: 1 })
    }
    if (view.profile.wheels.length > owned) guide.did('wheel')
    owned = view.profile.wheels.length
    if (change === 'tool' && view.tool?.type === 'build') { guide.did('picked'); game.showChain(false) }
    if (change === 'playing' && view.playing) { guide.did('launched'); game.showChain(false) }
    if (view.run && view.run.hour !== round) { round = view.run.hour; fails = 0 }
    if (change === 'state' && view.failed) fails++
    if (change === 'run') {
      turn = 0
      // Кто ошибся или вернулся в урок, слышит записки раунда ещё раз: помощи ему нужно больше, а не меньше.
      if (view.run?.setup.script) guide.renew(school[round - 1]!.turns.slice(view.run.turn - 1).flatMap((t) => t.notes.map((l) => l.id)))
    }
    if (change === 'run' || change === 'state' || change === 'playing') look(view)
  })
  return {
    guide, veil,
    /** События журнала закрывают шаги, которые ждут действия. */
    heard(type: string, byPlayer: boolean) {
      if ((type === 'built' || type === 'leveled') && byPlayer) {
        guide.did('placed')
        // В уроке про порядок построенное сразу показывает путь товара: этого не прочтёшь в записке.
        if (game.view.lesson?.goal.kind === 'order') game.showChain(true)
      }
      // Подвёз здание сам, не дожидаясь записки: просить о том же второй раз незачем.
      if (type === 'spun' && game.view.run && caught(game.view.run)) { guide.did('caught'); if (!guide.has('first-gate')) guide.know('first-gate') }
      if (['noon', 'paid', 'refreshed', 'bought'].includes(type)) guide.did(type)
    },
  }
}
