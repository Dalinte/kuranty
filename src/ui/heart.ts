// Сердце башни: прокачка это настоящий механизм. Купленное колесо встаёт на ось, цепляется за соседнее и крутится вместе с ним.
// О том, что будет потом, механизм молчит: дальше ближайшего колеса видны одни пустые оси, а колёс ещё закрытой системы нет совсем.
import type { Game } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import * as content from '../content/index.ts'
import { canBuy } from '../core/profile.ts'
import type { Feature, Opens, WheelDef } from '../core/types.ts'
import { cog, cogOver, type Metal } from './cog.ts'
import { h, num } from './dom.ts'
import { brass, buildingDef, gearDef, guildDef, handDef, icon, kick, signDef, thumb, towerDef } from './kit.ts'
import type { Screens } from './screens.ts'
import { hideTip, tip } from './tip.ts'

/** Возможности, у которых нет своего предмета в игре. */
const FEATURE: Record<Feature, string> = { pocket: 'pocket', wideStand: 'reward-goldGear', signPick: 'reward-sign', firstGear: 'reward-gear', freeLook: 'tool-refresh' }

/** Скорость главной пружины, градусов в секунду. Остальные считаются по числу зубьев. */
const PACE = 7
interface Spot { def: WheelDef; x: number; y: number; r: number; /** Угол в нулевой момент и скорость. */ turn: number; speed: number }

const span = (list: Iterable<Spot>) => { const b = [...list]; return { x0: Math.min(...b.map((s) => s.x - s.r)), x1: Math.max(...b.map((s) => s.x + s.r)), y0: Math.min(...b.map((s) => s.y - s.r)), y1: Math.max(...b.map((s) => s.y + s.r)) } }

/** Место и угол каждого колеса. Угол подобран так, чтобы зуб ребёнка попадал во впадину родителя. tilt поворачивает весь механизм. seen: чьи места нужны на экране. */
function layout(seen: (id: string) => boolean, tilt = 0): Map<string, Spot> {
  const out = new Map<string, Spot>()
  for (const def of content.wheels) {
    const r = (def.teeth * content.toothModule) / 2, p = def.parent ? out.get(def.parent) : undefined
    if (!p) { out.set(def.id, { def, x: 0, y: 0, r, turn: 0, speed: PACE }); continue }
    // На экране ось Y смотрит вниз, поэтому угол берём с минусом.
    const a = -def.angle - tilt, rad = (a * Math.PI) / 180, k = p.def.teeth / def.teeth
    out.set(def.id, { def, x: p.x + Math.cos(rad) * (p.r + r), y: p.y + Math.sin(rad) * (p.r + r), r, turn: a + 180 + (a - p.turn) * k - 180 / def.teeth, speed: -p.speed * k })
  }
  // Экран шире, чем выше: высокий механизм кладём набок, и колёса остаются крупными.
  const { x0, x1, y0, y1 } = span([...out.values()].filter((s) => seen(s.def.id)))
  return tilt || y1 - y0 < (x1 - x0) * 1.1 ? out : layout(seen, -90)
}

/** Что открыло колесо: значки и имена для таблички. */
function opened(o: Opens): [Node, string][] {
  return [
    ...(o.guilds ?? []).map((id): [Node, string] => [icon(`guild-${id}`), guildDef(id).name]), ...(o.towers ?? []).map((id): [Node, string] => [thumb(`tower-${id}`), towerDef(id).name]),
    ...(o.hands ?? []).map((id): [Node, string] => [thumb(`hand-${id}`), handDef(id).name]), ...(o.buildings ?? []).map((id): [Node, string] => [thumb(id), buildingDef(id).name]),
    ...(o.gears ?? []).map((id): [Node, string] => [icon(`gear-${id}`), gearDef(id).name]), ...(o.signs ?? []).map((id): [Node, string] => [icon(`sign-${id}`), signDef(id).name]),
  ]
}

/** На ступице лежит первое из того, что колесо открывает. */
const face = (w: WheelDef) => opened(w.opens)[0]?.[0] ?? icon(w.opens.feature ? FEATURE[w.opens.feature] : 'coil')

