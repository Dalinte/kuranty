// Интерфейс игры: приборы вокруг циферблата, подсказки, клавиши и все экраны. Правил не считает: рисует view и журнал событий.
import type { Change, Dial, Game, Ui, View } from '../app/contract.ts'
import { onSettings, set, settings } from '../app/settings.ts'
import { refusals, terms } from '../content/words.ts'
import type { Anchor, Cell, GameEvent, Source, System } from '../core/types.ts'
import { openBook } from './book.ts'
import { createChoice } from './choice.ts'
import { h, num } from './dom.ts'
import { openHeart } from './heart.ts'
import { createMenu } from './menu.ts'
import { openPause, openResult } from './pause.ts'
import { over, pin, pop, rectOf, refusal, seatOf, send } from './fly.ts'
import { buildingTip, hourText, signTip } from './info.ts'
import { createCounter, createKey, createMoon, createShaft, createSpring, createStand, createTools, createTray } from './instruments.ts'
import { chimeText, hourDef, icon, kick, preload, preloadBench, signed } from './kit.ts'
import { Screens } from './screens.ts'
import { defineTerms, hideTip, rich, showTip, type Place } from './tip.ts'
import './look.css'
import './hud.css'
import './screens.css'

export function createUi(root: HTMLElement, game: Game, dial: Dial): Ui {
  defineTerms(terms)
  const screens = new Screens(root)
  const spring = createSpring(), spend = spring.spend
  const counter = createCounter(game), moon = createMoon(), tools = createTools(game, spend), tray = createTray(game), stand = createStand(game, spend), shaft = createShaft(game, spend)
  const book = () => openBook(game, screens), pause = () => openPause(game, screens, { book, confirm: (...a) => menu.confirm(...a) })
  /** Ключ после показа отдыхает: лишний щелчок, которым пропускали показ, не должен заводить следующий оборот. */
  const REST = 600
  let rest = 0
  const wind = () => {
    const t = performance.now()
    if (!game.view.playing && t < rest) rest = t + REST
    else game.launch()
  }
  const key = createKey(game, { pause, book, wind })
  const hud = h('div', { class: 'hud off' }, counter.el, moon.el, shaft.el, stand.el, h('div', { class: 'corner bl' }, spring.el, tools.el), tray.el, key.el)
  const choice = createChoice(game, screens, hud)
  const menu = createMenu(game, screens, { heart: () => openHeart(game, screens), book, settings: pause })
  const label = h('div', { class: 'plate try' }), news = h('div', { class: 'framed news' })
  hud.append(news)
  over.append(label)
  root.append(hud, over)
  onSettings((s) => document.documentElement.classList.toggle('calm', s.calm))

  /** То, что сейчас на экране во время показа: state уже новый, а числа догоняют его по событиям. */
  const now = { coins: 0, earned: 0, chime: 1, coils: 0 }
  let mouse: Place = { x: innerWidth / 2, y: innerHeight / 2 }
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; if (game.view.tool?.type === 'ring') tryLabel(game.view) }, { passive: true })

  // ── состояние целиком ──
  function sync(view: View) {
    const run = view.run
    hud.classList.toggle('off', !run)
    if (!run || !view.rules) { hover(view); return }
    Object.assign(now, { coins: run.coins, earned: 0, chime: 1, coils: run.coils })
    for (const part of [counter, moon, spring, tools, tray, stand, shaft, key]) part.sync(view)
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
    key.show(soon, trying && f)
    spend(trying?.coils ?? 0)
    counter.forecast(soon && !soon.hidden ? soon.coins : null)
    cellTip(view)
  }
  function tryLabel(view: View) {
    const p = view.preview, t = view.tool
    // Метка стоит над крышей примеряемого здания, а без него над участком.
    const at = !p || !t || view.playing ? null : t.type === 'ring' ? mouse : (p.ok && p.uid !== null && dial.place({ building: p.uid })) || (view.hover && dial.place({ cell: view.hover }))
    label.classList.toggle('on', !!at)
    label.classList.remove('denied')
    if (!at || !p) return
    label.classList.toggle('no', !p.ok)
    if (!p.ok) label.replaceChildren(refusals[p.why])
    else {
      const hidden = p.forecast.hidden, d = p.diff, below = view.hover && view.run?.rings[view.hover.ring]?.[view.hover.sector], up = below && ['build', 'blueprint', 'master'].includes(t!.type) ? below.level + 1 : 0
      label.replaceChildren(...(up ? [icon(`level-${up}`)] : []), h('span', { class: hidden || !d ? 'zero' : d > 0 ? 'up' : 'down' }, hidden ? '?' : d ? signed(d) : '0'), icon('coin'), ...(p.coils > 0 ? [h('span', { class: 'try-cost' }, String(p.coils), icon('coil'))] : []))
    }
    pin(label, at, t!.type === 'ring' ? 26 : 12)
  }
  /** Здание или знак под свободной рукой рассказывают о себе. */
  function cellTip(view: View) {
    clearTimeout(wait)
    const c = view.hover, run = view.run
    hideTip(dial)
    if (c !== muted) muted = null
    if (!c || !run || view.tool || view.playing || view.chain || muted || (screens.open && !screens.top!.classList.contains('aside'))) return
    const b = run.rings[c.ring]?.[c.sector], sign = run.signs[c.sector] ?? null
    if (!b && !sign) return
    wait = window.setTimeout(() => { const at = dial.place({ cell: c }); if (at) showTip(b ? buildingTip(b, view.forecast, sign, run.prices) : signTip(sign!), at, dial) }, 220)
  }

  /** Новый час или спасённая плата: табличка сверху, которая уходит сама. */
  let gone = 0
  function announce(pic: string, title: string, ...text: (Node | string)[]) {
    news.replaceChildren(icon(pic), h('div', null, h('b', null, title), h('p', null, text)))
    news.classList.add('on')
    clearTimeout(gone)
    gone = window.setTimeout(() => news.classList.remove('on'), 3400)
  }

  // ── журнал ──
  dial.turned = (angle) => { shaft.turned(angle); key.turned(angle) }
  const placeOf = (s: Source): Place | null => {
    if ('building' in s) return dial.place({ building: s.building })
    if ('sign' in s) return dial.place({ sector: s.sign })
    if ('gear' in s) { const el = shaft.gear(s.gear); return el && seatOf(el) }
    if ('hand' in s) return dial.place({ hand: true })
    return dial.place({ tower: true })
  }
  /** Шестерня подаёт знак, что помогла. */
  const wink = (s: Source) => { if ('gear' in s) { const el = shaft.gear(s.gear); if (el) kick(el, 'pulse') } }

  function event(e: GameEvent, skipped: boolean) {
    const quiet = skipped || !game.view.run
    switch (e.type) {
      case 'start': short = false; Object.assign(now, { earned: 0, chime: e.chime }); counter.forecast(null); counter.chime(e.chime); key.earned(0, e.chime); break
      case 'coins': {
        now.earned = e.total
        const shown = now.coins + e.total
        if (quiet) { counter.coins(shown); break }
        wink(e.source)
        const at = placeOf(e.source)
        pop('+' + num(e.amount), at, '', undefined, e.amount >= 100)
        key.earned(e.total, now.chime)
        send('coin', at, seatOf(counter.sign.querySelector('.counter-row')!), Math.min(5, 1 + Math.floor(Math.log2(e.amount + 1) / 2)), () => { if (game.view.playing && shown > counter.value) counter.coins(shown) })
        break
      }
      case 'chime': {
        now.chime = e.after
        if (quiet) break
        counter.chime(e.after); counter.ring(); wink(e.source); key.earned(now.earned, e.after)
        const d = e.after - e.before
        if (d) pop((d > 0 ? '+' : '−') + chimeText(Math.abs(Math.round(d * 100) / 100)).slice(1), placeOf(e.source), 'chime', 'chime')
        break
      }
      case 'coils':
        now.coils = e.total
        if (quiet) { spring.coils(e.total); break }
        wink(e.source)
        if ('player' in e.source) spring.coils(e.total)
        else { const at = placeOf(e.source), n = e.total; pop('+' + e.amount, at, 'coil', 'coil'); send('coil', at, seatOf(spring.el), 1, () => spring.coils(n)) }
        break
      case 'grow': if (!quiet) { wink(e.source); pop('+' + e.amount, dial.place({ building: e.uid }), 'growth', 'growth') } break
      case 'react': if (!quiet) wink(e.source); break
      // Только что поставленное здание не рассказывает о себе, пока мышь не ушла с участка.
      case 'built': case 'leveled': muted = game.view.hover; break
      case 'offers': tray.deal(); break
      case 'gearAdded': { const el = shaft.gear(e.gear.uid); if (el) kick(el, 'fresh'); break }
      case 'noon':
        now.coins = e.total
        counter.coins(e.total); counter.chime(1)
        if (!quiet) { kick(counter.sign, 'swing'); moon.turns(Math.max(0, left - 1)) }
        break
      case 'paid': counter.coins(e.early ? 0 : Math.max(0, now.coins - e.payment)); if (!quiet) { kick(counter.sign, 'swing'); send('coin', seatOf(counter.sign), dial.place({ tower: true }) ?? seatOf(counter.sign), 7, () => {}) } break
      case 'won': case 'lost': gain = e.rubies; known = [...game.view.profile.systems]; break
      case 'hour': {
        const rule = e.plan.rules[0], pay = h('span', { class: 'news-pay' }, 'Плата ', icon('coin'), num(e.plan.payment), '.')
        if (e.hour > 1) announce(rule ? `hour-${rule}` : 'moon-full', rule ? `Час ${e.hour}: ${e.plan.rules.map((r) => hourDef(r).name.toLowerCase()).join(' и ')}` : `Час ${e.hour}`, ...e.plan.rules.flatMap((r) => [...rich(hourText(r)), ' ']), pay)
        break
      }
      case 'short':
        short = true
        if (!quiet) kick(counter.sign, 'shake')
        if (e.delayed) announce('gear-fuse', 'Запасная пружина сработала', 'Башня подождёт ещё один оборот.')
        break
    }
  }
  /** Забег решён, профиль уже получил рубины: показываем итог. */
  let gain = 0, known: readonly System[] = [], short = false
  function finish(view: View) {
    const run = view.run
    if (!run || (run.phase !== 'won' && run.phase !== 'lost')) return
    const fresh = view.profile.systems.filter((s) => !known.includes(s))
    window.setTimeout(() => { screens.clear(); openResult(game, screens, run, { rubies: gain, fresh, gaveUp: run.phase === 'lost' && !short }, menu.fresh) }, settings.calm ? 0 : 500)
  }
  /** Сколько оборотов оставалось перед запуском: во время показа view уже говорит о следующем ходе. */
  let left = 3
  /** Был ли забег: из него выходят на стол часовщика. */
  let playing = false

  function change(view: View, why: Change) {
    if (why === 'playing' && !view.playing) rest = performance.now() + REST
    if ((why === 'run' || why === 'profile') && view.profile.runs > 0) preloadBench()
    if (why === 'profile') { menu.refresh(); finish(view) }
    if (why === 'run') {
      if (view.run) menu.close()
      else if (playing) menu.open()
      playing = !!view.run
    }
    if (why === 'hover' || why === 'tool' || why === 'chain') { if (why === 'tool' && view.run && !view.playing) { tray.tool(view); tools.sync(view); choice.sync(view) } hover(view); return }
    if (view.playing && view.run) { hideTip(); hover(view); key.turning(true); tools.sync(view); return }
    sync(view)
    if (view.run && view.rules) left = view.rules.turnsPerHour - view.run.turn + 1
  }
  game.on(change)
  preload()

  // ── клавиши ──
  const finished = () => game.view.run?.phase === 'won' || game.view.run?.phase === 'lost'
  screens.onChange = () => game.still(screens.open)
  screens.onEscape = () => { if (!game.drop() && (game.view.playing || !finished())) pause() }
  // Правая кнопка снимает выбор, пустая рука открывает паузу. Шестерня на валу снимается сама.
  addEventListener('contextmenu', (e) => {
    e.preventDefault()
    if (!game.view.run || (e.target as Element).closest?.('.seats .gear') || (screens.open && !game.view.tool)) return
    screens.onEscape()
  }, true)
  // Щёлкнутый прибор не держит фокус: иначе пробел нажмёт его, а не ключ.
  hud.addEventListener('click', () => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
  addEventListener('keydown', (e) => {
    if (!game.view.run || e.ctrlKey || e.altKey || e.metaKey) return
    const ring = game.view.hoverRing, code = e.code, digit = /^(?:Digit|Numpad)([0-4])$/.exec(code)
    // Награду и створку тоже можно взять цифрой.
    if (screens.open) { if (digit && digit[1] !== '0' && !e.repeat && choice.showing(screens.top)) choice.take(Number(digit[1]) - 1); return }
    if (code === 'Tab') { e.preventDefault(); game.showChain(true); return }
    if (e.repeat) { if (code === 'Space') e.preventDefault(); return }
    if (digit) game.pick(digit[1] === '0' ? 'pocket' : Number(digit[1]) - 1)
    else if (code === 'KeyR') game.refresh()
    else if (code === 'KeyX') game.demolishMode()
    else if (code === 'KeyV') game.hireMode()
    else if (code === 'KeyZ') game.undo()
    else if (code === 'KeyH') { if (!veiled.has('book')) book() }
    else if (code === 'Space') { e.preventDefault(); wind() }
    else if (code === 'KeyF' && !veiled.has('speed')) set({ speed: settings.speed === 1 ? 2 : settings.speed === 2 ? 4 : 1 })
    else if ((code === 'KeyQ' || code === 'KeyE') && ring !== null) game.rotate(ring, code === 'KeyE' ? 1 : -1)
  })
  addEventListener('keyup', (e) => { if (e.code === 'Tab') game.showChain(false) })
  addEventListener('blur', () => game.showChain(false))

  const box = (el: Element | null | undefined): Place | null => { if (!el?.isConnected || !(el as HTMLElement).offsetParent) return null; const r = rectOf(el); return r.w ? r : null }
  /** Приборы, которые обучение выводит на экран по одному. */
  const parts: Partial<Record<Anchor, HTMLElement>> = {
    forecast: key.board, chime: counter.bell, early: counter.early, spring: spring.el, refresh: tools.refresh, demolish: tools.hammer, undo: tools.undo, speed: key.pace, book: key.book,
  }
  let veiled: ReadonlySet<Anchor> = new Set()
  function veil(next: ReadonlySet<Anchor>) {
    for (const [name, el] of Object.entries(parts)) {
      const on = next.has(name as Anchor)
      if (on === veiled.has(name as Anchor)) continue
      el.classList.toggle('veiled', on)
      if (!on) kick(el, 'arrives')
    }
    // Пока о звоне не рассказано, его нет и в прогнозе.
    hud.classList.toggle('no-chime', next.has('chime'))
    veiled = new Set(next)
  }
  /** Рычаг, который сейчас не нужен, спрятан, но место на экране занимает. */
  const lit = (el: Element) => (el.classList.contains('on') ? el : null)
  const anchors: Partial<Record<Anchor, () => Element | null | undefined>> = {
    offers: () => tray.row, offer1: () => tray.row.children[0], forecast: () => key.board, key: () => key.key, turns: () => moon.disk, goal: () => null, spring: () => spring.el, refresh: () => tools.refresh, demolish: () => tools.hammer, master: () => tools.master, undo: () => tools.undo, speed: () => key.pace, book: () => key.book,
    coins: () => counter.sign, early: () => lit(counter.early), crank: () => lit(counter.crank), chime: () => counter.bell, stand: () => stand.el, shaft: () => shaft.el, silver: () => tray.silver(), road: () => moon.road.parentElement,
    doors: choice.doors, heart: menu.heart, steps: menu.steps,
  }
  return {
    sync,
    event,
    // Под открытым экраном приборы не видны, а предметы самого экрана видны.
    anchor(name) { const el = anchors[name]?.() ?? null; return screens.top?.contains(el) === false ? null : box(el) },
    // Примерка уже назвала причину у руки: вторая такая же надпись не нужна, встряхивается первая.
    refuse(why) { if (label.classList.contains('on') && label.textContent === refusals[why]) kick(label, 'denied'); else refusal(refusals[why], mouse) },
    veil,
    present: () => Promise.resolve(),
    menu: menu.open,
  }
}
