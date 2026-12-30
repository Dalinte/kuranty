// Полоса раундов: бархатный лоток сверху посередине. Пройденный раунд лежит в нём монетой с галочкой, нынешний раскрыт, от следующих видны номера.
// Собранное, цель, прогноз и ходы живут только здесь: число, которое стоит в двух местах, путает. У каждого числа рядом монета, иначе игрок не знает, что считают.
import type { Game, View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import type { Forecast, HourRuleId } from '../core/types.ts'
import { h, num, plural } from './dom.ts'
import { rectOf } from './fly.ts'
import { hourText } from './info.ts'
import { chimeText, goodsRow, hourDef, icon, image, kick } from './kit.ts'
import { rich, tip } from './tip.ts'

/** Сколько новый раунд стоит крупно посреди экрана. С правилом дольше: его надо прочесть. */
const HOLD = 1500, READ = 3600
const coinsText = (n: number) => `${num(n)} ${plural(n, 'монету', 'монеты', 'монет')}`
const turnsText = (n: number) => `${['', 'один', 'два', 'три', 'четыре', 'пять'][n] ?? n} ${plural(n, 'ход', 'хода', 'ходов')}`
/** Длинное число мельче, чтобы место не росло. */
const write = (el: Element, text: string) => { if (el.textContent !== text) el.textContent = text; el.classList.toggle('long', text.length > 5) }
/** Место хода: число и ключ лежат в нём оба, видно одно. */
const digits = (s: HTMLElement, n: number | string) => write(s.querySelector('b')!, typeof n === 'string' ? n : num(n))
/** Число говорит, что оно такое: до запуска это прогноз, на показе собранное. Слова одной длины, поэтому полоса не дёргается. */
const say = (s: HTMLElement, word: 'прогноз' | 'собрано') => { const el = s.querySelector('.turn-say'); if (el) el.textContent = word }

export function createRound(game: Game) {
  const past = h('div', { class: 'past' }), ahead = h('div', { class: 'ahead' }), turns = h('div', { class: 'turns' })
  const name = h('b', { class: 'plate now-name' }), rules = h('span', { class: 'rules' }), pay = h('b'), sum = h('b', { class: 'sum' }), verdict = h('div', { class: 'verdict' })
  const fill = h('i', { class: 'fill' }), ghost = h('i', { class: 'ghost' }), goal = h('div', { class: 'goal' }, h('small', null, 'Цель'), pay, icon('coin'))
  const now = h('div', { class: 'framed now' }, h('div', { class: 'now-top' }, name, rules), h('div', { class: 'now-row' }, turns, goal), h('div', { class: 'tube' }, ghost, fill, sum))
  const value = h('b'), bell = h('div', { class: 'bell' }, icon('chime'), value)
  const gain = h('span', { class: 'gain' }), early = h('button', { class: 'early', onclick: () => game.payEarly() }, icon('tool-pay'), h('span', { class: 'early-text' }, h('b', null, 'Закончить раунд сразу'), gain))
  // Тот же рычаг наоборот: монет не хватит, и витки уходят в звон последнего хода.
  const push = h('span', { class: 'gain' }), crank = h('button', { class: 'early crank', onclick: () => game.crank() }, icon('reward-spring'), h('span', { class: 'early-text' }, h('b', null, 'Подкрутить пружину'), push))
  // Ответ висит под полосой слева от арки: посередине он закрывал бы её бонусы.
  const lane = h('div', { class: 'velvet lane' }, past, now, ahead, verdict)
  // Из чего сложился прогноз: что отнял или вернул порядок и что дали арки. Строка с нулём молчит.
  const order = h('div', { class: 'share' }), arches = h('div', { class: 'share boon' }), found = h('button', { class: 'share refind', onclick: () => { const { best } = game.view; if (best) game.spin(best.to) } }), shares = h('div', { class: 'shares' }, order, arches, found)
  const el = h('div', { class: 'rounds' }, lane, bell, early, crank, shares)

  /** Что стоит на полосе. earned: сколько уже упало в место нынешнего хода. */
  let slots: HTMLElement[] = [], key = '', at = 0, coins = 0, payment = 1, earned = 0, last = false, plan: Forecast | null = null, left = 0, length = 3, builds = 1, foggy = false
  const live = (): HTMLElement | undefined => slots[at]

  tip(bell, () => ({ title: 'Звон', text: 'Это множитель: монеты, которые придут после него, дороже. Каждый ход начинается с ×1.' }))
  tip(goal, () => ({ title: 'Цель раунда', text: `Собери ${coinsText(payment)} за ${turnsText(length)}. Не соберёшь: раунд придётся переиграть.` }), undefined, now)
  tip(early, () => ({ title: 'Закончить раунд сразу', text: `Цель уже собрана. Поставь здания и закончи раунд: вместо ${left} ${plural(left, 'хода', 'ходов', 'ходов')} получишь витки.` }))
  tip(crank, () => ({ title: 'Подкрутить пружину', text: `${foggy ? 'Туман скрывает прогноз. Боишься, что монет не хватит?' : 'Это последний ход, а монет не хватит.'} Каждый виток поднимет звон, с которого начнётся ход.` }))

  tip(order, () => ({ title: 'Порядок', text: `Ты повернул город, а стрелка всё равно начинает сверху. Здания сработают в другом порядке, и ход принесёт ${(plan?.parts.order ?? 0) < 0 ? 'меньше' : 'больше'}.` }))
  tip(arches, () => ({ title: 'Бонусы арок', text: 'Столько монет прибавляют арки тем, кто под ними стоит, и тем, кто держит бонус с прошлого хода.' }))
  tip(found, () => ({ title: 'Лучшее из найденного', text: 'Щёлкни, и город вернётся туда, где прогноз был выше.' }))
  /** Строка прогноза: имя, число со знаком и монета. */
  const share = (row: HTMLElement, name: string, n: number) => { row.classList.toggle('on', !!n); row.classList.toggle('bad', n < 0); if (n) row.replaceChildren(h('span', null, name), h('b', null, `${n < 0 ? '−' : '+'}${num(Math.abs(n))}`), icon('coin')) }
  function parts(v: View) {
    const f = plan && !plan.hidden && v.run?.arch && !v.playing && v.run.phase === 'build' ? plan : null, many = (v.run?.arch?.gates.length ?? 0) + (v.run?.arch?.lit.length ?? 0) > 1
    // Со зданием в руке вопрос один: куда его поставить. Чего стоил поворот, говорим, пока рука свободна или держит город.
    const turning = !v.tool || v.tool.type === 'city'
    share(order, 'Порядок', turning ? f?.parts.order ?? 0 : 0)
    share(arches, many ? 'Арки' : 'Арка', f?.parts.arch ?? 0)
    found.classList.toggle('on', !!f && turning && !!v.best)
    if (f && v.best) found.replaceChildren(h('span', null, 'Лучше было'), h('b', null, num(v.best.coins)), icon('coin'))
  }

  /** Место хода. Сыгранный показывает, сколько принёс, нынешний считает, в будущем ждёт ключ. */
  function slot(i: number, taken: readonly number[]) {
    const done = i < taken.length, s = h('span', { class: `turn ${done ? 'done' : i === at ? 'live' : 'wait'}` }, i === at && !done && h('small', { class: 'turn-say' }, 'прогноз'), h('b'), icon('coin', 'turn-coin'), !done && image('key', 'turn-key'))
    if (done) digits(s, taken[i]!)
    tip(s, () => i === at && !done
      ? { title: 'Этот ход', text: plan?.hidden ? 'Туман скрывает прогноз.' : `${plan ? 'Принесёт' : 'Уже принёс'} ${coinsText(plan?.coins ?? earned)}.`, body: () => { const { wasted = {} } = plan ?? {}; return h('div', { class: 'facts' }, !plan?.hidden && Object.values(wasted).some(Boolean) ? ['Пропадёт', goodsRow(wasted)] : []) }, foot: 'Зажми Tab, и увидишь порядок зданий и путь товара' }
      : done ? { title: `Ход ${i + 1}`, text: `Принёс ${coinsText(taken[i]!)}.` } : { title: `Ход ${i + 1}`, text: builds > 1 ? 'Ты поставишь новые здания и заведёшь ключ.' : 'Ты поставишь ещё одно здание и заведёшь ключ.' }, undefined, now)
    return s
  }
  function paint() {
    const have = coins + earned, hope = have + (plan && !plan.hidden ? plan.coins : 0), full = have >= payment
    fill.style.setProperty('--w', String(Math.min(1, have / payment)))
    ghost.style.setProperty('--w', String(Math.min(1, hope / payment)))
    // Монеты не видно, если подпись сама не говорит, что считают: «15 из 45» и монета.
    const text = `${num(have)} из ${num(payment)}`
    if (sum.dataset.text !== text) { sum.dataset.text = text; sum.replaceChildren(text, icon('coin')) }
    if (full && !now.classList.contains('full')) kick(goal, 'reached')
    now.classList.toggle('full', full)
    // Последний ход: до запуска видно, хватит ли монет, и примерка меняет ответ.
    const judged = last && !!plan && !plan.hidden && !game.view.playing, enough = hope >= payment, lack = payment - hope
    verdict.classList.toggle('on', judged); verdict.classList.toggle('good', enough); now.classList.toggle('lack', judged && !enough)
    if (judged) verdict.replaceChildren(...(enough ? [icon('done'), 'Хватит!'] : [`Не хватит ${num(lack)}`, icon('coin')]))
  }
  const chime = (n: number) => { value.textContent = chimeText(n); bell.classList.toggle('loud', n > 1.001) }
  function ruleTag(id: HourRuleId) {
    const tag = h('span', { class: 'rule' }, icon(`hour-${id}`), h('b', null, hourDef(id).name))
    tip(tag, () => ({ title: hourDef(id).name, text: hourText(id) }))
    return tag
  }

  /** Пройденные и следующие. О следующих известно только то, что они есть: значок особого раунда висит лишь в нём самом. */
  function row(v: View) {
    const run = v.run!, n = run.road.length
    past.replaceChildren(...run.road.slice(0, run.hour - 1).map((_, i) => { const c = icon('passed'); tip(c, () => ({ title: `Раунд ${i + 1} пройден` })); return c }))
    ahead.replaceChildren(...Array.from({ length: n - run.hour }, (_, i) => {
      const final = run.hour + i + 1 === n, c = h('span', { class: 'later' }, h('b', null, String(run.hour + i + 1)), final && icon('crown', 'crown'))
      tip(c, () => ({ title: `Раунд ${run.hour + i + 1}`, text: final ? 'Это последний раунд: собери его цель, и башня покорена.' : 'Цель с каждым раундом растёт.' }))
      return c
    }))
    el.classList.toggle('many', n > 8)
    name.replaceChildren(`Раунд ${run.hour}`, ...(run.hour < n ? [] : [icon('crown', 'crown')]))
    rules.replaceChildren(...run.plan.rules.map(ruleTag))
  }

  function sync(v: View) {
    const run = v.run!, r = v.rules!, rest = run.phase === 'build' ? Math.max(1, r.turnsPerHour - run.turn + 1) : Math.max(0, r.turnsPerHour - run.taken.length)
    // Награда выбирается, когда раунд уже собран: шкала полна, хотя в башне снова ноль.
    const paid = run.phase === 'choice' && run.stats.hoursPaid >= run.hour
    payment = run.plan.payment; coins = paid ? payment : run.coins; earned = 0; last = run.phase === 'build' && rest <= 1; left = rest; length = r.turnsPerHour; builds = r.builds
    // После собранного раунда и после провала нынешнего хода нет.
    at = run.phase === 'build' ? run.taken.length : -1
    const k = JSON.stringify([run.hour, run.phase, run.taken, rest, run.plan, run.road])
    if (k !== key) {
      key = k
      slots = Array.from({ length: run.taken.length + rest }, (_, i) => slot(i, run.taken))
      turns.replaceChildren(...slots.flatMap((s, i) => (i ? [h('i', { class: 'plus' }, '+'), s] : [s])))
      write(pay, num(payment))
      row(v)
    }
    const s = live()
    if (s) { s.classList.remove('counting'); say(s, 'прогноз') }
    early.classList.toggle('on', v.canPayEarly && r.earlyCoils > 0)
    gain.replaceChildren(`+${r.earlyCoils * rest}`, icon('coil'))
    // Рычаг появляется, только когда стройка этого хода уже не спасла. В тумане прогноза нет, поэтому рычаг виден всегда: спрятать его значило бы выдать прогноз.
    const f = v.forecast, short = run.coins + (f && !f.hidden ? f.coins : 0) < payment
    crank.classList.toggle('on', short && !v.playing && run.phase === 'build' && r.crank > 0 && run.coils > 0 && (run.built >= r.builds || run.offers.every((o) => !o)))
    foggy = !!f?.hidden
    push.replaceChildren('1', icon('coil'), ` даст +${chimeText(r.crank).slice(1)}`, icon('chime'))
    forecast(v.forecast, null)
    if (!v.forecast) chime(r.chimeStart + run.carried)
  }
  /** Прогноз хода ложится полосатым в место хода и на шкалу. base: прогноз без примерки, с ним сравниваем. */
  function forecast(f: Forecast | null, base: Forecast | null) {
    const s = live()
    if (!s) f = null
    plan = f
    const d = f && base && !f.hidden ? f.coins - base.coins : 0
    if (s && !s.classList.contains('done')) { digits(s, f?.hidden ? '?' : f?.coins ?? earned); s.classList.toggle('up', d > 0); s.classList.toggle('down', d < 0) }
    if (f) { value.textContent = f.hidden ? '?' : chimeText(f.chime); bell.classList.toggle('loud', f.hidden || f.chime > 1.001) }
    paint()
    parts(game.view)
  }

  // ── новый раунд ──
  let flight: Animation | null = null, landed: Promise<unknown> = Promise.resolve()
  const words = h('div', { class: 'framed round-rule' }), shade = h('div', { class: 'round-shade' }, words)
  /** Прежний раунд сжимается в монету, новый встаёт крупно посреди экрана и садится на своё место в лотке. */
  function open(v: View, first: boolean) {
    const old = rectOf(now), copy = first ? null : (now.cloneNode(true) as HTMLElement)
    flight?.cancel()
    sync(v)
    // Крупно видно только устройство раунда: три пустых места и цель. Прогноз ляжет, когда плашка сядет.
    now.classList.add('blank')
    const { rules: list } = v.run!.plan
    words.replaceChildren(...list.map((r) => h('p', null, icon(`hour-${r}`), h('span', null, h('b', null, `${hourDef(r).name}. `), rich(hourText(r))))))
    words.classList.toggle('none', !list.length)
    const to = rectOf(now), coin = past.lastElementChild, calm = settings.calm
    if (copy && coin && !calm) {
      const c = rectOf(coin)
      copy.classList.add('folding')
      Object.assign(copy.style, { left: `${old.x}px`, top: `${old.y}px`, width: `${old.w}px`, height: `${old.h}px` })
      document.body.append(copy)
      copy.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: `translate(${c.x + c.w! / 2 - old.x - old.w! / 2}px,${c.y + c.h! / 2 - old.y - old.h! / 2}px) scale(${c.w! / old.w!},${c.h! / old.h!})`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.7,.4)' }).onfinish = () => copy.remove()
      coin.animate([{ scale: 0 }, { scale: 0, offset: 0.75 }, { scale: 1.45, offset: 0.88 }, { scale: 1 }], { duration: 560 })
    }
    const hold = (list.length ? READ : HOLD) / Math.sqrt(settings.speed), come = calm ? 10 : 260, sit = calm ? 10 : 420, wait = first ? 500 : 180, all = wait + come + hold + sit
    const big = `translate(${innerWidth / 2 - to.x - to.w! / 2}px,${innerHeight * 0.4 - to.y - to.h! / 2}px) scale(${Math.min(1.5, (innerWidth * 0.5) / to.w!)})`, t = (ms: number) => ms / all
    flight = now.animate([
      { transform: `${big} scale(.6)`, opacity: 0 }, { transform: `${big} scale(.6)`, opacity: 0, offset: t(wait), easing: 'cubic-bezier(.2,1.4,.4,1)' },
      { transform: big, opacity: 1, offset: t(wait + come) }, { transform: big, opacity: 1, offset: t(wait + come + hold), easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'none', opacity: 1 },
    ], { duration: all, fill: 'backwards' })
    const dim = shade.animate([{ opacity: 0 }, { opacity: 0, offset: t(wait) }, { opacity: 1, offset: t(wait + come) }, { opacity: 1, offset: t(wait + come + hold) }, { opacity: 0 }], { duration: all })
    el.classList.add('opening')
    const me = flight, end = () => { if (flight === me) { flight = null; el.classList.remove('opening'); now.classList.remove('blank') } }
    // Кто уже всё понял, щелчком сажает раунд на место сразу.
    const hurry = () => { const from = wait + come + hold; if (Number(me.currentTime ?? 0) < from) me.currentTime = dim.currentTime = from }
    addEventListener('pointerdown', hurry, { once: true, capture: true }); addEventListener('keydown', hurry, { once: true, capture: true })
    landed = me.finished.then(end, () => dim.cancel()).finally(() => { removeEventListener('pointerdown', hurry, true); removeEventListener('keydown', hurry, true) })
  }

  return {
    el, lane, shade, bell, early, crank, turns, goal,
    /** Правило нынешнего раунда, если он особый. */
    rule: () => rules.firstElementChild,
    /** Место нынешнего хода: сюда падают монеты и сюда же смотрит записка о прогнозе. */
    live, sync, forecast, chime, open,
    /** Новый раунд ещё стоит посреди экрана: остальное ждёт, пока он сядет в лоток. */
    get opening() { return !!flight }, landed: () => landed,
    ring: () => kick(bell, 'ring'),
    start(n: number) { earned = 0; plan = null; parts(game.view); chime(n); const s = live(); if (s) { digits(s, 0); say(s, 'собрано'); s.classList.remove('up', 'down'); s.classList.add('counting') } paint() },
    /** Монеты долетели до места хода. Шкала растёт следом за ними. */
    earned(total: number) { if (total < earned) return; earned = total; const s = live(); if (s) { digits(s, total); kick(s, 'lands') } paint() },
    noon(turn: number) { earned = turn; const s = live(); if (s) { digits(s, turn); s.classList.remove('counting', 'live'); s.classList.add('done') } chime(1); paint() },
    shake: () => kick(now, 'shake'),
  }
}
