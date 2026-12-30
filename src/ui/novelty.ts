// Новинка: стол темнеет, посередине карточка. Живая сценка показывает, что было и что стало, потом предмет улетает на своё место.
import type { Novelty, View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import { bonuses } from '../content/bonuses.ts'
import { towers } from '../content/towers.ts'
import type { BonusId, BuildingId } from '../core/types.ts'
import { deeds, knownTo, phrase, whereTo } from './card.ts'
import { cog, svg } from './cog.ts'
import { h } from './dom.ts'
import { over, rectOf } from './fly.ts'
import { timeDial } from './instruments.ts'
import { gearEl, icon, image, thumb, toward } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, type Place } from './tip.ts'
import { mitten } from './turner.ts'

// ── сценка ──
/** Время от 0 до 1, место от середины сцены в сотых долях её высоты, размер, видимость и поворот. */
type Frame = [at: number, x: number, y: number, size?: number, show?: number, turn?: number]
/** Кто на сцене: предмет, его ширина в тех же долях и что он делает. Последний кадр остаётся на экране. */
type Actor = [thing: Element, wide: number, ...frames: Frame[]]

/** Один показ и сколько их подряд: дольше трёх раз смотреть незачем. */
const TIME = 3000, TIMES = 3
/** Предмет появляется на месте и чуть подпрыгивает. */
const pop = (at: number, x: number, y: number): Frame[] => [[at, x, y, 0.3, 0], [at + 0.07, x, y, 1.15], [at + 0.12, x, y]]
const gone = (at: number, x: number, y: number): Frame[] => [[at, x, y], [at + 0.06, x, y, 0.3, 0]]
const label = (text: string) => h('b', { class: 'stage-num' }, text)
const dial = (tower = 'kitchen') => image(`bench/dial-${tower}`, 'stage-dial')
/** Циферблат стоит под сценой, виден его верх. Внешнее кольцо домов лежит на этом радиусе. */
const WIDE = 236, LOW = 80, RING = 70
/** Сундуки стоят на одной линии: у открытого крышка поднята, поэтому его середина выше. */
const CHEST = 54, FLOOR = 40, shut = FLOOR - CHEST * 0.44, ajar = FLOOR - CHEST * 0.55
/** Колесо сердца башни: на его ступице лежит то, что оно открывает. */
function wheel() { const rim = h('span', { class: 'rim' }); rim.append(cog({ teeth: 18, metal: 'brass', spokes: 5 })); return h('span', { class: 'gear' }, rim, h('span', { class: 'hub' }, icon('guild-gardeners'))) }
const stand = (x: number, y: number): Frame => [0, x, y]

