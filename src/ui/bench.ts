// Верстак: сбор забега. Циферблат снимают с крючка, стрелку берут из футляра, печати ставят в сургуч, рубины зажигают на корпусе.
// Часы посередине собираются на глазах, а лист заказа словами говорит, что получится.
import type { Game, RunChoice } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import * as content from '../content/index.ts'
import { unlocked } from '../core/profile.ts'
import type { GuildId, HandId, SignId, TowerId } from '../core/types.ts'
import { angleOf, fitOf, layoutOf, radiusOf, RAIL } from '../scene/layout.ts'
import { svg } from './cog.ts'
import { h, plural } from './dom.ts'
import { signText } from './info.ts'
import { brass, flowText, guildDef, handDef, icon, picture, signDef, thumb, towerDef } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, tip } from './tip.ts'

const shot = (name: string, cls = '') => h('img', { class: cls || null, src: picture(`bench/${name}`), alt: '', draggable: 'false', decoding: 'sync' })

// ── точки на картинке часов ──
/** Камера, которой art/images/clocks.ts снял часы, и рамка картинки в кадре. По ним рубины, знаки и дома ложатся точно на своё место. */
const CAM = { tilt: Math.PI / 3, dist: 30, y: -0.55, z: 0.3, half: Math.tan((16 * Math.PI) / 180) }, FRAME = { w: 1500, h: 1300, x: 203, y: 244, wide: 1094, high: 981 }
/** Точка циферблата в долях картинки. k: сколько пикселей кадра в единице сцены, дальнее мельче. */
function spot(r: number, a: number, y = 0) {
  const s = Math.sin(CAM.tilt), c = Math.cos(CAM.tilt), dy = y - CAM.y - s * CAM.dist, dz = -Math.cos(a) * r - CAM.z - c * CAM.dist, k = FRAME.h / 2 / (CAM.half * -(dy * s + dz * c))
  return { x: (FRAME.w / 2 + Math.sin(a) * r * k - FRAME.x) / FRAME.wide, y: (FRAME.h / 2 - (dy * c - dz * s) * k - FRAME.y) / FRAME.high, k }
}
const pct = (n: number) => `${(n * 100).toFixed(2)}%`
const lay = <T extends HTMLElement>(el: T, x: number, y: number) => { el.style.left = pct(x); el.style.top = pct(y); return el }
/** Окно, в котором снят дом: он стоял во втором кольце ратуши, земля под ним на 62% высоты окна. */
const HOME = { wide: 120, fit: fitOf(layoutOf('townhall'), 1), k: spot(radiusOf(layoutOf('townhall'), 1), angleOf(layoutOf('townhall'), 5)).k }
/** Нижний латунный пояс корпуса, в который вправлены рубины, и угол между ними. Обод занят цифрами и знаками. */
const BELT = { r: 7.12, y: -1.5, gap: 0.18 }

