// Приборы вокруг циферблата. sync приводит прибор к состоянию, остальное ему сообщает hud.ts по событиям журнала.
import type { Game, View } from '../app/contract.ts'
import { onSettings, paceName, set } from '../app/settings.ts'
import { school } from '../content/guide.ts'
import type { Level, StandItem } from '../core/types.ts'
import { svg } from './cog.ts'
import { h } from './dom.ts'
import { rectOf } from './fly.ts'
import { glyphRow } from './glyph.ts'
import { knownTo, offerTip, standing, type Known } from './card.ts'
import { gearTip } from './info.ts'
import { buildingDef, coilsText, cost, gearEl, guildDef, icon, kick, pace, picture, thumb } from './kit.ts'
import { hideTip, tip, type Place } from './tip.ts'
import { tradeIn } from '../core/run.ts'

/** Показать на пружине, сколько витков потратит действие под мышью. */
export type Spend = (coils: number) => void
const costs = (el: HTMLElement, spend: Spend, price: () => number) => {
  el.addEventListener('pointerenter', () => spend(price()))
  el.addEventListener('pointerleave', () => spend(0))
}
/** Недоступное остаётся на месте и объясняет причину подсказкой, поэтому не disabled. */
const lock = (el: HTMLElement, on: boolean) => el.setAttribute('aria-disabled', String(on))

// ── слева снизу: пружина и инструменты ───────────────────────────────────────────────────────────────────

export function createSpring() {
  const face = svg('svg', { viewBox: '-100 -100 200 200', class: 'coils' }), number = h('b', null), of = h('span', null)
  face.append(svg('defs', {}, ...([['on', '#ffd9b0', '#e58b4a', '#8a431b'], ['spend', '#ffffff', '#ff8f7a', '#c21f4b'], ['gain', '#ffffff', '#c9f08a', '#6fa53a']] as const).map(([id, a, b, c]) =>
    svg('linearGradient', { id: `coil-${id}`, gradientUnits: 'userSpaceOnUse', x1: -50, y1: -50, x2: 50, y2: 50 }, svg('stop', { offset: '.1', 'stop-color': a }), svg('stop', { offset: '.5', 'stop-color': b }), svg('stop', { offset: '.95', 'stop-color': c })))))
  const badge = h('div', { class: 'plate coil-num' }, number, of), el = h('div', { class: 'spring' }, face, badge)
  let turns: SVGElement[] = [], have = 0, max = 10, plan = 0, gears = false
  tip(el, () => ({ title: 'Пружина', text: `В запасе ${coilsText(have)}${have > max ? `. Лишние не пропадут, а новые придут, когда останется меньше ${max}` : ` из ${max}`}. За витки ты обновляешь поднос${gears ? ', сносишь здания и покупаешь шестерни' : ' и сносишь здания'}. Каждый ход прибавляются новые.` }))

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
    // Награда за досрочный конец раунда кладёт витки сверх запаса: «14 из 10» выглядело бы ошибкой.
    of.textContent = have > max ? '' : `из ${max}`
    el.classList.toggle('planning', plan > 0); el.classList.toggle('short', after < 0); el.classList.toggle('winding', plan < 0)
  }
  return {
    el,
    /** Больше нуля: столько уйдёт. Меньше нуля: столько прибавится. */
    spend: ((n) => { if (n !== plan) { plan = n; paint() } }) as Spend,
    coils(n: number) { if (n > have) kick(el, 'wound'); have = n; paint() },
    sync(v: View) { have = v.run!.coils; max = v.rules!.coilsMax; gears = v.run!.setup.open.systems.includes('gears'); paint() },
  }
}

