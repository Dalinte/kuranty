// Приборы вокруг циферблата. sync приводит прибор к состоянию, остальное ему сообщает hud.ts по событиям журнала.
import type { Game, View } from '../app/contract.ts'
import { onSettings, set } from '../app/settings.ts'
import type { Forecast, Level, RunState, StandItem } from '../core/types.ts'
import { svg } from './cog.ts'
import { h, num, plural } from './dom.ts'
import { gearTip, hourText, hourTip, offerTip } from './info.ts'
import { buildingDef, chimeText, coilsText, cost, drums, gearDef, gearEl, goodsRow, guildDef, hourDef, icon, kick, picture, signed, thumb } from './kit.ts'
import { hideTip, tip } from './tip.ts'

/** Показать на пружине, сколько витков потратит действие под мышью. */
export type Spend = (coils: number) => void
const costs = (el: HTMLElement, spend: Spend, price: () => number) => {
  el.addEventListener('pointerenter', () => spend(price()))
  el.addEventListener('pointerleave', () => spend(0))
}
/** Недоступное остаётся на месте и объясняет причину подсказкой, поэтому не disabled. */
const lock = (el: HTMLElement, on: boolean) => el.setAttribute('aria-disabled', String(on))

// ── слева сверху: счётчик монет и колокольчик звона ──────────────────────────────────────────────────────

export function createCounter(game: Game) {
  const coins = drums(4), fill = h('i', { class: 'fill' }), ghost = h('i', { class: 'ghost' }), pay = h('b', null), note = h('span', { class: 'counter-note' })
  const sign = h('div', { class: 'counter' }, h('div', { class: 'counter-face' },
    h('div', { class: 'counter-row' }, icon('coin'), coins.el),
    h('div', { class: 'tube' }, ghost, fill),
    h('div', { class: 'counter-pay' }, h('span', null, 'Плата ', pay), note)))
  const value = h('b', null), bell = h('div', { class: 'bell' }, icon('chime'), value)
  const gain = h('span', { class: 'gain' }), price = h('span')
  const early = h('button', { class: 'early', onclick: () => game.payEarly() }, icon('tool-pay'), h('span', { class: 'early-text' }, h('b', null, 'Заплатить сразу'), h('span', null, gain, price)))
  // Тот же рычаг наоборот: монет не хватит, и витки уходят в звон последнего оборота.
  const push = h('span', null), crank = h('button', { class: 'early crank', onclick: () => game.crank() }, icon('reward-spring'), h('span', { class: 'early-text' }, h('b', null, 'Подкрутить пружину'), push))
  let payment = 1, forecast: number | null = null, last = false, paid = false, foggy = false

  tip(sign, () => ({ title: 'Монеты в башне', text: `Когда обороты кончатся, башня заберёт ${num(payment)}. Лишние монеты в следующий час не переходят.` }))
  tip(bell, () => ({ title: 'Звон', text: 'Умножает монеты, которые придут после него в этом обороте. В полдень звон падает до ×1.' }))
  tip(early, () => ({ title: 'Заплатить сразу', text: 'Монет уже хватает. Заплати сейчас, и вместо оставшихся оборотов получишь витки.' }))

  tip(crank, () => ({ title: 'Подкрутить пружину', text: `${foggy ? 'Туман скрывает прогноз. Боишься, что монет не хватит? Подкрути пружину.' : 'Плату башня заберёт после этого оборота, а монет не хватит.'} Каждый виток поднимет звон, с которого оборот начнётся.` }))

  function paint() {
    const now = coins.value, then = now + (paid ? 0 : forecast ?? 0), lack = payment - then
    fill.style.setProperty('--w', String(Math.min(1, now / payment)))
    ghost.style.setProperty('--w', String(Math.min(1, then / payment)))
    sign.classList.toggle('enough', now >= payment)
    note.textContent = paid ? 'отдана' : now >= payment ? 'собрана' : forecast === null ? '' : lack <= 0 ? 'хватит' : last ? `не хватит ${num(lack)}` : ''
    note.classList.toggle('bad', !paid && now < payment && lack > 0)
  }
  return {
    el: h('div', { class: 'corner tl' }, sign, bell, early, crank), sign, bell, early, crank,
    get value() { return coins.value },
    coins(n: number) { coins.set(n); paint() },
    chime(n: number) { value.textContent = chimeText(n); bell.classList.toggle('loud', n > 1.001) },
    ring: () => kick(bell, 'ring'),
    /** Прогноз ложится в трубку светлой тенью: видно, хватит ли этого оборота на плату. */
    forecast(n: number | null) { forecast = n; paint() },
    sync(v: View) {
      const run = v.run!, rules = v.rules!, left = rules.turnsPerHour - run.turn + 1
      // Пока башня вручает награду, на табличке стоит плата прошлого часа: она уже отдана.
      payment = run.plan.payment; last = left <= 1; paid = run.phase === 'choice'
      pay.textContent = num(payment); sign.classList.toggle('long', payment >= 1e6)
      coins.set(run.coins)
      this.chime(rules.chimeStart + run.carried)
      early.classList.toggle('on', v.canPayEarly)
      if (v.canPayEarly) { gain.replaceChildren(`+${rules.earlyCoils * left}`, icon('coil')); price.textContent = ` вместо ${left} ${plural(left, 'оборота', 'оборотов', 'оборотов')}` }
      // Рычаг появляется, только когда стройка этого хода уже не спасла.
      // В тумане прогноза нет, поэтому рычаг виден всегда и ничего не обещает: спрятать его значило бы выдать прогноз.
      const f = v.forecast, short = run.coins + (f && !f.hidden ? f.coins : 0) < payment
      crank.classList.toggle('on', short && !v.playing && run.phase === 'build' && rules.crank > 0 && run.coils > 0 && (run.built >= rules.builds || run.offers.every((o) => !o)))
      foggy = !!f?.hidden
      push.replaceChildren('1', icon('coil'), ` даст +${chimeText(rules.crank).slice(1)}`, icon('chime'))
      paint()
    },
  }
}

