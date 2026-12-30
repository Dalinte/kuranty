// Интерфейс игры: приборы вокруг циферблата, подсказки, клавиши и все экраны. Правил не считает: рисует view и журнал событий.
import type { Change, Dial, Game, Novelty, Ui, View } from '../app/contract.ts'
import { onSettings, set, settings } from '../app/settings.ts'
import { refusals, terms } from '../content/words.ts'
import type { Anchor, Cell, GameEvent, Source, System } from '../core/types.ts'
import { openBook } from './book.ts'
import { createChoice } from './choice.ts'
import { h, num } from './dom.ts'
import { openHeart } from './heart.ts'
import { createMenu } from './menu.ts'
import { openPause, openResult } from './pause.ts'
import { hush, over, pin, pop, rectOf, refusal, seatOf, send } from './fly.ts'
import { buildingTip } from './card.ts'
import { signTip } from './info.ts'
import { createQuest, openFailed } from './lesson.ts'
import { createKey, createShaft, createSpring, createStand, createTools, createTray } from './instruments.ts'
import { chimeText, icon, kick, preloadBench, signed } from './kit.ts'
import { openNovelty } from './novelty.ts'
import { createRound } from './round.ts'
import { Screens } from './screens.ts'
import { defineTerms, hideTip, showTip, type Place } from './tip.ts'
import { createTurner, hand } from './turner.ts'
import './look.css'
import './card.css'
import './hud.css'
import './screens.css'

