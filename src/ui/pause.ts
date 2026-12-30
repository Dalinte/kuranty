// Пауза, настройки и итог забега.
import type { Game } from '../app/contract.ts'
import { paceName, set, settings, type Settings } from '../app/settings.ts'
import { advice } from '../content/advice.ts'
import { openings } from '../content/guide.ts'
import { wheels } from '../content/heart.ts'
import { canBuy, unlocked } from '../core/profile.ts'
import type { RunState, System } from '../core/types.ts'
import { h, num, plural } from './dom.ts'
import { again, brass, buildingDef, chimeText, hourDef, icon, keepsText, pace, thumb, towerDef } from './kit.ts'
import type { Screens } from './screens.ts'

/** Ползунок на латунной рейке. */
function slider(name: 'music' | 'sfx', label: string, pic: string) {
  const input = h('input', { type: 'range', min: 0, max: 100, step: 5, 'aria-label': label, oninput: () => { input.style.setProperty('--v', input.value); set({ [name]: Number(input.value) / 100 }) } })
  input.value = String(Math.round(settings[name] * 100))
  input.style.setProperty('--v', input.value)
  return h('label', { class: 'rail' }, icon(pic), h('span', null, label), input)
}
/** Латунный тумблер. */
function toggle(name: 'hints' | 'labels', label: string, note: string) {
  const b = h('button', { class: 'switch', role: 'switch', 'aria-checked': String(settings[name]), 'data-sound': 'page', onclick: () => { set({ [name]: !settings[name] } as Partial<Settings>); b.setAttribute('aria-checked', String(settings[name])) } }, h('i'), h('span', null, h('b', null, label), h('small', null, note)))
  return b
}

/** Клавиши живут только здесь: на кнопках их подписи мешали. Какого прибора в игре ещё нет, о том список молчит. */
function openKeys({ view: { profile, run } }: Game, screens: Screens) {
  const has = (s: System) => profile.systems.includes(s) || !!run?.setup.open.systems.includes(s), pocket = unlocked(profile).open.features.includes('pocket')
  const list: (false | [readonly string[], string])[] = [
    [['Пробел'], 'Завести ключ, а на показе пропустить его'], [['1', '2', '3'], 'Взять здание с подноса'], pocket && [['0'], 'Взять здание из кармана'],
    has('spin') && [['Q', 'E'], 'Повернуть город под аркой'],
    has('coils') && [['R'], 'Обновить здания'], has('coils') && [['X'], 'Снести здание'], has('coils') && [['V'], 'Позвать мастера'], [['Z'], 'Отменить действие'],
    [['F'], 'Сменить скорость показа'], [['Tab'], 'Показать порядок зданий и путь товара'], [['H'], 'Открыть справочник'], [['Esc'], 'Положить здание обратно или открыть паузу'],
  ]
  const node: HTMLElement = h('div', { class: 'ask' }, h('div', { class: 'framed ask-box keys' }, h('h2', null, 'Клавиши'),
    h('dl', null, list.map((x) => x && [h('dt', null, x[0].map((k) => h('kbd', null, k))), h('dd', null, x[1])])), brass('Понятно', () => screens.close(node), '', 'close')))
  screens.show(node)
}

export function openPause(game: Game, screens: Screens, o: { book(): void; fresh(): void; confirm(title: string, text: string, yes: () => void): void }) {
  const run = game.view.run, going = run && run.phase !== 'won' && run.phase !== 'lost', { profile } = game.view
  /** Посреди показа ход сначала доигрывается разом: иначе его события придут уже на пустой стол. */
  const quit = (then: () => void) => { screens.close(node); if (game.view.playing) game.launch(); window.setTimeout(then) }
  const speed = h('div', { class: 'speeds' }, ([1, 2] as const).map((n) => h('button', { class: `speed ${settings.speed === n ? 'on' : ''}`, 'data-sound': 'page', onclick: (e: Event) => { set({ speed: n }); for (const b of speed.children) b.classList.toggle('on', b === e.currentTarget) } }, pace(n), paceName[n])))
  // Сначала то, за чем паузу открывают посреди игры: вернуться или начать заново. Настройки и остальное ниже.
  const node: HTMLElement = h('div', { class: 'pause' }, h('h2', { class: 'logo-plate' }, run ? 'Пауза' : 'Настройки'), h('div', { class: 'velvet pause-box' },
    going && h('div', { class: 'pause-go' }, brass('Продолжить', () => screens.close(node), 'big', 'close'),
      game.view.canRetry && again('Начать с первого хода', () => quit(game.retry)),
      again('Начать с первого раунда', () => o.confirm('Начать с первого раунда?', run.setup.script ? 'Урок начнётся сначала.' : `Башня и гильдии останутся те же, а здания придут другие.${keepsText(game.prize())}`, () => quit(game.anew)))),
    slider('music', 'Музыка', 'chime'), slider('sfx', 'Звуки', 'kind-bell'),
    h('div', { class: 'rail' }, icon('tool-speed'), h('span', null, 'Скорость показа'), speed),
    toggle('labels', 'Числа над зданиями', 'Над каждым зданием видно, что оно даст в этот ход.'), toggle('hints', 'Подсказки новичку', 'Часовщик объясняет новое, когда оно появляется.'),
    h('div', { class: 'pause-row' },
      // Урок не проигрывают, из него просто выходят. Справочник в нём ещё пуст.
      run && !run.setup.script && brass('Справочник', o.book, '', 'open'),
      brass('Клавиши', () => openKeys(game, screens), '', 'open'),
      // Решённый забег отсюда не бросить: рубины за него приходят в конце показа.
      going && brass('Главное меню', () => quit(game.leave), '', 'close'),
      going && !run.setup.script && brass('Закончить забег', () => o.confirm('Закончить забег?', `Начатый раунд пропадёт.${keepsText(game.prize())}`, () => quit(game.surrender))),
      // Стереть есть что, если игрок уже видел хотя бы одно здание.
      !run && profile.seen.buildings.length > 0 && brass('Начать путь заново', () => o.confirm('Прогресс сотрётся', 'Начать с первого урока?', () => { screens.close(node); game.restart(); o.fresh() }))),
    run && h('small', { class: 'seed' }, `Зерно забега: ${run.setup.seed}`)),
  !going && brass('Готово', () => screens.close(node), 'big', 'close'))
  screens.show(node)
}