// ── справа сверху: лунный диск и дорога часов ────────────────────────────────────────────────────────────

export function createMoon() {
  const phase = icon('moon-full', 'moon-phase'), left = h('b', null), word = h('span', null)
  const middle = h('div', { class: 'moon-mid' }, phase, h('span', { class: 'moon-left' }, left, word))
  const road = h('div', { class: 'road' }), disk = h('div', { class: 'moon' }, road, middle), plaque = h('div', { class: 'plate hour-plate' }), rules = h('div', { class: 'rules' })
  tip(middle, () => ({ title: 'Луна', text: `До платы ${left.textContent} ${word.textContent}. За каждый оборот ты ставишь новое здание.` }))
  let key = ''
  return {
    el: h('div', { class: 'corner tr' }, rules, h('div', { class: 'moon-box' }, disk, plaque)), disk: middle, road,
    turns(n: number) {
      phase.src = picture(`icons/moon-${n >= 3 ? 'full' : n === 2 ? 'half' : 'new'}`)
      phase.classList.toggle('dark', n < 1)
      left.textContent = String(n); word.textContent = plural(n, 'оборот', 'оборота', 'оборотов')
      middle.classList.toggle('last', n === 1)
    },
    sync(v: View) {
      const run = v.run!
      this.turns(v.rules!.turnsPerHour - run.turn + 1)
      this.hours(run)
    },
    hours(run: RunState) {
      const now = JSON.stringify([run.hour, run.plan, run.road])
      if (now === key) return
      key = now
      const n = run.road.length
      road.replaceChildren(...run.road.map((plan, i) => {
        const hour = i + 1, state = hour < run.hour ? 'past' : hour === run.hour ? 'now' : 'next', real = state === 'now' ? run.plan : plan, rule = real?.rules[0]
        const a = (i / n) * Math.PI * 2, el = h('span', { class: `stop ${state} ${rule ? 'special' : ''}`, tabindex: '-1', style: { '--x': Math.sin(a).toFixed(4), '--y': (-Math.cos(a)).toFixed(4) } }, rule ? icon(`hour-${rule}`) : state === 'past' ? icon('done') : String(hour))
        tip(el, () => hourTip(hour, real, state, hour === n))
        return el
      }))
      plaque.replaceChildren(`Час ${run.hour} из ${n}`)
      rules.replaceChildren(...run.plan.rules.map((id) => {
        const el = h('div', { class: 'rule' }, icon(`hour-${id}`), h('b', null, hourDef(id).name))
        tip(el, () => ({ title: hourDef(id).name, text: hourText(id) }))
        return el
      }))
    },
  }
}

