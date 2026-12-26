// Пауза, настройки и итог забега.
import type { Game } from '../app/contract.ts'
import { set, settings, type Settings } from '../app/settings.ts'
import { advice } from '../content/advice.ts'
import type { RunState, System } from '../core/types.ts'
import { h, num, plural } from './dom.ts'
import { brass, buildingDef, chimeText, hourDef, icon, thumb, towerDef } from './kit.ts'
import type { Screens } from './screens.ts'

/** Ползунок на латунной рейке. */
function slider(name: 'music' | 'sfx', label: string, pic: string) {
  const input = h('input', { type: 'range', min: 0, max: 100, step: 5, 'aria-label': label, oninput: () => { input.style.setProperty('--v', input.value); set({ [name]: Number(input.value) / 100 }) } })
  input.value = String(Math.round(settings[name] * 100))
  input.style.setProperty('--v', input.value)
  return h('label', { class: 'rail' }, icon(pic), h('span', null, label), input)
}
/** Латунный тумблер. */
function toggle(name: 'calm' | 'hints', label: string, note: string) {
  const b = h('button', { class: 'switch', role: 'switch', 'aria-checked': String(settings[name]), 'data-sound': 'page', onclick: () => { set({ [name]: !settings[name] } as Partial<Settings>); b.setAttribute('aria-checked', String(settings[name])) } }, h('i'), h('span', null, h('b', null, label), h('small', null, note)))
  return b
}

export function openPause(game: Game, screens: Screens, o: { book(): void; confirm(title: string, text: string, yes: () => void): void }) {
  const run = game.view.run, going = run && run.phase !== 'won' && run.phase !== 'lost'
  /** Посреди показа оборот сначала доигрывается разом: иначе его события придут уже на пустой стол. */
  const quit = (then: () => void) => { screens.close(node); if (game.view.playing) game.launch(); window.setTimeout(then) }
  const speed = h('div', { class: 'speeds' }, ([1, 2, 4] as const).map((n) => h('button', { class: `speed ${settings.speed === n ? 'on' : ''}`, 'data-sound': 'page', onclick: (e: Event) => { set({ speed: n }); for (const b of speed.children) b.classList.toggle('on', b === e.currentTarget) } }, `×${n}`)))
  const node: HTMLElement = h('div', { class: 'pause' }, h('h2', { class: 'logo-plate' }, run ? 'Пауза' : 'Настройки'), h('div', { class: 'velvet pause-box' },
    slider('music', 'Музыка', 'chime'), slider('sfx', 'Звуки', 'kind-bell'),
    h('div', { class: 'rail' }, icon('tool-speed'), h('span', null, 'Скорость показа'), speed),
    toggle('calm', 'Меньше движения', 'Предметы появляются на месте и не летают.'), toggle('hints', 'Подсказки новичку', 'Часовщик объясняет новое, когда оно появляется.'),
    h('div', { class: 'pause-row' },
      run && brass('Справочник', o.book, '', 'open'),
      // Решённый забег отсюда не бросить: рубины за него приходят в конце показа.
      going && brass('Выйти в меню', () => quit(game.leave), '', 'close'),
      going && brass('Сдаться', () => o.confirm('Сдать часы?', 'Забег закончится. Рубины за оплаченные часы останутся у тебя.', () => quit(game.surrender)))),
    run && h('small', { class: 'seed' }, `Зерно забега: ${run.setup.seed}`)),
  brass(run ? 'Продолжить' : 'Готово', () => screens.close(node), 'big', 'close'))
  screens.show(node)
}

/** Что появилось в игре после этого забега: картинка, имя и одна фраза. */
const NEW: Record<System, [string, string, string]> = {
  heart: ['ruby', 'Сердце башни', 'Рубины открывают в игре новое.'], silver: ['watch', 'Серебро и золото', 'Такие часы ставят здание в свой сектор.'], gears: ['reward-gear', 'Шестерни', 'Они работают до конца забега.'],
  forks: ['lantern', 'Развилки', 'После платы ты выбираешь следующий час.'], signs: ['sign-golden', 'Знаки секторов', 'Каждый меняет свой сектор.'], special: ['hour-cuckoo', 'Особые часы', 'Они мешают, зато награда лучше.'], steps: ['step-1', 'Ступени', 'Башню можно пройти сложнее.'],
}

/** Итог: праздник или снег, рубины, рекорды и то, что открылось. */
export function openResult(game: Game, screens: Screens, run: RunState, o: { rubies: number; fresh: readonly System[]; gaveUp: boolean }, again: () => void) {
  const { rubies, fresh } = o, won = run.phase === 'won', f = game.view.forecast, s = run.stats, best = s.bestBuilding, rule = run.plan.rules[0], lack = Math.max(0, run.plan.payment - run.coins)
  const fact = (pic: Node, label: string, value: string) => h('div', { class: 'fact' }, pic, h('span', null, label), h('b', null, value))
  // Выход из забега сам открывает стол часовщика.
  const leave = (then?: () => void) => () => { screens.close(node); game.leave(); then?.() }
  const node: HTMLElement = h('div', { class: `result ${won ? 'won' : 'lost'}` },
    h('div', { class: 'result-box' },
      h('h2', null, won ? 'Башня покорена' : 'Часы остановились'),
      h('p', { class: 'result-sub' }, won ? `${towerDef(run.setup.tower).name}: стрелка идёт точно, город празднует.` : o.gaveUp ? `Ты остановил их сам, шёл час ${run.hour} из ${run.road.length}.` : `Час ${run.hour} из ${run.road.length}${rule ? `, ${hourDef(rule).name.toLowerCase()}` : ''}: не хватило ${num(lack)} ${plural(lack, 'монеты', 'монет', 'монет')}.`),
      !won && !o.gaveUp && f && h('p', { class: 'result-tip' }, icon('lantern'), h('span', null, advice(run, f))),
      h('div', { class: 'result-row' },
        h('div', { class: 'fact rubies-won' }, icon('ruby'), h('span', null, 'Рубины'), h('b', null, `+${rubies}`)),
        fact(icon('coin'), 'Лучший оборот', num(s.bestRevolution)), fact(icon('chime'), 'Самый громкий звон', chimeText(s.bestChime)),
        best && fact(thumb(best.id), 'Лучшее здание', `${buildingDef(best.id).name}, ${num(best.coins)}`),
        fact(icon('done'), 'Оплачено часов', `${s.hoursPaid} из ${run.road.length}`)),
      fresh.length > 0 && h('div', { class: 'result-new' }, h('span', null, 'Открылось:'), fresh.map((id) => { const [pic, name, text] = NEW[id]; return h('span', { class: 'plate' }, icon(pic), h('b', null, name), h('small', null, text)) })),
      h('div', { class: 'result-foot' }, brass('К столу часовщика', leave(), 'big', 'close'), brass('Ещё забег', leave(again), 'big', 'key')),
      h('small', { class: 'seed' }, `Зерно забега: ${run.setup.seed}`)))
  screens.show(node, { closable: false })
  return node
}