/** word: имя на самой кнопке. Обновление искали и не узнали, поэтому оно подписано. */
interface Tool { name: string; icon: string; title: string; text: string; act(): void; word?: string }
/** Цена красная, когда витков не хватает. */
const priced = (coils: number, have: number) => { const el = cost(coils); el.classList.toggle('dear', coils > have); return el }
export function createTools(game: Game, spend: Spend) {
  function tool(t: Tool) {
    const price = h('span', { class: 'tool-cost' }), el = h('button', { class: `tool ${t.name}`, onclick: () => t.act() }, icon(t.icon), t.word ? h('span', { class: 'tool-word' }, t.word, price) : price)
    let coils = 0, why = ''
    tip(el, () => ({ title: t.title, text: why || t.text }))
    costs(el, spend, () => (el.getAttribute('aria-disabled') === 'true' ? 0 : coils))
    return { el, set(n: number | null, reason = '') { coils = n ?? 0; why = reason; lock(el, !!reason); price.replaceChildren(...(n === null ? [] : [priced(n, game.view.run!.coils)])) } }
  }
  const refresh = tool({ name: 'refresh', icon: 'tool-refresh', word: 'Обновить', title: 'Обновить здания', text: 'На поднос придут другие здания. Каждое следующее обновление за ход дороже на 1 виток.', act: () => game.refresh() })
  const hammer = tool({ name: 'hammer', icon: 'tool-hammer', title: 'Снести здание', text: 'Возьми молоток и щёлкни здание. Участок сразу освободится.', act: () => game.demolishMode() })
  const master = tool({ name: 'hire', icon: 'reward-master', title: 'Позвать мастера', text: 'Щёлкни здание, и мастер поднимет его уровень. Каждый следующий мастер дороже на 1 виток, максимум 10.', act: () => game.hireMode() })
  master.el.classList.add('none')
  const undo = tool({ name: 'undo', icon: 'tool-undo', title: 'Отменить действие', text: 'Возвращает последнее действие этого хода.', act: () => game.undo() })
  return {
    el: h('div', { class: 'tools' }, refresh.el, hammer.el, master.el, undo.el), refresh: refresh.el, hammer: hammer.el, master: master.el, undo: undo.el,
    sync(v: View) {
      const run = v.run!, r = v.rules!, busy = v.playing || run.phase !== 'build', price = run.refreshes < r.freeRefreshes ? 0 : r.refreshCost + run.refreshes - r.freeRefreshes
      refresh.set(price, busy ? 'Дождись конца хода.' : run.built >= r.builds ? 'В этот ход ты уже построил, новые здания придут сами.' : price > run.coils ? `Нужно ${coilsText(price)}, а в запасе ${run.coils}.` : '')
      hammer.set(r.demolishCost, busy ? 'Дождись конца хода.' : r.demolishCost > run.coils ? `Нужно ${coilsText(r.demolishCost)}, а в запасе ${run.coils}.` : '')
      hammer.el.classList.toggle('held', v.tool?.type === 'demolish')
      // Мастер приходит в середине забега: до этого часа кнопки нет.
      const fee = r.masterCost, came = fee > 0 && master.el.classList.contains('none')
      master.el.classList.toggle('none', !fee)
      if (came) kick(master.el, 'arrives')
      master.set(fee, busy ? 'Дождись конца хода.' : fee > run.coils ? `Нужно ${coilsText(fee)}, а в запасе ${run.coils}.` : '')
      master.el.classList.toggle('held', v.tool?.type === 'master' && !v.choice)
      undo.set(null, v.canUndo ? '' : 'Пока нечего отменять. Обновление и запуск стрелки отменить нельзя.')
    },
  }
}

// ── снизу: поднос с карманными часами ────────────────────────────────────────────────────────────────────