// ── слева снизу: пружина и инструменты ───────────────────────────────────────────────────────────────────

export function createSpring() {
  const face = svg('svg', { viewBox: '-100 -100 200 200', class: 'coils' }), number = h('b', null), of = h('span', null)
  face.append(svg('defs', {}, ...([['on', '#ffd9b0', '#e58b4a', '#8a431b'], ['spend', '#ffffff', '#ff8f7a', '#c21f4b'], ['gain', '#ffffff', '#c9f08a', '#6fa53a']] as const).map(([id, a, b, c]) =>
    svg('linearGradient', { id: `coil-${id}`, gradientUnits: 'userSpaceOnUse', x1: -50, y1: -50, x2: 50, y2: 50 }, svg('stop', { offset: '.1', 'stop-color': a }), svg('stop', { offset: '.5', 'stop-color': b }), svg('stop', { offset: '.95', 'stop-color': c })))))
  const badge = h('div', { class: 'plate coil-num' }, number, of), el = h('div', { class: 'spring' }, face, badge)
  let turns: SVGElement[] = [], have = 0, max = 10, plan = 0
  tip(el, () => ({ title: 'Пружина', text: `В запасе ${coilsText(have)} из ${max}. Витками ты платишь за поворот кольца, новые часы, снос и шестерни. Каждый ход прибавляются новые.` }))

  /** Один виток запаса это один оборот спирали, поэтому запас можно сосчитать глазами. */
  function wind(n: number) {
    for (const t of turns) t.remove()
    const from = 16, pitch = 47 / n
    turns = Array.from({ length: n }, (_, i) => {
      let d = ''
      for (let k = 0; k <= 40; k++) { const part = 0.012 + (k / 40) * 0.955, r = from + pitch * (i + part), a = part * Math.PI * 2 - Math.PI / 2; d += `${k ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}` }
      const t = svg('path', { d, fill: 'none', 'stroke-width': (pitch * 0.66).toFixed(2), 'stroke-linecap': 'round' })
      face.append(t)
      return t
    })
  }
  function paint() {
    const size = Math.max(max, have, have - plan)
    if (turns.length !== size) wind(size)
    const after = have - plan
    turns.forEach((t, i) => t.setAttribute('class', i < Math.min(have, after) ? 'on' : i < have ? 'spend' : i < after ? 'gain' : 'off'))
    number.textContent = String(plan ? Math.max(0, after) : have)
    of.textContent = `из ${max}`
    el.classList.toggle('planning', plan > 0); el.classList.toggle('short', after < 0); el.classList.toggle('winding', plan < 0)
  }
  return {
    el,
    /** Больше нуля: столько уйдёт. Меньше нуля: столько прибавится. */
    spend: ((n) => { if (n !== plan) { plan = n; paint() } }) as Spend,
    coils(n: number) { if (n > have) kick(el, 'wound'); have = n; paint() },
    sync(v: View) { have = v.run!.coils; max = v.rules!.coilsMax; paint() },
  }
}

