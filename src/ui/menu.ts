// Стол часовщика: главное меню, где каждый пункт это предмет на столе.
import type { Game } from '../app/contract.ts'
import { wheels } from '../content/heart.ts'
import { canBuy, unlocked } from '../core/profile.ts'
import { openBench } from './bench.ts'
import { h, num } from './dom.ts'
import { brass, icon, keepsText, picture, towerDef } from './kit.ts'
import type { Screens } from './screens.ts'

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

export interface MenuParts { heart(): void; book(): void; settings(): void; /** Открылся верстак. */ bench(): void }

export function createMenu(game: Game, screens: Screens, open: MenuParts) {
  let el: HTMLElement | null = null
  /** Начатый забег один: новый его стирает, поэтому сначала спрашиваем. done закрывает экран, с которого начали. */
  const start = (setup: Parameters<Game['newRun']>[0], done = () => {}) => {
    const go = () => { done(); close(); game.newRun(setup) }
    if (game.saved) confirm('Начать новый забег?', `Начатый забег закончится.${keepsText(game.prize())}`, go)
    else go()
  }
  function close() { if (el) { const e = el; el = null; screens.close(e) } }

  /** Предмет на столе. at: где висит табличка, в долях картинки. */
  function thing(name: Thing, label: string, at: [number, number], act: () => void, o: { note?: Node | false; sound?: string; /** Табличка светится: здесь ждёт что-то новое. */ calls?: boolean } = {}) {
    const points = OUTLINES[name].split(' ').map((p) => p.split(',').map(Number) as [number, number])
    const cut = h('span', { class: 'thing-cut', style: { 'clip-path': `polygon(${points.map(([x, y]) => `${((x / W) * 100).toFixed(2)}% ${((y / H) * 100).toFixed(2)}%`).join(',')})` } })
    const cx = points.reduce((s, p) => s + p[0], 0) / points.length, cy = points.reduce((s, p) => s + p[1], 0) / points.length
    const b = h('button', { class: `thing at-${name} ${o.calls ? 'calls' : ''}`, 'data-sound': o.sound ?? 'open', style: { '--ox': `${(cx / W) * 100}%`, '--oy': `${(cy / H) * 100}%`, '--x': `${at[0] * 100}%`, '--y': `${at[1] * 100}%` }, onclick: act },
      cut, h('span', { class: 'plate thing-name' }, h('span', null, label), o.note))
    return b
  }

  /** Первый забег учебный. И дальше, пока выбирать нечего, следующий уровень начинается сразу, без сбора. */
  function fresh() {
    const { profile: p, next } = game.view, have = unlocked(p)
    if (p.runs > 0 && (have.hands.length > 1 || have.guilds.length > 2 || Object.values(have.topStep).some(Boolean))) { openBench(game, screens, start); open.bench() }
    else start({ tower: next, hand: 'hour', guilds: [have.guilds[0] ?? 'bakers', have.guilds[1] ?? have.guilds[0] ?? 'bakers'], step: 0 })
  }

  function menu() {
    const p = game.view.profile, saved = game.saved, first = p.runs === 0
    const heart = p.systems.includes('heart'), met = p.seen.buildings.length > 0
    const node = h('div', { class: 'menu' }, h('div', { class: 'menu-scene' },
      h('img', { class: 'menu-table', src: picture('table'), alt: '', draggable: 'false' }),
      h('h1', { class: 'logo-plate' }, 'Куранты'),
      saved
        ? thing('clock', 'Продолжить забег', [0.478, 0.735], () => { close(); game.resume() }, { note: h('small', null, `${towerDef(saved.setup.tower).name}, раунд ${saved.hour}`) })
        : thing('clock', first ? 'Начать игру' : 'Новый забег', [0.478, 0.735], fresh, { note: !first && h('small', null, towerDef(game.view.next).name) }),
      saved && thing('key', 'Новый забег', [0.605, 0.945], fresh),
      // Шкатулка и книга оживают, когда в них есть что смотреть. До этого они просто лежат на столе.
      heart && thing('box', 'Сердце башни', [0.775, 0.735], open.heart, { note: h('span', { class: 'rubies' }, icon('ruby'), num(p.rubies)), calls: wheels.some((w) => canBuy(p, w.id) === 'yes') }),
      met && thing('book', 'Справочник', [0.155, 0.915], open.book),
      thing('metronome', 'Настройки', [0.925, 0.875], open.settings)))
    return node
  }

  /** Вопрос перед действием, которое нельзя вернуть. */
  function confirm(title: string, text: string, yes: () => void) {
    const box: HTMLElement = h('div', { class: 'ask' }, h('div', { class: 'framed ask-box' }, h('h2', null, title), h('p', null, text), h('div', { class: 'ask-row' }, brass('Да', () => { screens.close(box); yes() }), brass('Нет', () => screens.close(box), '', 'close'))))
    screens.show(box)
  }

  return {
    open() { if (!el) el = screens.show(menu(), { closable: false }) },
    /** Профиль изменился: рубины и открытое показываем заново. */
    refresh() { if (el) el.replaceChildren(...menu().childNodes) },
    close, confirm, fresh,
    heart: () => el?.querySelector('.at-box .thing-name') ?? null,
    steps: () => document.querySelector('.setup .steps'),
    /** Печать гильдии, с которой ещё не играли, а без неё вся полка. */
    guilds: () => document.querySelector('.shelf .fresh') ?? document.querySelector('.shelf .guild'),
  }
}