/** Итог: праздник или снег, рекорды и одна строка о том, что открылось сейчас. onward: победа ведёт на следующий уровень, поражение начинает забег заново. */
export function openResult(game: Game, screens: Screens, run: RunState, o: { rubies: number; fresh: readonly System[]; gaveUp: boolean }, onward: () => void) {
  const { rubies, fresh } = o, won = run.phase === 'won', f = game.view.forecast, s = run.stats, best = s.bestBuilding, rule = run.plan.rules[0], lack = Math.max(0, run.plan.payment - run.coins)
  /** Уровень, который открыла эта победа. */
  const next = won && game.view.next !== run.setup.tower && game.view.profile.wins[game.view.next] === undefined ? game.view.next : null
  const { profile } = game.view, heart = profile.systems.includes('heart'), opening = (id: System) => openings.find((x) => x.system === id)!
  /** На столе есть что делать: открылось новое место или рубинов хватает на колесо. Тогда забег ведёт к столу, а не сразу в следующий. */
  const table = fresh.some((id) => opening(id).when === 'menu') || (heart && wheels.some((w) => canBuy(profile, w.id) === 'yes'))
  const fact = (pic: Node, label: string, value: string) => h('div', { class: 'fact' }, pic, h('span', null, label), h('b', null, value))
  // Выход из забега сам открывает стол часовщика.
  const leave = (then?: () => void) => () => { screens.close(node); game.leave(); then?.() }
  const node: HTMLElement = h('div', { class: `result ${won ? 'won' : 'lost'}` },
    h('div', { class: 'result-box' },
      h('h2', null, won ? 'Башня покорена' : 'Часы остановились'),
      h('p', { class: 'result-sub' }, won ? `${towerDef(run.setup.tower).name}: стрелка идёт точно, город празднует.` : o.gaveUp ? `Ты остановил их сам в раунде ${run.hour} из ${run.road.length}.` : `Раунд ${run.hour} из ${run.road.length}${rule ? `, ${hourDef(rule).name.toLowerCase()}` : ''}: не хватило ${num(lack)} ${plural(lack, 'монеты', 'монет', 'монет')}.`),
      !won && !o.gaveUp && f && h('p', { class: 'result-tip' }, icon('lantern'), h('span', null, advice(run, f))),
      h('div', { class: 'result-row' },
        // Рубины появляются вместе с сердцем башни: до него их некуда нести.
        heart && h('div', { class: 'fact rubies-won' }, icon('ruby'), h('span', null, 'Рубины'), h('b', null, `+${rubies}`)),
        fact(icon('coin'), 'Лучший ход', num(s.bestRevolution)), fact(icon('chime'), 'Самый громкий звон', chimeText(s.bestChime)),
        best && fact(thumb(best.id), 'Лучшее здание', `${buildingDef(best.id).name}, ${num(best.coins)}`),
        fact(icon('passed'), 'Пройдено раундов', `${s.hoursPaid} из ${run.road.length}`)),
      (fresh.length > 0 || next) && h('div', { class: 'result-new' }, 'Открылось: ', next && h('span', null, thumb(`tower-${next}`), towerDef(next).name), fresh.map((id) => h('span', null, icon(opening(id).icon), opening(id).title))),
      h('div', { class: 'result-foot' }, ...(table ? [brass('Дальше', leave(), 'big', 'key')] : [h('button', { class: 'link', 'data-sound': 'close', onclick: leave() }, 'Главное меню'), brass(next ? 'Дальше' : won ? 'Сыграть ещё' : 'Новый забег', leave(onward), 'big', 'key')])),
      h('small', { class: 'seed' }, `Зерно забега: ${run.setup.seed}`)))
  screens.show(node, { closable: false })
  return node
}