interface Tool { name: string; icon: string; title: string; text: string; key: string; act(): void }
export function createTools(game: Game, spend: Spend) {
  function tool(t: Tool) {
    const price = h('span', { class: 'tool-cost' }), el = h('button', { class: `tool ${t.name}`, onclick: () => t.act() }, icon(t.icon), price)
    let coils = 0, why = ''
    tip(el, () => ({ title: t.title, text: why || t.text, foot: `Клавиша ${t.key}` }))
    costs(el, spend, () => (el.getAttribute('aria-disabled') === 'true' ? 0 : coils))
    return { el, set(n: number | null, reason = '') { coils = n ?? 0; why = reason; lock(el, !!reason); price.replaceChildren(...(n === null ? [] : [cost(n)])) } }
  }
  const refresh = tool({ name: 'refresh', icon: 'tool-refresh', title: 'Обновить часы', text: 'Все часы на подносе покажут другие здания. Каждое следующее обновление за ход дороже на 1 виток.', key: 'R', act: () => game.refresh() })
  const hammer = tool({ name: 'hammer', icon: 'tool-hammer', title: 'Снести здание', text: 'Возьми молоток и щёлкни здание. Участок сразу освободится.', key: 'X', act: () => game.demolishMode() })
  const master = tool({ name: 'hire', icon: 'reward-master', title: 'Позвать мастера', text: 'Щёлкни здание, и мастер поднимет его уровень. Каждый следующий мастер дороже на 1 виток, самый дорогой стоит 10.', key: 'V', act: () => game.hireMode() })
  master.el.classList.add('none')
  const undo = tool({ name: 'undo', icon: 'tool-undo', title: 'Отменить действие', text: 'Возвращает последнее действие этого хода.', key: 'Z', act: () => game.undo() })
  return {
    el: h('div', { class: 'tools' }, refresh.el, hammer.el, master.el, undo.el), refresh: refresh.el, hammer: hammer.el, master: master.el, undo: undo.el,
    sync(v: View) {
      const run = v.run!, r = v.rules!, busy = v.playing || run.phase !== 'build', price = run.refreshes < r.freeRefreshes ? 0 : r.refreshCost + run.refreshes - r.freeRefreshes
      refresh.set(price, busy ? 'Дождись конца оборота.' : run.built >= r.builds ? 'В этот ход ты уже построил, новые часы придут сами.' : price > run.coils ? `Нужно ${coilsText(price)}, а в запасе ${run.coils}.` : '')
      hammer.set(r.demolishCost, busy ? 'Дождись конца оборота.' : r.demolishCost > run.coils ? `Нужно ${coilsText(r.demolishCost)}, а в запасе ${run.coils}.` : '')
      hammer.el.classList.toggle('held', v.tool?.type === 'demolish')
      // Мастер приходит в середине забега: до этого часа кнопки нет.
      const fee = r.masterCost, came = fee > 0 && master.el.classList.contains('none')
      master.el.classList.toggle('none', !fee)
      if (came) kick(master.el, 'arrives')
      master.set(fee, busy ? 'Дождись конца оборота.' : fee > run.coils ? `Нужно ${coilsText(fee)}, а в запасе ${run.coils}.` : '')
      master.el.classList.toggle('held', v.tool?.type === 'master' && !v.choice)
      undo.set(null, v.canUndo ? '' : 'Пока нечего отменять. Обновление часов и запуск стрелки отменить нельзя.')
    },
  }
}

// ── снизу: поднос с карманными часами ────────────────────────────────────────────────────────────────────

/** Крышка серебряных и золотых часов: маленький циферблат, на котором стрелка смотрит на свой сектор. */
function timeDial(sector: number, sectors: number) {
  const step = 360 / sectors, a = (sector + 0.5) * step, rad = (d: number) => (d * Math.PI) / 180, p = (r: number, d: number) => `${(r * Math.sin(rad(d))).toFixed(2)} ${(-r * Math.cos(rad(d))).toFixed(2)}`
  return svg('svg', { viewBox: '-50 -50 100 100', class: 'time' },
    svg('circle', { r: 47, fill: '#f4ead2', stroke: '#a87b2c', 'stroke-width': 5 }),
    svg('path', { d: `M0 0L${p(41, a - step / 2)}A41 41 0 0 1 ${p(41, a + step / 2)}Z`, fill: '#ffb52e' }),
    svg('path', { d: Array.from({ length: sectors }, (_, i) => `M${p(41, i * step)}L${p(sectors > 12 && i % 2 ? 37 : 32, i * step)}`).join(''), stroke: '#1f2a55', 'stroke-width': 2.4 }),
    svg('path', { d: `M${p(9, a + 180)}L${p(5, a + 90)}L${p(36, a)}L${p(5, a - 90)}Z`, fill: '#1f2a55' }), svg('circle', { r: 5, fill: '#c6973f' }))
}