const scenes: Record<string, () => Actor[]> = {
  // Было одно здание за ход, стало больше.
  'builds-2': () => tempo(2), 'builds-3': () => tempo(3),
  // Раунд пройден, и чертёж становится домом.
  gifts: () => [[icon('passed'), 50, ...pop(0.04, -62, 0)], [toward(), 20, ...pop(0.2, -14, 0)], [icon('reward-blueprint'), 62, ...pop(0.28, 46, 0), ...gone(0.54, 46, 0)], [thumb('tavern'), 74, ...pop(0.56, 46, 0)]],
  // Ход за ходом поле подрастает, и к трём зёрнам прибавляется четвёртое.
  growth: () => [[thumb('field'), 74, stand(-58, 12)], ...[-82, -58, -34].map((x, i): Actor => [icon('growth'), 28, ...pop(0.08 + i * 0.15, x, -33)]), [toward(), 20, ...pop(0.54, 0, 0)], ...[34, 62, 90].map((x): Actor => [icon('grain'), 34, stand(x, -20)]), [icon('grain'), 44, ...pop(0.66, 62, 22)]],
  // Рубин открывает замок, под ним колесо с новой гильдией.
  heart: () => [[icon('lock'), 56, stand(48, 0), ...gone(0.46, 48, 0)], [icon('ruby'), 44, ...pop(0.04, -58, 0), [0.26, -58, 0], [0.44, 44, 4, 0.5], [0.47, 46, 4, 0.2, 0]], [wheel(), 84, [0.46, 48, 0, 0.3, 0], [0.58, 48, 0, 1.12], [0.64, 48, 0]], [icon('ruby'), 44, ...pop(0.7, -58, 0)], [toward(), 20, ...pop(0.76, -10, 0)]],
  // Виток летит в часы, и в них уже другое здание.
  coils: () => [[image('card-watch-copper', ''), 66, stand(48, 0)], [thumb('field'), 42, stand(48, 18), [0.42, 48, 18], [0.5, 48, 18, 0.2, 0]], [icon('coil'), 46, ...pop(0.04, -58, 0), [0.24, -58, 0], [0.42, 36, 6, 0.6], [0.46, 46, 14, 0.2, 0]], [thumb('house'), 44, [0.46, 48, 14, 0.2, 0], [0.56, 48, 10, 1.2], [0.62, 48, 14]], [icon('coil'), 46, ...pop(0.7, -58, 0)], [toward(), 20, ...pop(0.76, -10, 0)]],
  // Арка и каждый её бонус: рука тянет город, здание встаёт под арку. Меняется только то, что арка даёт.
  gate: () => turned('coins', 'market', ['+8', 'coin'], ['+24', 'coin']),
  gates: () => both(),
  'bonus-again': () => turned('again', 'field', ['+3', 'grain'], ['+6', 'grain']),
  'bonus-chime': () => turned('chime', 'chapel', ['×2', 'chime'], ['×4', 'chime']),
  'bonus-star': () => turned('star', 'market', ['', 'level-1'], ['', 'level-2']),
  // Шестерня встала на вал и приносит монеты.
  gears: () => [[h('i', { class: 'stage-rod' }), 126, stand(-38, 0)], ...[-74, -34, 6].map((x): Actor => [icon('seat'), 38, stand(x, 0)]), [gearEl('scales'), 58, [0.06, -74, -70, 1.2, 0], [0.26, -74, 0, 1], [0.3, -74, 0, 0.9], [0.34, -74, 0]], [toward(), 18, ...pop(0.46, 40, 0)], ...[62, 76, 90].map((x, i): Actor => [icon('coin'), 32, ...pop(0.54 + i * 0.07, x, 0)])],
  guilds: () => [[icon('guild-bakers'), 66, ...pop(0.04, -50, 0)], [label('+'), 20, ...pop(0.3, 0, 0)], [icon('guild-ringers'), 66, [0.34, 130, 0, 1, 0], [0.52, 44, 0], [0.56, 54, 0], [0.6, 50, 0]]],
  // Часы показывают сектор, туда здание и встаёт.
  silver: () => [[image('card-watch-silver', ''), 66, stand(-62, 0)], [timeDial(1, 8), 25, stand(-62, -27)], [dial(), 98, stand(46, 0)], [wedge(1, 8), 98, [0.2, 46, 0, 1, 0], [0.34, 46, 0], [0.42, 46, 0, 1, 0.4], [0.5, 46, 0]], [thumb('fountain'), 40, stand(-62, 18), [0.44, -62, 18], [0.56, 0, -34, 0.9], [0.68, 70, -12, 0.8], [0.72, 70, -9, 0.74]]],
  // Два раунда на выбор, один открывается.
  forks: () => [[image('icons/chest', ''), CHEST, stand(-52, shut), ...gone(0.66, -52, shut)], [image('icons/chest', ''), CHEST, stand(52, shut), [0.64, 52, shut], [0.7, 52, shut, 0.9, 0.3]], [icon('reward-gear'), 28, ...pop(0.1, -52, -34)], [icon('ruby'), 26, ...pop(0.16, 52, -34), [0.64, 52, -34], [0.7, 52, -34, 0.9, 0.3]], [image('icons/chest-open', ''), CHEST, [0.66, -52, ajar, 0.7, 0], [0.74, -52, ajar, 1.12], [0.8, -52, ajar]], [finger(), 50, [0.2, 16, 40, 1, 0], [0.3, 86, 24], [0.42, 86, 24], [0.56, -14, 24], [0.62, -20, 20, 0.86], [0.68, -14, 24]]],
  // Знак лёг на сектор, и дом в нём приносит больше.
  signs: () => [[dial(), WIDE, stand(0, LOW)], [thumb('house'), 48, stand(...at(23))], [icon('coin'), 26, ...pop(0.04, 66, -18), ...gone(0.52, 66, -18)], [icon('sign-golden'), 46, [0.22, -70, -26, 1, 0], [0.3, -64, -26], [0.46, 40, -20, 0.7], [0.5, 40, -23, 0.56]], ...[0, 18, 36].map((x, i): Actor => [icon('coin'), 26, ...pop(0.56 + i * 0.05, 66 + x, -18)])],
  // Раунд труднее, зато награда лучше.
  special: () => [[image('icons/chest', ''), CHEST, stand(-56, shut)], [icon('hour-cuckoo'), 50, [0.08, -56, -80, 1, 0], [0.24, -56, -16], [0.28, -56, -22], [0.32, -56, -19]], [toward(), 20, ...pop(0.42, 0, 4)], [icon('reward-goldGear'), 76, ...pop(0.54, 56, 2)]],
}
/** Арка стоит на ободе, стрелка смотрит вверх, а город едет на один сектор. Дома стоят в серединах секторов. */
const NOTCH = 45, RIM = 94, start = 0.32, stop = 0.58
const onRim = (angle: number): [number, number] => { const a = (angle * Math.PI) / 180; return [Math.sin(a) * RIM, LOW - Math.cos(a) * RIM] }
const rolls: Frame[] = [stand(0, LOW), [start, 0, LOW], [stop, 0, LOW, 1, 1, NOTCH]]
const arc = (angle: number, tint: string): Actor[] => [[gate(), 62, [0, ...onRim(angle), 1, 1, angle]], [wedge(angle / NOTCH - 0.5, 8, tint), WIDE, [stop, 0, LOW, 1, 0], [stop + 0.06, 0, LOW], [stop + 0.2, 0, LOW, 1, 0.62]]]
const hung = (id: BonusId, angle: number): Actor => { const [x, y] = onRim(angle); return [medal(bonuses.find((b) => b.id === id)!), 32, stand(x + Math.sin((angle * Math.PI) / 180) * 8, y - 9)] }
/** Стрелка часов: круг всегда начинается сверху. */
const arm = (): Actor => [h('i', { class: 'stage-arm' }), 8, stand(0, LOW - 38)]
/** Рука берёт здание и везёт его вместе с городом. */
function pulls(from: number): Actor[] {
  const way = [0, 0.25, 0.5, 0.75, 1].map((k): Frame => { const [x, y] = at(from + NOTCH * k); return [start + (stop - start) * k, x + 6, y + 12] }), [x, y] = at(from), [u, v] = at(from + NOTCH)
  return [[mitten(false), 40, [0.12, x + 34, y + 46, 1, 0], [0.22, x + 6, y + 12], [start - 0.02, x + 6, y + 12], [start, x + 6, y + 12, 1, 0], [stop + 0.06, u + 6, v + 12, 1, 0], [stop + 0.08, u + 6, v + 12], [stop + 0.2, u + 40, v + 46, 1, 0]], [mitten(true), 40, [start - 0.02, x + 6, y + 12, 1, 0], ...way, [stop + 0.06, u + 6, v + 12], [stop + 0.08, u + 6, v + 12, 1, 0]]]
}
/** Здание встаёт под арку, и число у него растёт. */
function turned(id: BonusId, home: BuildingId, was: Said, now: Said): Actor[] {
  const { tint } = bonuses.find((b) => b.id === id)!
  return [[dial(), WIDE, ...rolls], ...arc(22.5, tint), [homes([home, -22.5], ['mill', 22.5]), WIDE, ...rolls], arm(), hung(id, 22.5), [plate(was), 40, ...pop(0.06, -78, -12), ...gone(start - 0.02, -78, -12)], [plate(now), 46, ...pop(stop + 0.1, 76, 26)], ...pulls(-22.5)]
}
/** Арок стало две: один поворот ставит под них сразу два здания. */
function both(): Actor[] {
  const [coins, again] = [bonuses[0]!, bonuses[1]!]
  return [[dial(), WIDE, ...rolls], ...arc(-22.5, coins.tint), ...arc(67.5, again.tint), [homes(['market', -67.5], ['field', 22.5], ['mill', -22.5]), WIDE, ...rolls], arm(), hung('coins', -22.5), hung('again', 67.5), ...pulls(22.5)]
}
/** Что табличка говорит о доме: число и значок. */
type Said = [text: string, icon: string]
const plate = ([text, name]: Said) => h('span', { class: 'stage-plate' }, text, icon(name))
const medal = ({ icon: name, badge, tint }: (typeof bonuses)[number]) => h('span', { class: 'stage-medal', style: { '--tint': tint } }, icon(name), h('b', null, badge))
/** Дома на циферблате стоят головой наружу и едут вместе с ним. */
const homes = (...list: [id: BuildingId, angle: number][]) => h('span', { class: 'stage-homes' }, list.map(([id, a]) => h('span', { style: { rotate: `${a}deg` } }, thumb(id))))
/** Арка: две дуги и перемычки между ними, как в самой игре. */
function gate() {
  const on = (rx: number, ry: number, k: number) => { const a = Math.PI * (1 - k); return `${(50 + Math.cos(a) * rx).toFixed(1)} ${(42 - Math.sin(a) * ry).toFixed(1)}` }, bow = (rx: number, ry: number) => `M${on(rx, ry, 0)}A${rx} ${ry} 0 0 1 ${on(rx, ry, 1)}`
  return svg('svg', { viewBox: '0 0 100 44', class: 'stage-gate' }, svg('path', { d: Array.from({ length: 9 }, (_, i) => `M${on(46, 36, (i + 1.5) / 11)}L${on(40, 24, (i + 1.5) / 11)}`).join('') }), svg('path', { d: bow(40, 24) }), svg('path', { d: bow(46, 36), class: 'big' }))
}
/** Чем живёт гильдия: справа от её дома то, что он умеет. */
const crafts: Record<string, () => [Element, number][]> = {
  ringers: () => [[icon('chime'), 44], [icon('launch'), 46]], gardeners: () => [[icon('growth'), 28], [icon('growth'), 40], [icon('growth'), 54]],
  lunatics: () => [[icon('moon-half'), 40], [icon('coin'), 48]], smugglers: () => [[icon('empty'), 44], [icon('basket-full'), 44]],
  alchemists: () => [[icon('herb'), 40], [icon('gold'), 48]], ghosts: () => [[icon('tool-hammer'), 42], [thumb('ghost'), 50]],
}
function guild(id: string, home: Element): Actor[] {
  const list = crafts[id]?.() ?? [], step = 42, x0 = 58 - ((list.length - 1) * step) / 2
  // Часовщики крутят саму стрелку: туда, назад и ещё раз.
  if (id === 'clockmakers') return [[home, 84, stand(-58, 0)], [toward(), 20, ...pop(0.24, -4, 0)], [icon('medallion'), 80, stand(56, 0)], [finger(), 40, [0, 56, 0], [0.3, 56, 0], [0.5, 56, 0, 1, 1, 130], [0.6, 56, 0, 1, 1, 130], [0.74, 56, 0, 1, 1, 40], [0.9, 56, 0, 1, 1, 210]]]
  return [[home, 84, stand(-58, 0)], [toward(), 20, ...pop(0.24, list.length > 2 ? -13 : -4, 0)], ...list.map(([el, wide], i): Actor => [el, wide, ...pop(0.36 + i * 0.16, x0 + i * step, 0)])]
}
/** Здания встают на циферблат одно за другим. */
const crowd = (n: number, x: number, y: number, from: number, wide: number): Actor[] => ['field', 'mill', 'bakery'].slice(0, n).map((id, i) => [thumb(id), wide, ...pop(from + i * 0.07, x + (i - (n - 1) / 2) * wide * 0.95, y)])
/** За ход ставят больше зданий: слева было, справа стало. */
const tempo = (n: number): Actor[] => [[dial('townhall'), 88, stand(-60, 0)], ...crowd(n - 1, -60, 8, 0.06, 32), [toward(), 20, ...pop(0.34, -2, 0)], [dial('townhall'), 88, stand(60, 0)], ...crowd(n, 60, 8, 0.44, 32)]
/** Новая башня: маленький циферблат прежней вырастает в большой, и за ход на него встаёт больше зданий. Одна сценка на все башни, меняются только картинки. */
function tower(id: string): Actor[] {
  const i = towers.findIndex((t) => t.id === id), was = towers[Math.max(0, i - 1)]!.id, { builds } = towers[i]!.flow
  return [
    [dial(was), 50, ...pop(0.04, -78, 0)], [toward(), 18, ...pop(0.18, -36, 0)],
    [dial(was), 50, [0.26, -78, 0, 1, 0], [0.28, -78, 0], [0.48, 36, 0, 1.9], [0.54, 36, 0, 2.06, 0]],
    [dial(id), 104, [0.44, 36, 0, 0.86, 0], [0.54, 36, 0, 1.04], [0.6, 36, 0]],
    [thumb(`tower-${id}`), 40, [0.56, 36, -70, 1.3, 0], [0.64, 36, -24, 1.1], [0.67, 36, -20, 0.96], [0.7, 36, -22]],
    ...crowd(builds, 36, 16, 0.7, 34),
  ]
}
function at(angle: number): [number, number] { const a = (angle * Math.PI) / 180; return [Math.sin(a) * RING, LOW - Math.cos(a) * RING] }
/** Указатель: стрелка с этих же часов. */
const finger = () => image('thumbs/hand-hour', 'finger')
/** Светящийся сектор маленького циферблата. */
const wedge = (sector: number, n: number, tint = '#ffcf5a') => h('i', { class: 'stage-wedge', style: { '--from': `${(360 / n) * sector}deg`, '--wide': `${360 / n}deg`, '--tint': tint } })