export function openHeart(game: Game, screens: Screens) {
  const seen = (id: string) => canBuy(game.view.profile, id) !== 'system', spots = layout(seen), box = [...spots.values()].filter((s) => seen(s.def.id)), wheels = new Map<string, HTMLElement>()
  const { x0, x1, y0, y1 } = span(box)
  const rubies = h('b', null), wall = h('div', { class: 'works', style: { '--w': x1 - x0, '--h': y1 - y0 } }), found = h('div', { class: 'framed found' })
  const node = h('div', { class: 'heart' }, wall,
    h('div', { class: 'heart-side' }, h('h2', null, 'Сердце башни'), h('div', { class: 'heart-rubies' }, icon('ruby'), rubies), h('p', null, 'Рубин приходит за каждый пройденный раунд.')),
    found, brass('Вернуться к столу', () => screens.close(node), 'heart-back', 'close'))

  function state(id: string) {
    const c = canBuy(game.view.profile, id)
    return c === 'yes' ? 'ready' : c === 'owned' ? 'owned' : c === 'parent' ? 'far' : 'near'
  }
  const reason = (w: WheelDef) => {
    const c = canBuy(game.view.profile, w.id)
    return c === 'win' ? `Сначала выиграй забег на башне «${towerDef(w.needsWin!).name}».` : c === 'rubies' ? `Не хватает рубинов: нужно ${w.cost}, а есть ${game.view.profile.rubies}.` : c === 'yes' ? `Щёлкни, чтобы поставить колесо за ${w.cost}.` : ''
  }

  /** Пустая ось: место есть, а что на нём будет, игрок узнает, когда дойдёт. */
  function axle(s: Spot) {
    const el = h('span', { class: 'axle', style: { '--x': s.x - x0, '--y': s.y - y0 } }, icon('seat'))
    wheels.get(s.def.id)?.replaceWith(el)
    if (!el.isConnected) wall.append(el)
    wheels.set(s.def.id, el)
  }
  function place(s: Spot) {
    const st = state(s.def.id), metal: Metal = st === 'owned' ? (s.def.id === 'mainspring' ? 'gold' : 'brass') : 'copper'
    if (st === 'far') return axle(s)
    const rim = h('span', { class: 'wheel-rim' })
    rim.append(cog({ teeth: s.def.teeth, metal, spokes: s.def.teeth > 26 ? 6 : 5 }))
    const el = h('button', { class: `wheel ${st}`, 'data-id': s.def.id, 'aria-label': s.def.name, 'aria-disabled': String(st !== 'ready'), style: { '--x': s.x - x0, '--y': s.y - y0, '--d': 2 * s.r * cogOver(s.def.teeth), '--r': s.r }, onclick: () => buy(s) },
      h('span', { class: 'wheel-lift' }, rim, h('span', { class: 'wheel-hub' }, face(s.def))),
      st === 'owned' ? null : h('span', { class: `plate wheel-price ${st}` }, canBuy(game.view.profile, s.def.id) === 'win' ? icon('lock') : [String(s.def.cost), icon('ruby')]))
    if (st === 'owned') spin(rim, s)
    else rim.style.rotate = `${s.turn}deg`
    el.addEventListener('pointerenter', () => { if (just !== s.def.id) just = '' })
    // Только что купленное колесо рассказывает о себе табличкой, вторая подсказка закрыла бы механизм.
    // Она встаёт с внешней стороны и не закрывает родителя.
    const up = s.def.parent ? spots.get(s.def.parent)! : null
    tip(el, () => (just === s.def.id ? null : { title: s.def.name, text: [s.def.text, reason(s.def)].filter(Boolean).join('\n'), side: up && up.y < s.y ? 'below' : 'above' }))
    wheels.get(s.def.id)?.replaceWith(el)
    if (!el.isConnected) wall.append(el)
    wheels.set(s.def.id, el)
  }
  /** Все колёса отсчитывают время от одного момента, поэтому зубья не расходятся. */
  function spin(rim: HTMLElement, s: Spot) {
    if (settings.calm) { rim.style.rotate = `${s.turn}deg`; return }
    const a = rim.animate([{ rotate: `${s.turn}deg` }, { rotate: `${s.turn + Math.sign(s.speed) * 360}deg` }], { duration: (360 / Math.abs(s.speed)) * 1000, iterations: Infinity })
    a.startTime = 0
  }

  let just = ''
  function buy(s: Spot) {
    if (state(s.def.id) !== 'ready') { const el = wheels.get(s.def.id); if (el && state(s.def.id) !== 'owned') kick(el, 'nope'); return }
    hideTip()
    if (!game.buyWheel(s.def.id)) return
    just = s.def.id
    draw()
    const el = wheels.get(s.def.id)!, lift = el.querySelector<HTMLElement>('.wheel-lift')!
    if (!settings.calm) {
      // Колесо опускается на ось, зубья входят в зацепление, и оно разгоняется до скорости соседей.
      lift.animate([{ transform: 'scale(1.7)', opacity: 0.2, filter: 'drop-shadow(0 3rem 2rem #000)' }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(.97)', offset: 0.86 }, { transform: 'none', filter: 'none' }], { duration: 620, easing: 'cubic-bezier(.4,0,.8,.6)' })
      const run = 1500, lag = (s.speed * run) / 2000
      lift.firstElementChild!.parentElement!.animate([{ rotate: `${lag * 2}deg` }, { rotate: '0deg' }], { duration: run, easing: 'cubic-bezier(.33,.67,.67,1)', composite: 'add' })
      window.setTimeout(() => { kick(el, 'joined'); sparks(el) }, 560)
    }
    window.setTimeout(() => {
      const list = opened(s.def.opens)
      found.replaceChildren(h('b', null, `Встало колесо «${s.def.name}»`), list.length ? h('div', { class: 'found-row' }, list.map(([pic, name]) => h('span', null, pic, name))) : h('p', null, s.def.text))
      found.classList.add('on')
      clearTimeout(hide)
      hide = window.setTimeout(() => found.classList.remove('on'), 5200)
    }, settings.calm ? 0 : 700)
  }
  let hide = 0
  function sparks(el: HTMLElement) {
    for (let i = 0; i < 14; i++) {
      const s = h('i', { class: 'spark' }), a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, d = 70 + Math.random() * 90
      el.append(s)
      s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 30}px) scale(.2)`, opacity: 0 }], { duration: 500 + Math.random() * 300, easing: 'ease-out' }).onfinish = () => s.remove()
    }
  }
  function draw() { rubies.textContent = num(game.view.profile.rubies); for (const s of box) place(s) }

  draw()
  dispatchEvent(new CustomEvent('mood', { detail: 'heart' }))
  screens.show(node, { onClose: () => { clearTimeout(hide); dispatchEvent(new CustomEvent('mood', { detail: 'menu' })) } })
}