interface Shown { id: string; sector: number | null; have: Level | null }
function watch(take: () => void, describe: () => ReturnType<typeof offerTip> | null) {
  const cover = h('img', { class: 'case', alt: '', draggable: 'false' }), inside = h('span', { class: 'inside' }), lid = h('span', { class: 'lid' }), name = h('span', { class: 'plate watch-name' }), up = h('span', { class: 'watch-up' })
  const el = h('button', { class: 'watch', onclick: take }, cover, lid, inside, up, name)
  let key = ''
  tip(el, describe)
  return {
    el,
    show(s: Shown | null, sectors: number) {
      const now = s ? `${s.id}|${s.sector}|${s.have}|${sectors}` : 'пусто'
      if (now === key) return
      key = now
      el.classList.toggle('empty', !s)
      if (!s) { inside.replaceChildren(); lid.replaceChildren(); name.replaceChildren('Пусто'); up.replaceChildren(); return }
      const def = buildingDef(s.id)
      cover.src = picture(def.rarity === 'gold' ? 'card-watch' : `card-watch-${def.rarity}`)
      el.dataset.metal = def.rarity
      inside.replaceChildren(thumb(s.id))
      lid.replaceChildren(...(s.sector === null ? [] : [timeDial(s.sector, sectors)]))
      name.style.setProperty('--gc', def.guild ? guildDef(def.guild).colors.main : '#3f5fa8')
      name.replaceChildren(icon(`kind-${def.kind}`), h('span', null, def.name))
      up.replaceChildren(...(s.have && s.have < 3 ? [icon(`level-${s.have + 1}`)] : []))
    },
  }
}

export function createTray(game: Game) {
  const row = h('div', { class: 'watches' }), el = h('div', { class: 'tray' })
  let list: ReturnType<typeof watch>[] = []
  const run = () => game.view.run!, have = (id: string): Level | null => {
    // Золотое улучшают поверх единственного, для прочих важен самый высокий из тех, что ещё растут.
    const levels = run().rings.flat().filter((b) => b?.id === id && b.level < 3).map((b) => b!.level)
    return levels.length ? (Math.max(...levels) as Level) : null
  }
  const full = () => run().built >= game.view.rules!.builds
  const pocketWatch = watch(() => {
    const tool = game.view.tool
    // Здание в руке кладётся в пустой карман, полный карман отдаёт своё.
    if (tool?.type === 'build' && tool.offer !== 'pocket' && !run().pocket) game.stash(tool.offer)
    else game.pick('pocket')
  }, () => (run().pocket ? offerTip(run().pocket!, { have: have(run().pocket!), pocket: true, prices: run().prices, foot: 'Клавиша 0' }) : { title: 'Карман', text: 'Возьми часы и щёлкни сюда, чтобы отложить здание. Из кармана оно встанет в любой сектор.' }))
  pocketWatch.el.classList.add('pocket')
  el.append(pocketWatch.el, row)
  return {
    el, row, silver: () => list.find((_, i) => run().offers[i]?.sector != null)?.el ?? null,
    /** Пришли новые часы: крышки открываются по очереди. */
    deal() { for (const [i, w] of list.entries()) { w.el.style.setProperty('--i', String(i)); kick(w.el, 'deal') } },
    sync(v: View) {
      const s = v.run!, sectors = s.rings[0]!.length
      if (list.length !== s.offers.length) {
        list = s.offers.map((_, i) => watch(() => game.pick(i), () => {
          const o = run().offers[i]
          return o ? offerTip(o.id, { have: have(o.id), sector: o.sector, prices: run().prices, foot: full() ? 'В этот ход строить больше нельзя.' : `Клавиша ${i + 1}` }) : null
        }))
        row.replaceChildren(...list.map((w) => w.el))
        row.dataset.n = String(list.length)
      }
      const open = v.rules!.builds > s.built && !v.playing && s.phase === 'build'
      list.forEach((w, i) => { const o = s.offers[i]; w.show(o ? { ...o, have: have(o.id) } : null, sectors); lock(w.el, !o || !open) })
      const pocket = s.setup.open.features.includes('pocket')
      pocketWatch.el.classList.toggle('none', !pocket)
      if (pocket) { pocketWatch.show(s.pocket ? { id: s.pocket, sector: null, have: have(s.pocket) } : null, sectors); lock(pocketWatch.el, !open) }
      this.tool(v)
    },
    tool(v: View) {
      const t = v.tool, held = t?.type === 'build' ? t.offer : null
      list.forEach((w, i) => w.el.classList.toggle('held', held === i))
      pocketWatch.el.classList.toggle('held', held === 'pocket')
      pocketWatch.el.classList.toggle('waiting', typeof held === 'number' && !v.run!.pocket)
    },
  }
}