/** Крышка серебряных и золотых часов: маленький циферблат, на котором стрелка смотрит на свой сектор. */
export function timeDial(sector: number, sectors: number) {
  const step = 360 / sectors, a = (sector + 0.5) * step, rad = (d: number) => (d * Math.PI) / 180, p = (r: number, d: number) => `${(r * Math.sin(rad(d))).toFixed(2)} ${(-r * Math.cos(rad(d))).toFixed(2)}`
  return svg('svg', { viewBox: '-50 -50 100 100', class: 'time' },
    svg('circle', { r: 47, fill: '#f4ead2', stroke: '#a87b2c', 'stroke-width': 5 }),
    svg('path', { d: `M0 0L${p(41, a - step / 2)}A41 41 0 0 1 ${p(41, a + step / 2)}Z`, fill: '#ffb52e' }),
    svg('path', { d: Array.from({ length: sectors }, (_, i) => `M${p(41, i * step)}L${p(sectors > 12 && i % 2 ? 37 : 32, i * step)}`).join(''), stroke: '#1f2a55', 'stroke-width': 2.4 }),
    svg('path', { d: `M${p(9, a + 180)}L${p(5, a + 90)}L${p(36, a)}L${p(5, a - 90)}Z`, fill: '#1f2a55' }), svg('circle', { r: 5, fill: '#c6973f' }))
}

interface Shown { id: string; sector: number | null; have: Level | null; /** Игрок видит это здание впервые. */ fresh?: boolean; knows: Known }
/** look: мышь смотрит на часы, здание которых улучшит стоящее в городе, или ушла с них. */
function watch(take: () => void, describe: () => ReturnType<typeof offerTip> | null, look: (id: string | null) => void) {
  const cover = h('img', { class: 'case', src: picture('card-watch-copper'), alt: '', draggable: 'false' }), inside = h('span', { class: 'inside' }), lid = h('span', { class: 'lid' }), name = h('span', { class: 'plate watch-name' }, 'Пусто'), up = h('span', { class: 'watch-up none' }), tape = h('span', { class: 'tape' }, 'Новое')
  const el = h('button', { class: 'watch', onclick: take }, cover, lid, inside, up, name, tape)
  let key = '', better: string | null = null, over = false
  tip(el, describe)
  el.addEventListener('pointerenter', () => { over = true; look(better) })
  el.addEventListener('pointerleave', () => { over = false; look(null) })
  return {
    el,
    show(s: Shown | null, sectors: number) {
      const now = s ? `${s.id}|${s.sector}|${s.have}|${s.fresh}|${sectors}|${JSON.stringify(s.knows)}` : 'пусто'
      if (now === key) return
      key = now
      better = s?.have && s.have < 3 ? s.id : null
      // Часы под мышью сменились, а сама она не двигалась.
      if (over) look(better)
      el.classList.toggle('empty', !s); el.classList.toggle('fresh', !!s?.fresh); tape.classList.toggle('none', !s?.fresh)
      up.classList.toggle('none', !better)
      if (!s) { inside.replaceChildren(); lid.replaceChildren(); name.replaceChildren('Пусто'); return }
      const def = buildingDef(s.id)
      cover.src = picture(def.rarity === 'gold' ? 'card-watch' : `card-watch-${def.rarity}`)
      el.dataset.metal = def.rarity
      inside.replaceChildren(thumb(s.id))
      lid.replaceChildren(...(s.sector === null ? [] : [timeDial(s.sector, sectors)]))
      name.style.setProperty('--gc', def.guild ? guildDef(def.guild).colors.main : '#3f5fa8')
      const does = glyphRow(s.id, 1, s.knows.growth, true)
      name.replaceChildren(h('span', { class: 'watch-title' }, s.knows.kinds && icon(`kind-${def.kind}`), def.name), ...(does ? [does] : []))
      up.replaceChildren(...(better ? [svg('svg', { viewBox: '0 0 16 18', 'aria-hidden': 'true' }, svg('path', { d: 'M8 1L15 9H11V17H5V9H1Z' })), 'Улучшение'] : []))
    },
  }
}

/** Раунд урока, который учит уровням. */
const LEVELS = school.findIndex((r) => r.goal.kind === 'level') + 1

