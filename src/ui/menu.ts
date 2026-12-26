// Стол часовщика: главное меню, где каждый пункт это предмет на столе, и сбор забега.
import type { Game, RunChoice } from '../app/contract.ts'
import { steps } from '../content/towers.ts'
import { unlocked } from '../core/profile.ts'
import type { GuildId, HandId, SignId, TowerId } from '../core/types.ts'
import * as content from '../content/index.ts'
import { svg } from './cog.ts'
import { h, num, plural } from './dom.ts'
import { signText } from './info.ts'
import { brass, icon, picture, signDef, thumb, towerDef } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, tip } from './tip.ts'

/** Контуры предметов на картинке стола, в её точках (1672×941). По ним предмет подсвечивается и ловит мышь. */
const W = 1672, H = 941
const OUTLINES = {
  clock: '800,136 792,126 793,112 806,102 824,106 828,82 845,69 872,65 900,69 917,82 922,104 938,110 949,126 948,146 940,156 940,159 967,174 993,193 1017,214 1038,237 1056,263 1071,291 1082,321 1090,351 1096,394 1098,434 1093,474 1083,513 1068,550 1047,584 1002,618 1018,634 1016,652 1003,662 1004,676 1019,688 1012,698 996,696 975,680 948,678 939,677 901,694 861,705 820,710 778,710 737,705 697,694 659,677 655,680 625,684 603,706 578,706 576,692 592,678 592,662 578,650 578,636 592,628 570,608 545,576 530,550 517,527 505,497 499,466 498,435 501,403 507,372 517,343 530,315 545,289 563,265 583,243 604,222 627,203 651,187 676,171 703,160 731,150 759,143',
  key: '768,820 880,778 940,765 943,742 965,735 1000,750 1018,735 1020,705 1060,688 1130,688 1165,710 1172,750 1207,785 1210,820 1180,857 1120,863 1060,847 1035,817 985,817 905,847 800,879 770,852',
  box: '1238,293 1480,307 1497,315 1492,400 1478,480 1465,490 1462,580 1412,668 1395,668 1113,640 1110,535 1135,528 1178,470 1180,440 1205,320',
  book: '6,560 30,533 65,523 320,498 345,501 370,533 514,680 514,700 499,708 499,740 519,757 517,778 180,849 153,832 83,722 8,592',
  metronome: '1535,415 1558,405 1560,388 1575,383 1589,392 1590,405 1608,412 1670,735 1670,747 1637,768 1634,792 1603,792 1600,768 1478,756 1475,774 1448,774 1445,752 1434,740 1438,725 1470,640',
} as const
type Thing = keyof typeof OUTLINES

export interface MenuParts { heart(): void; book(): void; settings(): void }