// ── справа: витрина с шестернями ─────────────────────────────────────────────────────────────────────────

export function createStand(game: Game, spend: Spend) {
  const el = h('div', { class: 'stand' })
  let key = ''
  const block = (item: StandItem) => { const v = game.view, r = v.run!; return v.playing || r.phase !== 'build' ? 'Дождись конца оборота.' : r.shaft.length >= v.rules!.gearSlots ? 'На валу нет места. Сними одну шестерню.' : item.price > r.coils ? `Нужно ${coilsText(item.price)}, а в запасе ${r.coils}.` : '' }
  return {
    el,
    item: (id: string) => el.querySelector<HTMLElement>(`[data-id="${id}"] .gear`),
    sync(v: View) {
      const run = v.run!, open = run.setup.open.systems.includes('gears')
      el.classList.toggle('none', !open)
      const now = JSON.stringify([run.stand, run.coils, run.shaft.length, v.playing, run.phase, open])
      if (!open || now === key) return
      key = now
      el.dataset.n = String(run.stand.length)
      el.replaceChildren(...run.stand.map((item, i) => {
        if (item.sold) return h('div', { class: 'ware sold' })
        const why = block(item), ware = h('button', { class: 'ware', 'data-id': item.id, 'aria-disabled': String(!!why), onclick: () => { hideTip(); spend(0); game.buyGear(i) } }, gearEl(item.id), h('span', { class: `price ${item.price > run.coils ? 'dear' : ''}` }, String(item.price), icon('coil')))
        tip(ware, () => gearTip(item.id, block(item) || `Щёлкни, чтобы поставить на вал за ${coilsText(item.price)}.`))
        costs(ware, spend, () => (block(item) ? 0 : item.price))
        return ware
      }))
    },
  }
}

// ── слева: вал ───────────────────────────────────────────────────────────────────────────────────────────

