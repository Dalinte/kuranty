// Сердце башни: прокачка это настоящий механизм. Купленное колесо встаёт на ось, цепляется за соседнее и крутится вместе с ним.
// О том, что будет потом, механизм молчит: дальше ближайшего колеса видны одни пустые оси, а колёс ещё закрытой системы нет совсем.
import type { Game } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import * as content from '../content/index.ts'
import { canBuy } from '../core/profile.ts'
import type { Feature, Opens, WheelDef } from '../core/types.ts'
import { cog, cogOver, type Metal } from './cog.ts'
import { h, num, plural } from './dom.ts'
import { rectOf } from './fly.ts'
import { brass, buildingDef, gearDef, guildDef, handDef, icon, kick, signDef, thumb, towerDef } from './kit.ts'
import type { Screens } from './screens.ts'
import { hideTip, tip, type Place } from './tip.ts'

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

/** Место таблички w×hgt рядом с колесом: с той стороны, где она закроет меньше других. Пустые оси закрывать можно. */
function beside(at: Place, w: number, hgt: number, others: readonly Place[]) {
  const W = innerWidth, H = innerHeight, gap = W * 0.008, cx = at.x + (at.w! - w) / 2, cy = at.y + (at.h! - hgt) / 2
  const both = (a: number, b: number, c: number, d: number) => Math.max(0, Math.min(b, d) - Math.max(a, c))
  const hides = (p: Place) => others.reduce((sum, o) => sum + both(p.x, p.x + w, o.x, o.x + o.w!) * both(p.y, p.y + hgt, o.y, o.y + o.h!), 0)
  const sides: Place[] = [{ x: at.x + at.w! + gap, y: cy }, { x: at.x - gap - w, y: cy }, { x: cx, y: at.y + at.h! + gap * 3 }, { x: cx, y: at.y - gap - hgt }]
  return sides.map(({ x, y }) => ({ x: Math.max(W * 0.1, Math.min(W * 0.9 - w, x)), y: Math.max(H * 0.03, Math.min(H * 0.89 - hgt, y)) })).reduce((a, b) => (hides(b) < hides(a) - 1 ? b : a))
}