export function createMenu(game: Game, screens: Screens, open: MenuParts) {
  let el: HTMLElement | null = null
  /** Начатый забег один: новый его стирает, поэтому сначала спрашиваем. done закрывает экран, с которого начали. */
  const start = (setup: Parameters<Game['newRun']>[0], done = () => {}) => {
    const go = () => { done(); close(); game.newRun(setup) }
    if (game.saved) confirm('Начать заново?', 'Начатый забег пропадёт.', go)
    else go()
  }
  function close() { if (el) { const e = el; el = null; screens.close(e) } }

  /** Предмет на столе. at: где висит табличка, в долях картинки. */
  function thing(name: Thing, label: string, at: [number, number], act: () => void, o: { note?: Node | false; about?: string; sound?: string; locked?: string } = {}) {
    const points = OUTLINES[name].split(' ').map((p) => p.split(',').map(Number) as [number, number])
    const cut = h('span', { class: 'thing-cut', style: { 'clip-path': `polygon(${points.map(([x, y]) => `${((x / W) * 100).toFixed(2)}% ${((y / H) * 100).toFixed(2)}%`).join(',')})` } })
    const cx = points.reduce((s, p) => s + p[0], 0) / points.length, cy = points.reduce((s, p) => s + p[1], 0) / points.length
    const b = h('button', { class: `thing at-${name}`, 'aria-disabled': String(!!o.locked), 'data-sound': o.sound ?? 'open', style: { '--ox': `${(cx / W) * 100}%`, '--oy': `${(cy / H) * 100}%`, '--x': `${at[0] * 100}%`, '--y': `${at[1] * 100}%` }, onclick: () => { if (!o.locked) act() } },
      cut, h('span', { class: 'plate thing-name' }, o.locked && icon('lock'), h('span', null, label), o.note))
    if (o.locked || o.about) tip(b.querySelector<HTMLElement>('.thing-name')!, () => ({ title: label, text: o.locked ?? o.about! }))
    return b
  }

  /** Первый забег учебный. И дальше, пока выбирать не из чего, игра начинается сразу. */
  function fresh() {
    const p = game.view.profile, have = unlocked(p)
    if (p.runs > 0 && (have.towers.length > 1 || have.hands.length > 1 || have.guilds.length > 2 || p.systems.includes('steps'))) setup()
    else start({ tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'], step: 0 })
  }

  function menu() {
    const p = game.view.profile, saved = game.saved, first = p.runs === 0
    const heart = p.systems.includes('heart'), met = p.seen.buildings.length > 0
    const node = h('div', { class: 'menu' }, h('div', { class: 'menu-scene' },
      h('img', { class: 'menu-table', src: picture('table'), alt: '', draggable: 'false' }),
      h('h1', { class: 'logo-plate' }, 'Куранты'),
      saved
        ? thing('clock', 'Продолжить забег', [0.478, 0.735], () => { close(); game.resume() }, { note: h('small', null, `${towerDef(saved.setup.tower).name}, час ${saved.hour}`) })
        : thing('clock', first ? 'Начать игру' : 'Новый забег', [0.478, 0.735], fresh),
      saved && thing('key', 'Новый забег', [0.605, 0.945], fresh),
      // До первого забега в шкатулке и в книге ещё нечего смотреть.
      met && thing('box', 'Сердце башни', [0.775, 0.735], open.heart, { note: heart && h('span', { class: 'rubies' }, icon('ruby'), num(p.rubies)), locked: heart ? undefined : 'Оплати в забеге два часа, и сердце башни заведётся.' }),
      met && thing('book', 'Справочник', [0.155, 0.915], open.book),
      thing('metronome', 'Настройки', [0.925, 0.875], open.settings)))
    return node
  }

  /** Вопрос перед действием, которое нельзя вернуть. */
  function confirm(title: string, text: string, yes: () => void) {
    const box: HTMLElement = h('div', { class: 'ask' }, h('div', { class: 'framed ask-box' }, h('h2', null, title), h('p', null, text), h('div', { class: 'ask-row' }, brass('Да', () => { screens.close(box); yes() }), brass('Нет', () => screens.close(box), '', 'close'))))
    screens.show(box)
  }

  // ── сбор забега ──
  /** Открытое лежит целиком, закрытое не занимает экран: одна плитка говорит, сколько его и где оно открывается. */
  function choices<T extends { id: string }>(all: readonly T[], have: readonly string[], tile: (x: T) => HTMLElement): HTMLElement[] {
    const open = all.filter((x) => have.includes(x.id)), rest = all.length - open.length
    const more = h('span', { class: 'pick more' }, icon('lock'), h('b', null, `Ещё ${rest}`))
    tip(more, () => ({ title: `Ещё ${rest}`, text: 'Их открывают колёса в сердце башни.' }))
    return [...open.map(tile), ...(rest ? [more] : [])]
  }
  function setup() {
    const p = game.view.profile, have = unlocked(p)
    const last = (() => { try { return JSON.parse(localStorage.getItem('kuranty.setup') ?? 'null') as RunChoice | null } catch { return null } })()
    const pick: { tower: TowerId; hand: HandId; guilds: GuildId[]; step: number } = {
      tower: last && have.towers.includes(last.tower) ? last.tower : have.towers.at(-1)!, hand: last && have.hands.includes(last.hand) ? last.hand : 'hour',
      guilds: last && last.guilds.every((g) => have.guilds.includes(g)) && last.guilds[0] !== last.guilds[1] ? [...last.guilds] : have.guilds.slice(0, 2), step: last?.step ?? 0,
    }
    let layout = 0, layouts: ReturnType<Game['signLayouts']> = null
    const body = h('div', { class: 'setup-body' }), go = brass('Завести часы', () => {
      const choice: RunChoice = { tower: pick.tower, hand: pick.hand, guilds: [pick.guilds[0]!, pick.guilds[1]!], step: pick.step }
      try { localStorage.setItem('kuranty.setup', JSON.stringify(choice)) } catch { /* без хранилища выбор просто не запомнится */ }
      start(layouts ? { ...choice, seed: layouts.seed, signs: layouts.layouts[layout] } : choice, () => screens.close(node))
    }, 'big', 'key')
    const node: HTMLElement = h('div', { class: 'setup' }, h('h2', { class: 'logo-plate' }, 'Собери часы'), body, h('div', { class: 'setup-foot' }, h('button', { class: 'link', 'data-sound': 'close', onclick: () => screens.close(node) }, 'Вернуться к столу'), go))

    function draw() {
      const top = have.topStep[pick.tower] ?? 0, t = towerDef(pick.tower)
      pick.step = Math.min(pick.step, top)
      layouts = pick.guilds.length === 2 ? game.signLayouts({ tower: pick.tower, hand: pick.hand, guilds: [pick.guilds[0]!, pick.guilds[1]!], step: pick.step }) : null
      const full = pick.guilds.length === 2
      go.setAttribute('aria-disabled', String(!full)); go.disabled = !full
      const towers = choices(content.towers, have.towers, (x) => {
        const won = p.wins[x.id]
        const b = h('button', { class: `pick tower ${pick.tower === x.id ? 'on' : ''}`, 'data-sound': 'page', onclick: () => { pick.tower = x.id; draw() } }, h('span', { class: 'tower-dial' }, dialPlan(x.sectors, x.rings), thumb(`tower-${x.id}`)), h('b', null, x.name), h('small', null, won !== undefined ? 'Покорена' : `${x.payments.length} ${plural(x.payments.length, 'плата', 'платы', 'плат')}`))
        tip(b, () => ({ title: x.name, text: x.text, foot: `${x.sectors} ${plural(x.sectors, 'сектор', 'сектора', 'секторов')}, ${x.rings} кольца` }))
        return b
      })
      const hands = choices(content.hands, have.hands, (x) => {
        const b = h('button', { class: `pick hand ${pick.hand === x.id ? 'on' : ''}`, 'data-sound': 'page', onclick: () => { pick.hand = x.id; draw() } }, thumb(`hand-${x.id}`), h('b', null, x.name))
        tip(b, () => ({ title: `${x.name} стрелка`, text: x.text }))
        return b
      })
      const guilds = choices(content.guilds, have.guilds, (x) => {
        const on = pick.guilds.includes(x.id)
        const b = h('button', { class: `pick guild ${on ? 'on' : ''}`, 'data-sound': 'page', onclick: () => {
          // Третья печать вытесняет ту, что выбрана раньше.
          pick.guilds = on ? pick.guilds.filter((g) => g !== x.id) : [...pick.guilds, x.id].slice(-2)
          draw()
        } }, icon(`guild-${x.id}`), h('b', null, x.name))
        tip(b, () => ({ title: x.name, text: x.text }))
        return b
      })
      // Ступени видны до ближайшей закрытой: она говорит, что нужно сделать.
      const ladder = Array.from({ length: Math.min(top + 1, steps.length) + 1 }, (_, n) => {
        const ok = n <= top, b = h('button', { class: `pick step ${pick.step === n ? 'on' : ''}`, 'aria-disabled': String(!ok), 'data-sound': 'page', onclick: () => { if (ok) { pick.step = n; draw() } } }, n ? icon(`step-${n}`) : icon('medallion'), !ok && icon('lock', 'locked'))
        tip(b, () => ({ title: n ? `Ступень ${n}` : 'Без ступени', text: n ? steps.slice(0, n).map((s) => s.text).join('\n') : 'Обычная плата, никаких помех.', foot: ok ? undefined : n === 1 ? 'Откроется после победы на этой башне.' : `Откроется после победы на ступени ${n - 1}.` }))
        return b
      })
      const dense = guilds.length > 4, about = (text: Parameters<typeof h>[2]) => h('p', { class: 'about' }, text)
      const part = (name: string, title: string, ...body: Node[]) => h('section', { class: `velvet ${name}` }, h('h3', null, title), body)
      // Раздел появляется, когда в нём есть из чего выбирать.
      const list = [
        part('towers', 'Башня', row(towers.length, towers), about(t.text)),
        have.hands.length > 1 && part('hands', 'Стрелка', row(hands.length, hands), h('p', { class: 'about' }, rich(content.hands.find((x) => x.id === pick.hand)!.text))),
        have.guilds.length > 2 && part(`guilds ${dense ? 'dense' : ''}`, 'Две гильдии', row(dense ? Math.ceil(guilds.length / 2) : guilds.length, guilds), about(full ? 'В часах будут здания двух гильдий и общие.' : 'Выбери две печати.')),
        p.systems.includes('steps') && part('steps', 'Ступень', row(layouts ? Math.min(4, ladder.length) : ladder.length, ladder), about(pick.step ? `${steps[pick.step - 1]!.text}${pick.step > 1 ? ' Прошлые правила тоже действуют.' : ''}` : top ? 'Выбери ступень, если хочешь сложнее.' : 'Выиграй забег на этой башне, и откроется первая ступень.')),
        layouts && part('layouts', 'Знаки', row(2, layouts.layouts.map((signs, i) => h('button', { class: `pick layout ${layout === i ? 'on' : ''}`, 'data-sound': 'page', onclick: () => { layout = i; draw() } }, signPlan(signs))))),
      ].filter((x) => !!x)
      body.dataset.n = String(list.length)
      body.classList.toggle('three', list.length > 4)
      body.replaceChildren(...list)
    }
    draw()
    screens.show(node)
  }

  return {
    open() { if (!el) el = screens.show(menu(), { closable: false }) },
    /** Профиль изменился: рубины и открытое показываем заново. */
    refresh() { if (el) el.replaceChildren(...menu().childNodes) },
    close, confirm, fresh,
    heart: () => el?.querySelector('.at-box .thing-name') ?? null,
    steps: () => document.querySelector('.setup .steps'),
  }
}

/** Предметы в ряд: места столько, сколько есть, поэтому новые башни и стрелки просто встают плотнее. */
const row = (columns: number, kids: HTMLElement[]) => h('div', { class: 'row', style: { '--c': columns } }, kids)

/** Циферблат башни сверху: сразу видно, сколько у неё секторов и колец. */
function dialPlan(sectors: number, rings: number) {
  const p = (r: number, i: number, n = sectors) => { const a = (i / n) * Math.PI * 2; return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}` }
  return svg('svg', { viewBox: '-50 -50 100 100' }, svg('circle', { r: 48, fill: '#f4ead2', stroke: '#c6973f', 'stroke-width': 3.5 }), svg('circle', { r: 39, fill: '#6e8b4a', stroke: '#7a5520', 'stroke-width': 1.2 }),
    ...Array.from({ length: rings - 1 }, (_, i) => svg('circle', { r: 16 + (23 / rings) * (i + 1), fill: 'none', stroke: '#e3d3ae', 'stroke-width': 1.3 })),
    svg('path', { d: Array.from({ length: sectors }, (_, i) => `M${p(16, i)}L${p(39, i)}`).join(''), stroke: '#e3d3ae', 'stroke-width': 1.3 }), svg('circle', { r: 16, fill: '#b9ae98', stroke: '#e3d3ae', 'stroke-width': 1.3 }))
}
/** Раскладка знаков: значки стоят на своих секторах. */
function signPlan(signs: readonly (SignId | null)[]) {
  const el = h('span', { class: 'sign-plan' })
  el.append(dialPlan(signs.length, 2))
  signs.forEach((id, i) => {
    if (!id) return
    const a = ((i + 0.5) / signs.length) * Math.PI * 2, mark = icon(`sign-${id}`)
    Object.assign(mark.style, { left: `${50 + Math.sin(a) * 38}%`, top: `${50 - Math.cos(a) * 38}%` })
    tip(mark, () => ({ title: signDef(id).name, text: signText(id) }))
    el.append(mark)
  })
  return el
}