export function createShaft(game: Game, spend: Spend) {
  const row = h('div', { class: 'seats' }), bin = h('div', { class: 'bin' }, icon('tool-drawer')), el = h('div', { class: 'shaft' }, h('i', { class: 'rod' }), row, bin)
  let key = '', drag: { from: number; to: number; gear: HTMLElement; x: number; y: number; moved: boolean } | null = null
  tip(bin, () => ({ title: 'Ящичек', text: 'Перетащи сюда шестерню, и она снимется с вала. Вернётся половина её цены.' }))
  const back = (slot: number) => Math.floor(({ copper: 4, silver: 6, gold: 9 } as const)[gearDef(game.view.run!.shaft[slot]!.id).rarity] / 2)
  const remove = (slot: number) => { hideTip(); spend(0); game.dropGear(slot) }

  // Шестерню тянут по валу. Бросили на место другой: она встаёт туда, бросили в ящичек: снимается.
  row.addEventListener('pointerdown', (e) => {
    const gear = (e.target as Element).closest<HTMLElement>('.gear')
    if (!gear || e.button !== 0 || game.view.playing) return
    const from = Number(gear.parentElement!.dataset.slot)
    drag = { from, to: from, gear, x: e.clientX, y: e.clientY, moved: false }
    row.setPointerCapture(e.pointerId)
  })
  row.addEventListener('pointermove', (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    if (!drag.moved) { drag.moved = true; hideTip(); el.classList.add('dragging'); drag.gear.classList.add('dragged') }
    drag.gear.style.translate = `${dx}px ${dy}px`
    const b = bin.getBoundingClientRect(), over = e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 14 && e.clientY < b.bottom + 14
    const seats = [...row.children] as HTMLElement[], n = game.view.run!.shaft.length
    drag.to = over ? -1 : Math.min(n - 1, Math.max(0, seats.findIndex((s, i) => { const r = s.getBoundingClientRect(); return e.clientX < r.right || i === seats.length - 1 })))
    bin.classList.toggle('over', over)
    spend(over ? -back(drag.from) : 0)
    seats.forEach((s, i) => s.classList.toggle('target', i === drag!.to && i !== drag!.from))
  })
  const end = () => {
    const d = drag
    if (!d) return
    drag = null
    el.classList.remove('dragging'); d.gear.classList.remove('dragged'); d.gear.style.translate = ''; bin.classList.remove('over')
    for (const s of row.children) s.classList.remove('target')
    spend(0)
    if (!d.moved) return
    if (d.to < 0) remove(d.from)
    else game.moveGear(d.from, d.to)
  }
  row.addEventListener('pointerup', end)
  row.addEventListener('pointercancel', end)

  return {
    el,
    gear: (uid: number) => row.querySelector<HTMLElement>(`[data-uid="${uid}"]`),
    seat: (i: number) => row.children[i] as HTMLElement | undefined,
    /** Колёса идут вместе с механизмом под стеклом: полный круг за шестнадцать секунд показа, в покое шаг на каждый такт. */
    turned(angle: number) { row.style.setProperty('--turn', `${(angle * 0.714).toFixed(3)}rad`) },
    sync(v: View) {
      const run = v.run!, n = v.rules!.gearSlots, open = run.setup.open.systems.includes('gears')
      el.classList.toggle('none', !open)
      const now = JSON.stringify([run.shaft, n, open])
      if (!open || now === key) return
      key = now
      el.style.setProperty('--n', String(n))
      row.replaceChildren(...Array.from({ length: Math.max(n, run.shaft.length) }, (_, i) => {
        const g = run.shaft[i], seat = h('div', { class: 'seat', 'data-slot': String(i) }, icon('seat'))
        if (!g) { tip(seat, () => ({ title: 'Свободное место', text: 'Купи шестерню на витрине, и она встанет сюда. Шестерни работают слева направо.' })); return seat }
        const gear = gearEl(g.id, i % 2 ? 'odd' : '')
        gear.dataset.uid = String(g.uid)
        gear.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); if (!game.view.playing) remove(i) })
        tip(gear, () => (drag?.moved ? null : gearTip(g.id, `Перетащи, чтобы поменять порядок. Правая кнопка снимает и возвращает ${coilsText(back(i))}.`)))
        seat.append(gear)
        return seat
      }))
    },
  }
}

// ── справа снизу: заводной ключ, прогноз, скорость ───────────────────────────────────────────────────────