export function openHeart(game: Game, screens: Screens) {
  const seen = (id: string) => canBuy(game.view.profile, id) !== 'system', spots = layout(seen), wheels = new Map<string, HTMLElement>()
  /** Левый верхний угол механизма: он растёт с каждым колесом. */
  let x0 = 0, y0 = 0
  const rubies = h('b', null), told = h('p', null), wall = h('div', { class: 'works' }), found = h('div', { class: 'framed found' }), card = h('div', { class: 'framed wheel-card' })
  const node = h('div', { class: 'heart' }, wall,
    h('div', { class: 'heart-side' }, h('h2', null, 'Сердце башни'), h('div', { class: 'heart-rubies' }, icon('ruby'), rubies), told),
    found, card, brass('Вернуться к столу', () => screens.close(node), 'heart-back', 'close'))

  function state(id: string) {
    const c = canBuy(game.view.profile, id)
    return c === 'yes' ? 'ready' : c === 'owned' ? 'owned' : c === 'parent' || c === 'win' ? 'far' : 'near'
  }

  // ── выбор ──
  /** Щелчок только выбирает колесо, ставит его кнопка на табличке: рубины копят долго, и случайный щелчок их не тратит. */
  let chosen = ''
  function choose(id: string) {
    wheels.get(chosen)?.classList.remove('chosen')
    chosen = id
    card.classList.toggle('on', !!id)
    if (!id) return
    hideTip()
    const el = wheels.get(id)!, s = spots.get(id)!, st = state(id), lack = s.def.cost - game.view.profile.rubies
    el.classList.add('chosen')
    card.replaceChildren(h('b', null, s.def.name), h('p', null, s.def.text), ...(st === 'owned' ? [h('small', null, 'Это колесо уже стоит.')] : [
      h('button', { class: 'brass', 'aria-disabled': String(lack > 0), onclick: () => (lack > 0 ? kick(card, 'nope') : buy(s)) }, h('span', null, `Поставить за ${s.def.cost} `, icon('ruby'))),
      ...(lack > 0 ? [h('small', null, `Не хватает ${lack} ${plural(lack, 'рубина', 'рубинов', 'рубинов')}.`)] : []),
    ]))
    // В долях экрана: окно можно растянуть, не закрывая таблички.
    const at = beside(rectOf(el), card.offsetWidth, card.offsetHeight, [...node.querySelectorAll('.wheel, .heart-side')].map(rectOf))
    card.style.left = `${(at.x / innerWidth) * 100}%`; card.style.top = `${(at.y / innerHeight) * 100}%`
  }
  node.addEventListener('click', (e) => { if (!(e.target as Element).closest('.wheel, .wheel-card')) choose('') })
  // Esc сначала снимает выбор и только потом уводит к столу.
  node.addEventListener('keydown', (e) => { if (e.key === 'Escape' && chosen) { e.preventDefault(); choose('') } })

  /** Пустая ось: место есть, а что на нём будет, игрок узнает, когда дойдёт. */
  function axle(s: Spot) {
    const el = h('span', { class: 'axle', style: { '--x': s.x - x0, '--y': s.y - y0 } }, icon('seat'))
    wheels.get(s.def.id)?.replaceWith(el)
    if (!el.isConnected) wall.append(el)
    wheels.set(s.def.id, el)
  }
  /** Ценник висит с внешней стороны, прочь от родителя: внутри механизма он закрыл бы соседей. */
  function outward(s: Spot) {
    const p = spots.get(s.def.parent!)!, dx = s.x - p.x, dy = s.y - p.y
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'at-right' : 'at-left') : dy > 0 ? 'at-below' : 'at-above'
  }
  function place(s: Spot) {
    const st = state(s.def.id), metal: Metal = st === 'owned' ? (s.def.id === 'mainspring' ? 'gold' : 'brass') : 'copper'
    if (st === 'far') return axle(s)
    const rim = h('span', { class: 'wheel-rim' })
    rim.append(cog({ teeth: s.def.teeth, metal, spokes: s.def.teeth > 26 ? 6 : 5 }))
    const el = h('button', { class: `wheel ${st}`, 'data-id': s.def.id, 'data-sound': 'ringClick', 'aria-label': s.def.name, style: { '--x': s.x - x0, '--y': s.y - y0, '--d': 2 * s.r * cogOver(s.def.teeth), '--r': s.r }, onclick: () => choose(s.def.id) },
      h('span', { class: 'wheel-lift' }, rim, h('span', { class: 'wheel-hub' }, face(s.def))),
      // Имя видно у того, что можно поставить сейчас. Остальные называют себя при наведении.
      st === 'owned' ? null : h('span', { class: `plate wheel-price ${st} ${outward(s)}` }, st === 'ready' && h('b', null, s.def.name), h('span', null, String(s.def.cost), icon('ruby'))))
    if (st === 'owned') spin(rim, s)
    else rim.style.rotate = `${s.turn}deg`
    el.addEventListener('pointerenter', () => { if (just !== s.def.id) just = '' })
    // Только что купленное колесо рассказывает о себе табличкой, вторая подсказка закрыла бы механизм.
    // Она встаёт с внешней стороны и не закрывает родителя.
    const up = s.def.parent ? spots.get(s.def.parent)! : null
    tip(el, () => (chosen || just === s.def.id ? null : { title: s.def.name, text: s.def.text, side: up && up.y < s.y ? 'below' : 'above' }))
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
    if (!game.buyWheel(s.def.id)) return
    choose('')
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
  function draw() {
    // Дальние пустые оси не рисуем: на стене купленное, доступное и по одной оси за ними, поэтому колёса крупные.
    const list = [...spots.values()].filter((s) => seen(s.def.id) && (state(s.def.id) !== 'far' || state(s.def.parent!) !== 'far')), b = span(list), was = wall.offsetWidth / Number(wall.style.getPropertyValue('--w') || 1)
    x0 = b.x0; y0 = b.y0
    wall.style.setProperty('--w', String(b.x1 - b.x0)); wall.style.setProperty('--h', String(b.y1 - b.y0))
    rubies.textContent = num(game.view.profile.rubies)
    for (const s of list) place(s)
    const ready = list.some((s) => state(s.def.id) === 'ready')
    told.textContent = ready ? 'Рубинов хватает на новое. Выбери светящееся колесо.' : 'Рубины приходят за пройденные раунды и за победу.'
    told.classList.toggle('calls', ready)
    // Механизм вырос: он отъезжает, а не прыгает.
    const now = wall.offsetWidth / (b.x1 - b.x0)
    if (was && now && !settings.calm && Math.abs(was - now) > 1) wall.animate([{ scale: was / now }, { scale: 1 }], { duration: 600, easing: 'cubic-bezier(.3,0,.3,1)' })
  }

  draw()
  dispatchEvent(new CustomEvent('mood', { detail: 'heart' }))
  screens.show(node, { onClose: () => { clearTimeout(hide); dispatchEvent(new CustomEvent('mood', { detail: 'menu' })) } })
}