/** Ставит сценку на сцену и проигрывает её. Без движения виден сразу последний кадр. */
function perform(stage: HTMLElement, cast: Actor[]) {
  for (const [thing, wide, ...frames] of cast) {
    const el = h('span', { class: 'actor', style: { '--wide': wide } }, thing), first = frames[0]!, last = frames.at(-1)!
    stage.append(el)
    // Кто стоит с самого начала, проявляется вместе со сценой: повтор начинается мягко.
    const open: Frame[] = first[0] === 0 ? [[0, first[1], first[2], first[3], 0], [0.05, first[1], first[2], first[3], first[4]], ...frames.slice(1)] : [[0, first[1], first[2], first[3], 0], ...frames]
    el.animate([...open, [1, last[1], last[2], last[3], last[4], last[5]] as Frame].map(([offset, x, y, size = 1, opacity = 1, turn = 0]) => ({ offset, opacity, transform: `translate(${x.toFixed(1)}cqh,${y.toFixed(1)}cqh) rotate(${turn}deg) scale(${size})`, easing: 'ease-in-out' })),
      { duration: settings.calm ? 1 : TIME, iterations: settings.calm ? 1 : TIMES, fill: 'both' })
  }
}

// ── карточка ──
const draw = (p: Novelty['picture']) => ('icon' in p ? icon(p.icon) : 'building' in p ? thumb(p.building) : gearEl(p.gear))
/** Предмет летит дугой на своё место. */
function fly(thing: Element, from: Place, to: Place, time: number): Promise<unknown> {
  const el = h('span', { class: 'novelty-pic flying' }, thing), dx = to.x + (to.w ?? 0) / 2 - from.x - from.w! / 2, dy = to.y + (to.h ?? 0) / 2 - from.y - from.h! / 2
  // Большое здание по дороге сжимается до размера своих часов, маленький значок почти не меняется.
  const end = Math.min(0.8, (to.w ?? from.w!) / from.w!)
  Object.assign(el.style, { left: `${from.x}px`, top: `${from.y}px`, width: `${from.w}px`, height: `${from.h}px` })
  over.append(el)
  return el.animate([{ transform: 'none' }, { transform: `scale(${end < 0.5 ? 1.06 : 1.35})`, offset: 0.22 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - innerHeight * 0.08}px) scale(${end < 0.5 ? 0.7 : 1.2})`, offset: 0.6 }, { transform: `translate(${dx}px,${dy}px) scale(${end})`, opacity: 1, offset: 0.96 }, { transform: `translate(${dx}px,${dy}px) scale(${end * 0.9})`, opacity: 0 }], { duration: time, easing: 'cubic-bezier(.4,0,.5,1)' })
    .finished.catch(() => {}).finally(() => el.remove())
}
const understood = (close: () => void) => h('button', { class: 'brass big', 'data-sound': 'reward', onclick: close }, h('span', null, 'Понятно'))
/** Щелчок, которым игрок торопил прошлый экран, не должен закрыть этот непрочитанным. */
const HEED = 450

/** Новое здание: само оно крупно, что делает и куда его ставить, теми же частями, что на карточке часов. */
function stranger(n: Novelty, id: BuildingId, v: View, pic: Element, close: () => void) {
  const k = knownTo(v)
  return h('div', { class: 'framed novelty-card stranger' }, h('span', { class: 'tape' }, 'Новое здание'),
    h('div', { class: 'velvet stranger-stage' }, pic), h('div', { class: 'stranger-side' }, h('h2', null, n.title), deeds(id, 1, k, v.run?.prices), phrase(id, 1, k)), whereTo(id, true), understood(close))
}
/** Показать новинку. where: куда предмету лететь. Обещание исполняется, когда он долетел. */
export function openNovelty(screens: Screens, n: Novelty, view: View, where: () => Place | null): Promise<void> {
  return new Promise((done) => {
    const { about } = n, pic = h('span', { class: about ? 'stranger-pic' : 'novelty-pic' }, draw(n.picture)), stage = h('div', { class: 'stage' }), born = performance.now()
    const close = () => screens.close(node)
    // Новое здание приходит каждый раунд, поэтому его карточку закрывает щелчок в любом месте.
    const node = h('div', { class: `novelty ${about ? 'anywhere' : ''}`, onclick: about && (() => { if (performance.now() - born > HEED) close() }) }, about ? stranger(n, about, view, pic, close) : h('div', { class: 'framed novelty-card' }, h('span', { class: 'tape' }, 'Новое'),
      h('div', { class: 'novelty-head' }, pic, h('h2', { class: n.title.length > 16 && 'long' }, n.title)), h('div', { class: 'velvet novelty-stage' }, stage), h('p', null, rich(n.text)), understood(close), h('small', null, n.from)))
    screens.show(node, { enter: close, onClose: () => {
      const from = rectOf(pic), to = where()
      if (!to || settings.calm) done()
      else void fly(draw(n.picture), from, to, about ? 620 : 760).then(() => done())
    } })
    if (about) return
    // Башню узнаём по картинке, гильдию и систему по имени новинки.
    const place = 'building' in n.picture && /^tower-(.+)$/.exec(n.picture.building)?.[1]
    perform(stage, place ? tower(place) : n.id.startsWith('guild-') ? guild(n.id.slice(6), draw(n.picture)) : scenes[n.id]?.() ?? [[draw(n.picture), 88, ...pop(0.05, 0, 0)]])
  })
}