export function createKey(game: Game, open: { pause(): void; book(): void; wind(): void }) {
  const wings = h('img', { class: 'key-wings', src: picture('key'), alt: '', draggable: 'false' }), word = h('span', { class: 'plate key-word' })
  const key = h('button', { class: 'key', 'aria-label': 'Завести ключ', onclick: open.wind }, h('img', { class: 'key-plate', src: picture('key-plate'), alt: '', draggable: 'false' }), wings, word)
  const title = h('span', { class: 'fc-title' }), coins = h('b', null), diff = h('span', { class: 'fc-diff' }), chime = h('b', null), chimeDiff = h('span', { class: 'fc-diff' }), lost = h('div', { class: 'fc-lost' })
  const board = h('div', { class: 'framed forecast' }, title, h('div', { class: 'fc-row' }, icon('coin'), coins, diff), h('div', { class: 'fc-row small' }, icon('chime'), chime, chimeDiff), lost)
  const speeds = ([1, 2, 4] as const).map((n) => { const b = h('button', { class: 'speed', onclick: () => set({ speed: n }) }, `×${n}`); tip(b, () => ({ title: 'Скорость показа', text: n === 1 ? 'Стрелка идёт не спеша.' : `Стрелка идёт в ${n} раза быстрее.`, foot: 'Клавиша F' })); return b })
  onSettings((s) => speeds.forEach((b, i) => b.classList.toggle('on', s.speed === [1, 2, 4][i])))
  const pace = h('div', { class: 'speeds' }, speeds)
  const book = h('button', { class: 'tool', 'data-sound': 'open', onclick: open.book }, icon('tool-book')), pause = h('button', { class: 'tool', 'data-sound': 'open', onclick: open.pause }, icon('tool-pause'))
  tip(book, () => ({ title: 'Справочник', text: 'Здесь записано всё, что ты уже видел.', foot: 'Клавиша H' }))
  tip(pause, () => ({ title: 'Пауза и настройки', foot: 'Клавиша Esc' }))
  tip(key, () => (game.view.playing ? { title: 'Пропустить показ', foot: 'Пробел' } : { title: 'Завести ключ', text: game.view.run!.built ? 'Стрелка пойдёт по кругу и запустит здания.' : `Стрелка пойдёт по кругу. В этот ход ты ещё ничего не поставил: за пропуск стройки дают ${coilsText(game.view.rules!.idleCoils)}.`, foot: 'Пробел' }))
  tip(board, () => ({ title: 'Прогноз оборота', text: 'Столько монет придёт, если завести ключ сейчас. Ниже звон к полудню и товар, который не успеет продаться.', foot: 'Зажми Tab, и увидишь порядок зданий и путь товара' }))

  function show(f: Forecast | null, was: Forecast | null) {
    const hidden = !!f?.hidden
    title.textContent = 'Оборот принесёт'
    coins.textContent = hidden ? '?' : num(f?.coins ?? 0)
    chime.textContent = hidden ? '?' : chimeText(f?.chime ?? 1)
    const d = f && was && !hidden ? f.coins - was.coins : 0, c = f && was && !hidden ? Math.round((f.chime - was.chime) * 100) / 100 : 0
    diff.textContent = d ? signed(d) : ''; diff.classList.toggle('bad', d < 0)
    chimeDiff.textContent = c ? (c > 0 ? '+' : '−') + chimeText(Math.abs(c)).slice(1) : ''; chimeDiff.classList.toggle('bad', c < 0)
    const wasted = f && !hidden && Object.values(f.wasted).some(Boolean)
    lost.replaceChildren(...(wasted ? ['Пропадёт', goodsRow(f.wasted)] : []))
  }
  return {
    el: h('div', { class: 'corner br' }, board, h('div', { class: 'levers' }, pace, h('div', { class: 'pair' }, book, pause)), key), key, board, pace, book,
    show,
    /** Во время показа табличка считает то, что уже собрано. */
    earned(total: number, chimeNow: number) { title.textContent = 'Собрано за оборот'; coins.textContent = num(total); chime.textContent = chimeText(chimeNow); diff.textContent = chimeDiff.textContent = ''; lost.replaceChildren() },
    turning(on: boolean) {
      word.textContent = on ? 'Пропустить' : 'Завести'
      if (on === key.classList.contains('turning')) return
      key.classList.toggle('turning', on)
      // На показе крылья ведёт механизм. После показа они сразу встают на место, без раскрутки назад.
      wings.style.transition = 'none'
      if (!on) requestAnimationFrame(() => requestAnimationFrame(() => { if (!key.classList.contains('turning')) wings.style.transition = '' }))
    },
    turned(angle: number) { if (key.classList.contains('turning')) wings.style.setProperty('--turn', `${((angle * 4.76) % (Math.PI * 2)).toFixed(3)}rad`) },
    /** Строить больше нечего: ключ зовёт к себе. */
    sync(v: View) { key.classList.toggle('ready', !v.playing && v.run!.phase === 'build' && v.run!.built >= v.rules!.builds); this.turning(v.playing); if (!v.playing) show(v.forecast, null) },
  }
}