export function createUi(root: HTMLElement, game: Game, dial: Dial): Ui {
  defineTerms(terms)
  const screens = new Screens(root)
  const spring = createSpring(), spend = spring.spend
  const round = createRound(game), quest = createQuest(), tools = createTools(game, spend), tray = createTray(game), stand = createStand(game, spend), shaft = createShaft(game, spend), turner = createTurner(game, dial)
  const book = () => openBook(game, screens), pause = () => openPause(game, screens, { book, fresh: () => menu.fresh(), confirm: (...a) => menu.confirm(...a) })
  /** Ключ после показа отдыхает: лишний щелчок, которым пропускали показ, не должен заводить следующий ход. */
  const REST = 600
  let rest = 0
  const wind = () => {
    // Тот же щелчок сажает на место крупную плашку раунда. Хода он не стоит.
    if (round.opening) return
    const t = performance.now()
    if (!game.view.playing && t < rest) rest = t + REST
    else game.launch()
  }
  const key = createKey(game, { pause, book, wind })
  const hud = h('div', { class: 'hud off' }, turner.el, round.shade, round.el, quest.el, shaft.el, stand.el, h('div', { class: 'corner bl' }, spring.el, tools.el), tray.el, key.el)
  const choice = createChoice(game, screens, hud)
  const menu = createMenu(game, screens, { heart: () => openHeart(game, screens), book, settings: pause, bench: () => ui.bench?.() })
  const label = h('div', { class: 'plate try' }), news = h('div', { class: 'framed news' })
  hud.append(news)
  over.append(label)
  root.append(hud, over)
  onSettings((s) => document.documentElement.classList.toggle('calm', s.calm))

  let mouse: Place = { x: innerWidth / 2, y: innerHeight / 2 }, pulls = false
  // На захват: сцена на том же событии уже спросит, где рука.
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; pulls = e.buttons === 1; if (pulls && game.view.tool?.type === 'city') tryLabel(game.view) }, { passive: true, capture: true })

  // ── состояние целиком ──
  function sync(view: View) {
    const run = view.run
    hud.classList.toggle('off', !run)
    if (!run || !view.rules) { hover(view); return }
    for (const part of [round, quest, spring, tools, tray, stand, shaft, turner, key]) part.sync(view)
    choice.sync(view)
    hover(view)
  }

  // ── примерка и подсказка над зданием ──
  let wait = 0, muted: Cell | null = null
  function hover(view: View) {
    const p = view.preview, f = view.forecast
    tryLabel(view)
    if (view.playing || !view.run) { spend(0); return }
    const trying = p?.ok && view.tool ? p : null, soon = trying?.forecast ?? f
    round.forecast(soon, trying && f)
    spend(trying?.coils ?? 0)
    cellTip(view)
  }
  function tryLabel(view: View) {
    const p = view.preview, t = view.tool
    // Метка стоит над крышей примеряемого здания, а без него над участком. Когда город тянут, она идёт за рукой.
    const at = !p || !t || view.playing ? null : t.type === 'city' ? (pulls ? mouse : null) : (p.ok && p.uid !== null && dial.place({ building: p.uid })) || (view.hover && dial.place({ cell: view.hover }))
    label.classList.toggle('on', !!at)
    label.classList.remove('denied')
    if (!at || !p) return
    label.classList.toggle('no', !p.ok)
    if (!p.ok) label.replaceChildren(refusals[p.why])
    else {
      const hidden = p.forecast.hidden, d = p.diff, below = view.hover && view.run?.rings[view.hover.ring]?.[view.hover.sector], up = below && ['build', 'blueprint', 'master'].includes(t!.type) ? below.level + 1 : 0
      label.replaceChildren(...(up ? [icon(`level-${up}`)] : []), h('span', { class: hidden || !d ? 'zero' : d > 0 ? 'up' : 'down' }, hidden ? '?' : d ? signed(d) : '0'), icon('coin'), h('small', null, 'за ход'), ...(t!.type === 'city' && !hidden && p.forecast.parts.order ? [h('small', { class: p.forecast.parts.order < 0 ? 'down' : 'up' }, `порядок ${signed(p.forecast.parts.order)}`)] : []), ...(p.coils > 0 ? [h('span', { class: 'try-cost' }, String(p.coils), icon('coil'))] : []))
    }
    pin(label, at, t!.type === 'city' ? 26 : 12, seatOf(round.lane))
  }
  /** Здание или знак под свободной рукой рассказывают о себе. */
  function cellTip(view: View) {
    clearTimeout(wait)
    const c = view.hover, run = view.run
    hideTip(dial)
    if (c !== muted) muted = null
    if (!c || !run || view.tool || view.playing || view.chain || muted || (screens.open && !screens.top!.classList.contains('aside'))) return
    const b = run.rings[c.ring]?.[c.sector], sign = run.signs[c.sector] ?? null
    // Пока город можно крутить, знак рассказывает о себе только сам, со своего медальона: иначе он закрывал бы город на каждом участке.
    if (!b && (!sign || view.turns)) return
    wait = window.setTimeout(() => { const at = dial.place({ cell: c }); if (at) showTip(b ? buildingTip(b, view, sign) : signTip(sign!), at, dial) }, 220)
  }

  /** Спасённый раунд: табличка под полосой, которая уходит сама. */
  let gone = 0
  function announce(pic: string, title: string, text: string) {
    news.replaceChildren(icon(pic), h('div', null, h('b', null, title), h('p', null, text)))
    news.classList.add('on')
    clearTimeout(gone)
    gone = window.setTimeout(() => news.classList.remove('on'), 3400)
  }

  // ── журнал ──
  dial.turned = (angle) => { shaft.turned(angle); key.turned(angle) }
  const placeOf = (s: Source): Place | null => {
    if ('building' in s) return dial.place({ building: s.building, number: true })
    if ('sign' in s) return dial.place({ sector: s.sign })
    if ('bonus' in s) return dial.place({ sector: s.bonus })
    if ('gear' in s) { const el = shaft.gear(s.gear); return el && seatOf(el) }
    if ('hand' in s) return dial.place({ hand: true })
    return dial.place({ tower: true })
  }
  /** Шестерня подаёт знак, что помогла. */
  const wink = (s: Source) => { if ('gear' in s) { const el = shaft.gear(s.gear); if (el) kick(el, 'pulse') } }

  function event(e: GameEvent, skipped: boolean) {
    const quiet = skipped || !game.view.run
    if (glowing && USED[glowing]?.includes(e.type) && !(e.type === 'coils' && e.amount > 0)) dark()
    switch (e.type) {
      case 'start': short = false; round.start(e.chime); break
      case 'coins': {
        if (quiet) { round.earned(e.total); break }
        wink(e.source)
        const at = placeOf(e.source), slot = round.live()
        // Проезжая мимо, стрелка зажигает табличку здания: то же число рядом второй раз не нужно.
        if (!('building' in e.source && dial.shows(e.source.building))) pop('+' + num(e.amount), at, '', 'coin', e.amount >= 100)
        if (slot) send('coin', at, seatOf(slot), Math.min(5, 1 + Math.floor(Math.log2(e.amount + 1) / 2)), () => { if (round.live() === slot) round.earned(e.total) })
        break
      }
      case 'chime': {
        if (quiet) break
        round.chime(e.after); round.ring(); wink(e.source)
        const d = e.after - e.before
        if (d && !('building' in e.source && dial.shows(e.source.building))) pop((d > 0 ? '+' : '−') + chimeText(Math.abs(Math.round(d * 100) / 100)).slice(1), placeOf(e.source), 'chime', 'chime')
        break
      }
      case 'coils':
        if (quiet) { spring.coils(e.total); break }
        wink(e.source)
        if ('player' in e.source) spring.coils(e.total)
        else { const at = placeOf(e.source), n = e.total; pop('+' + e.amount, at, 'coil', 'coil'); send('coil', at, seatOf(spring.el), 1, () => spring.coils(n)) }
        break
      // В уроке о росте ещё не рассказано.
      case 'grow': if (!quiet && !game.view.run?.setup.script) { wink(e.source); pop('+' + e.amount, dial.place({ building: e.uid, number: true }), 'growth', 'growth') } break
      case 'react': if (!quiet) wink(e.source); break
      // Только что поставленное здание не рассказывает о себе, пока мышь не ушла с участка.
      case 'built': case 'leveled': muted = game.view.hover; break
      case 'offers': tray.deal(); break
      case 'stand': if (e.refreshed) requestAnimationFrame(() => stand.deal()); break
      case 'gearAdded': { const el = shaft.gear(e.gear.uid); if (el) kick(el, 'fresh'); break }
      case 'noon': round.noon(e.coins); break
      case 'paid': if (!quiet) { const goal = seatOf(round.goal); send('coin', goal, dial.place({ tower: true }) ?? goal, 7, () => {}) } break
      case 'won': case 'lost': purse = game.view.profile.rubies; known = [...game.view.profile.systems]; break
      case 'hour': round.open(game.view, e.hour === 1); break
      case 'short':
        short = true
        if (!quiet) round.shake()
        if (e.delayed) announce('gear-fuse', 'Запасная пружина сработала', 'Башня подождёт ещё один ход.')
        break
    }
  }
  /** Где сейчас светится место новинки и как его погасить. */
  let glowing: Anchor | null = null, dark = () => {}
  /** Забег решён, профиль уже получил рубины: показываем итог. */
  let purse = 0, known: readonly System[] = [], short = false
  function finish(view: View) {
    const run = view.run
    if (!run || (run.phase !== 'won' && run.phase !== 'lost')) return
    const fresh = view.profile.systems.filter((s) => !known.includes(s))
    window.setTimeout(() => { screens.clear(); openResult(game, screens, run, { rubies: view.profile.rubies - purse, fresh, gaveUp: run.phase === 'lost' && !short }, menu.fresh) }, settings.calm ? 0 : 500)
  }
  /** Был ли забег: из него выходят на стол часовщика. */
  let playing = false

  function change(view: View, why: Change) {
    if (why === 'playing' && !view.playing) rest = performance.now() + REST
    if (why === 'playing' || why === 'tool') hush()
    if ((why === 'run' || why === 'profile') && view.profile.runs > 0) preloadBench()
    if (why === 'profile') { menu.refresh(); finish(view) }
    if (why === 'run') {
      dark()
      if (view.run) menu.close()
      else if (playing) menu.open()
      playing = !!view.run
    }
    if (view.run && why === 'hover') turner.sync(view)
    if (why === 'hover' || why === 'tool' || why === 'chain') { if (why === 'tool' && view.run && !view.playing) { tray.tool(view); tools.sync(view); choice.sync(view); stand.sync(view); shaft.sync(view) } hover(view); return }
    if (!view.failed && failing) { screens.close(failing); failing = null }
    if (view.playing && view.run) { hideTip(); hover(view); key.turning(true); tools.sync(view); quest.sync(view); turner.sync(view); return }
    sync(view)
    // Сначала видно, сколько не хватило на шкале, потом приходит экран.
    if (view.failed && why === 'state') window.setTimeout(() => { if (game.view.failed && !failing) failing = openFailed(game, screens, game.view, menu.confirm) }, settings.calm ? 0 : 900)
  }
  let failing: HTMLElement | null = null
  game.on(change)

  // ── клавиши ──
  /** Не чаще стольких миллисекунд город делает шаг, пока клавишу держат. */
  const STEP = 110
  let stepped = 0
  const finished = () => game.view.run?.phase === 'won' || game.view.run?.phase === 'lost'
  // Слой отказов лежит выше экранов: без этого плашка повисла бы поверх паузы.
  screens.onChange = () => { if (screens.open) hush(); game.still(screens.open) }
  screens.onEscape = () => { if (!game.drop() && (game.view.playing || !finished())) pause() }
  // Правая кнопка снимает выбор, пустая рука открывает паузу.
  addEventListener('contextmenu', (e) => {
    e.preventDefault()
    if (!game.view.run || (screens.open && !game.view.tool)) return
    screens.onEscape()
  }, true)
  // Щёлкнутый прибор не держит фокус: иначе пробел нажмёт его, а не ключ.
  hud.addEventListener('click', () => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
  addEventListener('keydown', (e) => {
    if (!game.view.run || e.ctrlKey || e.altKey || e.metaKey) return
    const code = e.code, digit = /^(?:Digit|Numpad)([0-6])$/.exec(code)
    // Награду и створку тоже можно взять цифрой.
    if (screens.open) { if (digit && digit[1] !== '0' && !e.repeat && choice.showing(screens.top)) choice.take(Number(digit[1]) - 1); return }
    if (code === 'Tab') { e.preventDefault(); game.showChain(true); return }
    // Клавиши поворота можно держать: город едет шаг за шагом.
    if (code === 'KeyQ' || code === 'KeyE') { if (e.timeStamp - stepped < STEP) return; stepped = e.timeStamp; game.nudge(code === 'KeyQ' ? -1 : 1); return }
    if (e.repeat) { if (code === 'Space') e.preventDefault(); return }
    if (digit) game.pick(digit[1] === '0' ? 'pocket' : Number(digit[1]) - 1)
    else if (code === 'KeyR') game.refresh()
    else if (code === 'KeyX') game.demolishMode()
    else if (code === 'KeyV') game.hireMode()
    else if (code === 'KeyZ') game.undo()
    else if (code === 'KeyH') { if (!veiled.has('book')) book() }
    else if (code === 'Space') { e.preventDefault(); wind() }
    else if (code === 'KeyF' && !veiled.has('speed')) set({ speed: settings.speed === 1 ? 2 : 1 })
  })
  addEventListener('keyup', (e) => { if (e.code === 'Tab') game.showChain(false) })
  addEventListener('blur', () => game.showChain(false))

  const box = (el: Element | null | undefined): Place | null => { if (!el?.isConnected || !(el as HTMLElement).offsetParent) return null; const r = rectOf(el); return r.w ? r : null }
  /** Приборы, которые обучение выводит на экран по одному. */
  const parts: Partial<Record<Anchor, HTMLElement>> = {
    chime: round.bell, early: round.early, spring: spring.el, refresh: tools.refresh, demolish: tools.hammer, master: tools.master, undo: tools.undo, speed: key.pace, book: key.book, shaft: shaft.el, stand: stand.el, arch: turner.el,
  }
  let veiled: ReadonlySet<Anchor> = new Set()
  function veil(next: ReadonlySet<Anchor>) {
    for (const [name, el] of Object.entries(parts)) {
      const on = next.has(name as Anchor)
      if (on === veiled.has(name as Anchor)) continue
      el.classList.toggle('veiled', on)
      if (!on) kick(el, 'arrives')
    }
    veiled = new Set(next)
  }
  /** Рычаг, который сейчас не нужен, спрятан, но место на экране занимает. */
  const lit = (el: Element) => (el.classList.contains('on') ? el : null)
  const anchors: Partial<Record<Anchor, () => Element | null | undefined>> = {
    offers: () => tray.row, offer1: () => tray.row.children[0], offer2: () => tray.row.children[1], offer3: () => tray.row.children[2], offer4: () => tray.row.children[3], offer5: () => tray.row.children[4], offer6: () => tray.row.children[5], builds: () => tray.el.querySelector('.builds.on'), forecast: () => round.live(), key: () => key.key, turns: () => round.turns, goal: () => (quest.el.classList.contains('on') ? quest.el : null), spring: () => spring.el, refresh: () => tools.refresh, demolish: () => tools.hammer, master: () => tools.master, undo: () => tools.undo, speed: () => key.pace, book: () => key.book,
    coins: () => round.goal, early: () => lit(round.early), crank: () => lit(round.crank), chime: () => round.bell, stand: () => (stand.el.classList.contains('away') ? null : stand.el), shaft: () => shaft.el, silver: () => tray.silver(), rule: () => round.rule(),
    doors: choice.doors, heart: menu.heart, guilds: menu.guilds,
  }
  /** Под открытым экраном приборы не видны, а предметы самого экрана видны. */
  const seen = (name: Anchor) => { const el = anchors[name]?.() ?? null; return screens.top?.contains(el) === false ? null : el }

  // ── новинки ──
  /** Где новинка живёт: у сцены спрашиваем каждый раз, она плывёт за мышью. */
  const home = (name: Anchor): Place | null => {
    // Новая арка встаёт последней: вторая карточка летит ко второй.
    if (name === 'arch') return dial.place({ gate: (game.view.run?.arch?.gates.length ?? 1) - 1 })
    if (name === 'sign') { const sector = game.view.run?.signs.findIndex(Boolean) ?? -1; return sector < 0 ? null : dial.place({ sector }) }
    return box(seen(name))
  }
  /** Чем пользуются на этом месте: после такого события оно гаснет. По остальным местам щёлкают. */
  const USED: Partial<Record<Anchor, readonly GameEvent['type'][]>> = { spring: ['coils'], arch: ['spun'], sign: ['built', 'leveled'], silver: ['built'], shaft: ['gearAdded'], doors: ['hour'], rule: ['hour'] }
  /** Место новинки светится, пока игрок им не воспользуется. */
  function light(name: Anchor) {
    dark()
    const el = seen(name), halo = h('div', { class: 'halo' })
    let frame = 0
    const off = () => dark(), follow = () => {
      const p = screens.open || game.view.playing ? null : home(name)
      halo.classList.toggle('on', !!p)
      if (p) halo.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`
      frame = requestAnimationFrame(follow)
    }
    if (el) { el.classList.add('lit'); el.addEventListener('pointerdown', off) } else { over.append(halo); follow() }
    glowing = name
    dark = () => { glowing = null; dark = () => {}; el?.classList.remove('lit'); el?.removeEventListener('pointerdown', off); cancelAnimationFrame(frame); halo.remove() }
  }
  /** Место, куда летит предмет. Спрятанный прибор въезжает ему навстречу: меряем до въезда, иначе предмет промахнётся. */
  function meet(name: Anchor): Place | null {
    if (!veiled.has(name)) return home(name)
    parts[name]?.classList.remove('veiled')
    const at = home(name)
    veil(new Set([...veiled].filter((x) => x !== name)))
    return at
  }
  async function present(n: Novelty) {
    // Посреди экрана одно дело за раз: сначала новый раунд садится в лоток.
    await Promise.resolve()
    while (round.opening) await round.landed()
    const { about } = n
    await openNovelty(screens, n, game.view, () => (about ? tray.nest(about) : n.to ? meet(n.to) : null))
    // Часы нового здания и так стоят в лучах.
    if (about) tray.caught(about)
    else if (n.to) light(n.to)
  }

  const ui: Ui = {
    sync,
    event,
    // Пока посреди экрана стоит новый раунд, записки ждут.
    anchor: (name) => (round.opening ? null : box(seen(name))),
    refuse(why) {
      // Ход без постройки заводят ключом или пробелом, а мышь в это время где угодно: говорим у ключа.
      if (why === 'idle' || why === 'more') { hideTip(); kick(key.key, 'shake'); refusal(refusals[why], round.early.matches(':hover') ? mouse : seatOf(key.key), true) }
      // Примерка уже назвала причину у руки: вторая такая же надпись не нужна, встряхивается первая.
      else if (label.classList.contains('on') && label.textContent === refusals[why]) kick(label, 'denied')
      else refusal(refusals[why], mouse)
    },
    veil,
    present,
    glove(at, held = false) { hand(at, held); pulls = held; if (at) mouse = at; if (game.view.run) tryLabel(game.view) },
    menu: menu.open,
  }
  return ui
}