export function openBench(game: Game, screens: Screens, start: (setup: Parameters<Game['newRun']>[0], done: () => void) => void) {
  const p = game.view.profile, have = unlocked(p), signs = have.open.features.includes('signPick') && p.systems.includes('signs')
  const last = (() => { try { return JSON.parse(localStorage.getItem('kuranty.setup') ?? 'null') as RunChoice | null } catch { return null } })()
  /** Гильдия, с которой игрок ещё не играл: на её печати лента «Новое». */
  const novice = (g: GuildId) => g !== 'bakers' && !content.buildings.some((b) => b.guild === g && p.seen.buildings.includes(b.id))
  /** Гильдий больше двух: игрок выбирает их сам, и прошлый выбор не подставлен. Готовая пара спрятала бы от него, что тут есть выбор. */
  const many = have.guilds.length > 2
  const pick: { tower: TowerId; hand: HandId; guilds: GuildId[]; step: number; layout: number } = {
    tower: game.view.next, hand: last && have.hands.includes(last.hand) ? last.hand : 'hour',
    guilds: many ? [] : have.guilds.slice(0, 2), step: last?.tower === game.view.next ? last.step : 0, layout: 0,
  }
  /** Пока вторая гильдия не пришла, в забег идёт одна, названная дважды. */
  const want = Math.min(2, have.guilds.length), setup = (): RunChoice => ({ tower: pick.tower, hand: pick.hand, guilds: [pick.guilds[0] ?? 'bakers', pick.guilds[1] ?? pick.guilds[0] ?? 'bakers'], step: pick.step })
  /** Раскладки знаков бросаются один раз на башню: щелчки по верстаку их не меняют. */
  const drawn = new Map<TowerId, ReturnType<Game['signLayouts']>>()
  const layouts = () => { if (!drawn.has(pick.tower)) drawn.set(pick.tower, signs ? game.signLayouts(setup()) : null); return drawn.get(pick.tower)! }

  const rail = h('div', { class: 'rail-row' }), shelf = h('div', { class: 'shelf' }), call = h('div', { class: 'plate shelf-name' }), box = h('div', { class: 'hand-box' }), sheets = h('div', { class: 'sheets' })
  const body = shot(`clock-${pick.tower}`, 'body'), arm = shot(`arm-${pick.hand}`, 'arm'), homes = h('div', { class: 'homes' }), stones = h('div', { class: 'steps' }), clock = h('div', { class: 'clock' }, body, homes, arm, stones)
  const order = h('div', { class: 'order' }), go = brass('Начать', () => {
    const choice = setup(), l = layouts()
    try { localStorage.setItem('kuranty.setup', JSON.stringify(choice)) } catch { /* без хранилища выбор просто не запомнится */ }
    start(l ? { ...choice, seed: l.seed, signs: l.layouts[pick.layout] } : choice, () => screens.close(node))
  }, 'big', 'key')
  const bench = h('div', { class: `bench ${signs ? 'with-sheets' : ''}` }, rail, shelf, call, sheets, box, clock, order)
  const node: HTMLElement = h('div', { class: 'setup' }, bench)

  // ── предметы переходят из рук в руки ──
  /** Копия предмета летит оттуда, где он лежал, на часы или на лист, там его встречает цель. */
  function carry(copy: HTMLElement, a: DOMRect, to: Element, turn: number) {
    // Стрелка занимает половину картинки часов, остальное ложится на цель целиком.
    const b = to.getBoundingClientRect(), dx = b.x + b.width / 2 - a.x - a.width / 2, dy = b.y + b.height / 2 - a.y - a.height / 2, k = (b.width / a.width) * (turn ? 0.5 : 1)
    copy.classList.add('carried')
    Object.assign(copy.style, { margin: '0', left: `${a.x}px`, top: `${a.y}px`, width: `${a.width}px`, height: `${a.height}px` })
    node.append(copy)
    copy.animate([
      { transform: 'none' }, { transform: `translate(${dx * 0.55}px,${dy * 0.55 - innerHeight * 0.05}px) scale(${1 + (k - 1) * 0.5}) rotate(${turn * 0.6}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(${turn}deg)`, opacity: 0 },
    ], { duration: 420, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => copy.remove()
    to.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 460 })
  }
  /** Предмет, который только что щёлкнули: новая подсказка закрыла бы то, что изменилось. */
  let quiet = ''
  const about = (el: HTMLElement, make: () => ReturnType<Parameters<typeof tip>[1]>) => {
    const id = el.dataset.id!
    el.addEventListener('pointerenter', () => { if (quiet !== id) quiet = '' })
    el.addEventListener('pointerleave', () => { quiet = '' })
    tip(el, () => (quiet === id ? null : make()))
  }
  /** Сменить выбор и переложить верстак. thing улетает к target. Фокус клавиатуры остаётся на том же предмете. */
  function choose(id: string, change: () => void, thing?: Element, target?: () => Element | null, turn = 0) {
    const copy = thing?.cloneNode(true) as HTMLElement | undefined, from = thing?.getBoundingClientRect(), key = (document.activeElement as HTMLElement | null)?.dataset.id
    quiet = id
    change()
    draw()
    if (key) bench.querySelector<HTMLElement>(`[data-id="${key}"]`)?.focus({ preventScroll: true })
    const to = target?.()
    if (copy && from && to && !settings.calm) carry(copy, from, to, turn)
  }

  function draw() {
    const top = have.topStep[pick.tower] ?? 0, t = towerDef(pick.tower), l = layoutOf(pick.tower), full = pick.guilds.length === want, set = layouts()
    pick.step = Math.min(pick.step, top)

    // На верстаке лежит только то, что уже открыто: о закрытом рано говорить.
    rail.replaceChildren(...content.towers.filter((x) => have.towers.includes(x.id)).map((x) => {
      const on = pick.tower === x.id, dial = h('span', { class: 'dial' }, shot(`dial-${x.id}`), thumb(`tower-${x.id}`), p.wins[x.id] !== undefined && h('span', { class: 'stamp' }, 'Пройдено'))
      const b = h('button', { class: `pick tower ${on ? 'on' : ''}`, 'data-id': x.id, 'data-sound': on ? null : 'place', onclick: () => { if (!on) choose(x.id, () => { pick.tower = x.id; pick.layout = 0 }, dial, () => clock) } }, shot('hook', 'hook'), dial,
        h('span', { class: 'plate' }, h('b', null, x.name), h('small', null, `${x.payments.length} ${plural(x.payments.length, 'раунд', 'раунда', 'раундов')}`)))
      about(b, () => (on ? null : { title: x.name, text: x.text, foot: `${flowText(x.flow)}. ${x.sectors} ${plural(x.sectors, 'сектор', 'сектора', 'секторов')}, ${x.rings} кольца.` }))
      return b
    }))

    // Полка и футляр появляются, когда в них есть из чего выбирать.
    shelf.classList.toggle('chosen', full)
    call.classList.toggle('none', !many || full)
    call.textContent = pick.guilds.length ? 'Выбери ещё одну гильдию' : 'Выбери две гильдии'
    shelf.replaceChildren(...content.guilds.filter((x) => many && have.guilds.includes(x.id)).map((x) => {
      const on = pick.guilds.includes(x.id), seal = icon(`guild-${x.id}`)
      const b = h('button', { class: `pick guild ${on ? 'on' : ''} ${novice(x.id) ? 'fresh' : ''}`, 'data-id': x.id, 'data-sound': 'drop', onclick: () => {
        // Третья печать вытесняет ту, что выбрана раньше.
        if (on) choose(x.id, () => { pick.guilds = pick.guilds.filter((g) => g !== x.id) })
        else choose(x.id, () => { pick.guilds = [...pick.guilds, x.id].slice(-2) }, seal, () => order.querySelector(`[data-seal="${x.id}"]`))
      } }, seal, h('span', { class: 'plate' }, h('b', null, x.name)), novice(x.id) && h('span', { class: 'tape' }, 'Новое'))
      about(b, () => (on ? null : { title: x.name, text: x.text, side: 'above' }))
      return b
    }))

    box.classList.toggle('none', have.hands.length < 2)
    box.replaceChildren(...content.hands.filter((x) => have.hands.includes(x.id)).map((x) => {
      const on = pick.hand === x.id, slot = shot(`arrow-${x.id}`)
      const b = h('button', { class: `pick hand ${on ? 'on' : ''}`, 'data-id': x.id, 'data-sound': on ? null : 'gear', onclick: () => { if (!on) choose(x.id, () => { pick.hand = x.id }, slot, () => arm, -150) } }, slot, h('b', null, x.name))
      about(b, () => (on ? null : { title: `${x.name} стрелка`, text: x.text }))
      return b
    }))

    // ── часы ──
    for (const [img, name] of [[body, `clock-${pick.tower}`], [arm, `arm-${pick.hand}`]] as const) if (!img.src.endsWith(`/${name}.webp`)) img.src = picture(`bench/${name}`)
    // Первые дома гильдий и рынок уже стоят в городе, знаки выбранного чертежа лежат на ободе.
    homes.replaceChildren(
      ...(set?.layouts[pick.layout] ?? []).flatMap((id, i) => { if (!id) return []; const s = spot(RAIL, angleOf(l, i), 0.1), m = lay(icon(`sign-${id}`, 'medal'), s.x, s.y); tip(m, () => ({ title: signDef(id).name, text: signText(id) })); return [m] }),
      ...[...pick.guilds.map((g, i) => [guildDef(g).starter, t.start[i]!] as const), ['market', t.start[2]] as const].map(([id, c]) => ({ id, c, s: spot(radiusOf(l, c.ring), angleOf(l, c.sector)) })).sort((a, b) => a.s.y - b.s.y).map(({ id, c, s }) => {
        const el = lay(shot(`home-${id}`, 'home'), s.x, s.y)
        el.style.width = pct((HOME.wide / FRAME.wide) * (fitOf(l, c.ring) / HOME.fit) * (s.k / HOME.k))
        return el
      }))
    stones.classList.toggle('none', !top)
    if (top) gems(top)

    // ── лист заказа ──
    const line = (name: string, text: string) => { const el = h('p', null, h('b', null, name), ' ', rich(text)); tip(el, () => ({ terms: text })); return el }
    order.replaceChildren(h('h2', null, 'Собери часы'), line(`${t.name}.`, t.text),
      // Пока стрелка одна, рассказывать о ней незачем.
      ...(have.hands.length > 1 ? [line(`${handDef(pick.hand).name} стрелка.`, handDef(pick.hand).text)] : []),
      ...pick.guilds.map((id) => h('div', { class: 'sealed' }, h('span', { class: 'wax', 'data-seal': id }, icon(`guild-${id}`)), line(`${guildDef(id).name}.`, guildDef(id).text))),
      // Гильдий ровно две: полки с печатями нет, и игрок искал бы, где их поменять.
      ...(many ? [] : [h('p', { class: 'order-note' }, 'Других гильдий у тебя пока нет.')]),
      ...(full ? [] : [h('div', { class: 'sealed' }, h('span', { class: 'wax blank' }), h('p', null, pick.guilds.length ? 'Выбери ещё одну гильдию.' : 'Выбери две гильдии.'))]),
      ...(pick.step ? [line(`Ступень ${pick.step}.`, `${content.steps[pick.step - 1]!.text}${pick.step > 1 ? ' Прошлые правила тоже действуют.' : ''}`)] : top ? [h('p', null, 'Зажги рубин на часах: забег станет сложнее, а победа принесёт больше рубинов.')] : []),
      h('div', { class: 'order-foot' }, h('button', { class: 'link', 'data-sound': 'close', onclick: () => screens.close(node) }, 'Главное меню'), go))
    go.setAttribute('aria-disabled', String(!full)); go.disabled = !full

// Чертёж говорит, какие знаки лягут на часы и куда.
    sheets.replaceChildren(...(set ? [h('span', { class: 'plate sheet-name' }, 'Знаки часов')] : []), ...(set?.layouts ?? []).map((plan, i) => {
      const on = pick.layout === i, names = plan.flatMap((id) => (id ? [signDef(id).name.toLowerCase().replace(' знак', '')] : []))
      const b = h('button', { class: `pick layout ${on ? 'on' : ''}`, 'data-id': `sheet${i}`, 'data-sound': 'page', 'aria-label': `Чертёж ${i + 1}`, onclick: () => choose(`sheet${i}`, () => { pick.layout = i }) }, shot('tack', 'tack'), signPlan(plan, t.rings))
      about(b, () => ({ title: on ? 'Этот чертёж выбран' : 'Другой чертёж', text: `На часы лягут знаки: ${names.join(', ')}. Каждый меняет свой сектор.`, side: 'below' }))
      return b
    }))
  }

  /** Рубины на корпусе: горят все до выбранного. Ступеней, до которых игрок не дошёл, на часах нет. */
  function gems(top: number) {
    const n = top, at = Array.from({ length: n }, (_, i) => spot(BELT.r, Math.PI + ((n - 1) / 2 - i) * BELT.gap, BELT.y))
    // Ряд камней занимает свою рамку: на неё показывает записка обучения.
    const x0 = Math.min(...at.map((s) => s.x)) - 0.04, x1 = Math.max(...at.map((s) => s.x)) + 0.04, y0 = Math.min(...at.map((s) => s.y)) - 0.045, y1 = Math.max(...at.map((s) => s.y)) + 0.045
    Object.assign(stones.style, { left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) })
    stones.replaceChildren(...at.map((s, i) => {
      const step = i + 1, lit = step <= pick.step
      const b = lay(h('button', { class: `pick step ${lit ? 'on' : ''}`, 'data-id': `step${step}`, 'aria-label': `Ступень ${step}`, 'data-sound': 'ringClick', style: { '--i': i }, onclick: () => { choose(`step${step}`, () => { pick.step = pick.step === step ? step - 1 : step }) } }, shot(lit ? 'ruby' : 'garnet')), (s.x - x0) / (x1 - x0), (s.y - y0) / (y1 - y0))
      about(b, () => ({ title: `Ступень ${step}`, text: [...content.steps.slice(0, step).map((r) => r.text), `За победу ещё ${step * content.rubiesPerStep} ${plural(step * content.rubiesPerStep, 'рубин', 'рубина', 'рубинов')}.`].join('\n'), foot: pick.step === step ? 'Щёлкни ещё раз, чтобы погасить.' : undefined, side: 'above' }))
      return b
    }))
  }

  draw()
  screens.show(node)
}

/** Чертёж раскладки: линии циферблата белым по синему, знаки стоят на своих секторах. */
function signPlan(signs: readonly (SignId | null)[], rings: number) {
  const n = signs.length, at = (r: number, i: number) => { const a = (i / n) * Math.PI * 2; return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}` }
  const el = h('span', { class: 'sign-plan' })
  el.append(svg('svg', { viewBox: '-50 -50 100 100', fill: 'none', stroke: '#dfe8ff', 'stroke-width': 0.8 },
    ...[48, 38, ...Array.from({ length: rings }, (_, i) => 13 + (25 / rings) * i)].map((r) => svg('circle', { r })), svg('path', { d: Array.from({ length: n }, (_, i) => `M${at(13, i)}L${at(38, i)}`).join('') })))
  signs.forEach((id, i) => {
    if (!id) return
    const a = ((i + 0.5) / n) * Math.PI * 2, mark = lay(icon(`sign-${id}`), 0.5 + Math.sin(a) * 0.43, 0.5 - Math.cos(a) * 0.43)
    tip(mark, () => ({ title: signDef(id).name, text: signText(id) }))
    el.append(mark)
  })
  return el
}