export function createTray(game: Game) {
  const row = h('div', { class: 'watches' }), plan = h('div', { class: 'plate builds' }), el = h('div', { class: 'tray' })
  let list: ReturnType<typeof watch>[] = []
  const run = () => game.view.run!, have = (id: string): Level | null => {
    // Пока урок не дошёл до уровней, щит на часах и слова про второй уровень только путают.
    if (run().setup.script && run().hour < LEVELS) return null
    return standing(run(), id)
  }
  const full = () => run().built >= game.view.rules!.builds
  const holder = (id: string) => list[run().offers.findIndex((o) => o?.id === id)]?.el ?? null
  const pocketWatch = watch(() => {
    const tool = game.view.tool
    // Здание в руке кладётся в пустой карман, полный карман отдаёт своё.
    if (tool?.type === 'build' && tool.offer !== 'pocket' && !run().pocket) game.stash(tool.offer)
    else game.pick('pocket')
  }, () => (run().pocket ? offerTip(run().pocket!, game.view, { have: have(run().pocket!), pocket: true, side: 'field' }) : { title: 'Карман', text: 'Возьми здание и щёлкни сюда, чтобы отложить его. Из кармана оно встанет в любой сектор.' }), game.eye)
  pocketWatch.el.classList.add('pocket')
  // Здание можно и потянуть: взяли с подноса, отпустили над участком. Отпустили мимо, оно остаётся в руке, как после щелчка.
  let drag: { offer: number | 'pocket'; x: number; y: number; on: boolean } | null = null
  el.addEventListener('pointerdown', (e) => {
    const w = (e.target as Element).closest?.('.watch'), i = list.findIndex((x) => x.el === w)
    drag = e.button || !w || w.getAttribute('aria-disabled') === 'true' ? null : i >= 0 ? { offer: i, x: e.clientX, y: e.clientY, on: false } : run().pocket ? { offer: 'pocket', x: e.clientX, y: e.clientY, on: false } : null
  })
  addEventListener('pointermove', (e) => {
    if (!drag || drag.on || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) return
    drag.on = true
    hideTip()
    const { tool } = game.view
    if (tool?.type !== 'build' || tool.offer !== drag.offer) game.pick(drag.offer)
  })
  addEventListener('pointerup', (e) => {
    const { hover, tool } = game.view, over = e.target instanceof HTMLCanvasElement
    if (drag?.on) {
      if (over && hover && tool?.type === 'build') game.clickCell(hover)
      // Щелчка не было, поэтому фокус с подноса снимаем сами: иначе пробел обвёл бы часы рамкой.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    }
    drag = null
  })
  el.append(pocketWatch.el, row, plan)
  return {
    el, row, silver: () => list.find((_, i) => run().offers[i]?.sector != null)?.el ?? null,
    /** Часы, в которых ждёт это здание: туда летит его карточка. */
    nest: (id: string): Place | null => { const el = holder(id)?.querySelector('.inside'); return el ? rectOf(el) : null },
    caught(id: string) { const el = holder(id); if (el) kick(el, 'caught') },
    /** Пришли новые часы: крышки открываются по очереди. */
    deal() { for (const [i, w] of list.entries()) { w.el.style.setProperty('--i', String(i)); kick(w.el, 'deal') } },
    sync(v: View) {
      const s = v.run!, sectors = s.rings[0]!.length, knows = knownTo(v)
      if (list.length !== s.offers.length) {
        list = s.offers.map((_, i) => watch(() => game.pick(i), () => {
          const o = run().offers[i]
          return o ? offerTip(o.id, game.view, { have: have(o.id), sector: o.sector, side: 'field', foot: full() ? 'В этот ход строить больше нельзя.' : undefined }) : null
        }, game.eye))
        row.replaceChildren(...list.map((w) => w.el))
        row.dataset.n = String(list.length)
      }
      // Сколько ещё можно поставить, видно по пустым местам. Одно здание за ход счёта не просит.
      const n = v.rules!.builds, left = Math.max(0, n - s.built), counts = n > 1 && !v.playing && s.phase === 'build' && left > 0, mark = `${n} ${left}`
      plan.classList.toggle('on', counts)
      if (counts && plan.dataset.key !== mark) {
        plan.dataset.key = mark
        plan.replaceChildren(h('span', null, s.built ? (left === 1 ? 'Поставь ещё одно' : `Поставь ещё ${left}`) : `Поставь ${n} здания`), h('span', { class: 'plots' }, Array.from({ length: n }, (_, i) => h('i', { class: i < s.built ? 'done' : '' }))))
      }
      const open = v.rules!.builds > s.built && !v.playing && s.phase === 'build'
      list.forEach((w, i) => { const o = s.offers[i]; w.show(o ? { ...o, have: have(o.id), fresh: v.fresh.has(o.id), knows } : null, sectors); lock(w.el, !o || !open) })
      const pocket = s.setup.open.features.includes('pocket')
      pocketWatch.el.classList.toggle('none', !pocket)
      if (pocket) { pocketWatch.show(s.pocket ? { id: s.pocket, sector: null, have: have(s.pocket), knows } : null, sectors); lock(pocketWatch.el, !open) }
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
  const wares = h('div', { class: 'wares' }), el = h('div', { class: 'stand away' }, wares), fee = h('span', { class: 'tool-cost' })
  let key = ''
  const price = () => game.view.rules!.refreshCost + (game.view.run!.restocks ?? 0)
  /** Та же кнопка, что у подноса, только для шестерён. */
  const renew = h('button', { class: 'tool refresh restock', onclick: () => { hideTip(); spend(0); game.restock() } }, icon('tool-refresh'), h('span', { class: 'tool-word' }, 'Обновить', fee))
  /** За приезд витрины берут одну шестерню. */
  const taken = () => game.view.run!.stand.some((x) => x.sold), ONE = 'Можно купить одну шестерню за раз.'
  const barred = () => { const v = game.view, r = v.run!; return v.playing || r.phase !== 'build' ? 'Дождись конца хода.' : price() > r.coils ? `Нужно ${coilsText(price())}, а в запасе ${r.coils}.` : '' }
  tip(renew, () => ({ title: 'Обновить шестерни', text: barred() || 'На витрину придут другие шестерни. Каждое следующее обновление за раунд дороже на 1 виток.', side: 'below' }))
  costs(renew, spend, () => (barred() ? 0 : price()))
  const only = h('div', { class: 'plate only' }, ONE)
  el.append(renew, only)
  const full = () => game.view.run!.shaft.length >= game.view.rules!.gearSlots
  /** На полном валу в зачёт идёт половина цены старой, поэтому самой дешёвой замены может хватить и тогда, когда на всю цену витков нет. */
  const least = (item: StandItem) => item.price - (full() ? Math.max(...game.view.run!.shaft.map((g) => tradeIn(g.id))) : 0)
  const block = (item: StandItem) => { const v = game.view, r = v.run!; return v.playing || r.phase !== 'build' ? 'Дождись конца хода.' : taken() ? ONE : least(item) > r.coils ? `Нужно ${coilsText(least(item))}, а в запасе ${r.coils}.` : '' }
  return {
    el,
    item: (id: string) => el.querySelector<HTMLElement>(`[data-id="${id}"] .gear`),
    /** Пришли другие шестерни. */
    deal() { el.querySelectorAll<HTMLElement>('.ware').forEach((w, i) => { w.style.setProperty('--i', String(i)); kick(w, 'deal') }) },
    sync(v: View) {
      // Витрина приезжает раз в два раунда. Пустую увозят вместе с тем, что на ней стояло: на экране она не опустеет.
      const run = v.run!, open = run.setup.open.systems.includes('gears') && run.stand.some((x) => !x.sold), held = v.tool?.type === 'gear' ? v.tool.item : -1
      el.classList.toggle('away', !open)
      const now = JSON.stringify([run.stand, run.coils, run.shaft, v.playing, run.phase, run.restocks, held])
      if (!open || now === key) return
      key = now
      wares.dataset.n = String(run.stand.length)
      // Между шестернями стоит «или»: видно, что взять можно одну.
      wares.replaceChildren(...run.stand.flatMap((item, i) => {
        const or = i ? [h('i', { class: 'or' }, taken() ? '' : 'или')] : []
        if (item.sold) return [...or, h('div', { class: 'ware sold' })]
        const why = block(item), ware = h('button', { class: `ware ${i === held ? 'held' : ''}`, 'data-id': item.id, 'aria-disabled': String(!!why), onclick: () => { hideTip(); spend(0); game.buyGear(i) } }, gearEl(item.id), taken() ? icon('lock', 'shut') : h('span', { class: `price ${least(item) > run.coils ? 'dear' : ''}` }, String(item.price), icon('coil')))
        tip(ware, () => gearTip(item.id, block(item) || (full() ? 'На валу нет места. Щёлкни, а потом выбери, какую шестерню она сменит.' : `Щёлкни, чтобы поставить на вал за ${coilsText(item.price)}.`)))
        costs(ware, spend, () => (block(item) || full() ? 0 : item.price))
        return [...or, ware]
      }))
      el.classList.toggle('bought', taken())
      fee.replaceChildren(priced(price(), run.coils))
      lock(renew, !!barred())
    },
  }
}

// ── слева: вал ───────────────────────────────────────────────────────────────────────────────────────────

export function createShaft(game: Game, spend: Spend) {
  const row = h('div', { class: 'seats' }), ask = h('div', { class: 'plate ask-swap' }, 'Щёлкни шестерню, которую сменит новая.'), el = h('div', { class: 'shaft' }, h('i', { class: 'rod' }), row, ask)
  let key = '', drag: { from: number; to: number; gear: HTMLElement; x: number; y: number; moved: boolean } | null = null
  /** Шестерня с витрины в руке: она ждёт, на чьё место встать. */
  const coming = () => { const { tool, run } = game.view; return tool?.type === 'gear' ? run!.stand[tool.item] ?? null : null }
  /** Сколько витков уйдёт, если новая сменит эту. */
  const fee = (slot: number) => { const item = coming(), old = game.view.run!.shaft[slot]; return item && old ? item.price - tradeIn(old.id) : 0 }

  // Шестерню тянут по валу: порядок решает, кто сработает раньше.
  row.addEventListener('pointerdown', (e) => {
    const gear = (e.target as Element).closest<HTMLElement>('.gear')
    if (!gear || e.button !== 0 || game.view.playing || coming()) return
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
    const seats = [...row.children] as HTMLElement[], n = game.view.run!.shaft.length
    drag.to = Math.min(n - 1, Math.max(0, seats.findIndex((s, i) => { const r = s.getBoundingClientRect(); return e.clientX < r.right || i === seats.length - 1 })))
    seats.forEach((s, i) => s.classList.toggle('target', i === drag!.to && i !== drag!.from))
  })
  const end = () => {
    const d = drag
    if (!d) return
    drag = null
    el.classList.remove('dragging'); d.gear.classList.remove('dragged'); d.gear.style.translate = ''
    for (const s of row.children) s.classList.remove('target')
    if (d.moved) game.moveGear(d.from, d.to)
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
      const swap = !!coming(), now = JSON.stringify([run.shaft, n, open, swap])
      el.classList.toggle('swapping', open && swap)
      if (!open || now === key) return
      key = now
      el.style.setProperty('--n', String(n))
      row.replaceChildren(...Array.from({ length: Math.max(n, run.shaft.length) }, (_, i) => {
        const g = run.shaft[i], seat = h('div', { class: 'seat', 'data-slot': String(i) }, icon('seat'))
        if (!g) { tip(seat, () => ({ title: 'Свободное место', text: 'Купи шестерню на витрине, и она встанет сюда. Шестерни работают слева направо.' })); return seat }
        const gear = gearEl(g.id, i % 2 ? 'odd' : '')
        gear.dataset.uid = String(g.uid)
        // Новая шестерня в руке: щелчок отдаёт ей это место.
        gear.addEventListener('click', () => { if (coming()) { hideTip(); spend(0); game.swapGear(i) } })
        tip(gear, () => (drag?.moved ? null : gearTip(g.id, coming() ? `Щёлкни, и новая шестерня встанет сюда за ${coilsText(Math.max(0, fee(i)))}: ${coilsText(tradeIn(g.id))} за старую уже в зачёте.` : 'Перетащи, чтобы поменять порядок. Шестерни работают слева направо.')))
        costs(gear, spend, () => fee(i))
        seat.append(gear)
        return seat
      }))
    },
  }
}

// ── справа снизу: заводной ключ, скорость ───────────────────────────────────────────────────────

export function createKey(game: Game, open: { pause(): void; book(): void; wind(): void }) {
  const wings = h('img', { class: 'key-wings', src: picture('key'), alt: '', draggable: 'false' }), word = h('span', { class: 'plate key-word' })
  const key = h('button', { class: 'key', 'aria-label': 'Завести ключ', onclick: open.wind }, h('img', { class: 'key-plate', src: picture('key-plate'), alt: '', draggable: 'false' }), wings, word)
  // Встряхнули один раз: оставшийся класс встряхнул бы ключ снова, когда погаснет ready.
  key.addEventListener('animationend', () => key.classList.remove('shake'))
  const speeds = ([1, 2] as const).map((n) => { const b = h('button', { class: 'speed', 'aria-label': paceName[n], onclick: () => set({ speed: n }) }, pace(n)); tip(b, () => ({ title: paceName[n], text: n === 1 ? 'Стрелка идёт не спеша: видно, кто что приносит.' : 'Стрелка идёт втрое быстрее.' })); return b })
  onSettings((s) => speeds.forEach((b, i) => b.classList.toggle('on', s.speed === i + 1)))
  const gait = h('div', { class: 'speeds' }, speeds)
  const book = h('button', { class: 'tool', 'data-sound': 'open', onclick: open.book }, icon('tool-book')), pause = h('button', { class: 'tool', 'data-sound': 'open', onclick: open.pause }, icon('tool-pause'))
  tip(book, () => ({ title: 'Справочник', text: 'Здесь всё, что есть в игре. Что ты уже видел, открыто целиком.' }))
  tip(pause, () => ({ title: 'Пауза и настройки' }))
  tip(key, () => (game.view.playing ? { title: 'Пропустить показ' } : { title: 'Завести ключ', text: ['Стрелка пойдёт по кругу и запустит здания.', !game.view.run!.built && 'В этот ход ты ещё ничего не поставил.', !game.view.run!.built && game.view.rules!.idleCoils > 0 && `За пропуск стройки дают ${coilsText(game.view.rules!.idleCoils)}.`].filter(Boolean).join(' ') }))
  return {
    el: h('div', { class: 'corner br' }, h('div', { class: 'levers' }, gait, h('div', { class: 'pair' }, book, pause)), key), key, pace: gait, book, pause,
    turning(on: boolean) {
      word.textContent = on ? 'Пропустить' : 'Завести'
      if (on === key.classList.contains('turning')) return
      key.classList.toggle('turning', on)
      // На показе крылья ведёт механизм. После показа они сразу встают на место, без раскрутки назад.
      wings.style.transition = 'none'
      if (!on) requestAnimationFrame(() => requestAnimationFrame(() => { if (!key.classList.contains('turning')) wings.style.transition = '' }))
    },
    turned(angle: number) { if (key.classList.contains('turning')) wings.style.setProperty('--turn', `${((angle * 4.76) % (Math.PI * 2)).toFixed(3)}rad`) },
    /** Строить больше нечего: ключ зовёт к себе. На первом экране урока лишнего нет, даже паузы: её открывает Esc. */
    sync(v: View) { pause.classList.toggle('none', !!v.run!.setup.script && v.run!.revolution < 2); key.classList.toggle('ready', !v.playing && v.run!.phase === 'build' && v.run!.built >= v.rules!.builds); this.turning(v.playing) },
  }
}
