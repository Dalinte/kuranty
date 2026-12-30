// Поворот города руками интерфейса: две кнопки у обода и рука обучения. Сам город крутит сцена.
import type { Dial, Game, View } from '../app/contract.ts'
import { svg } from './cog.ts'
import { h } from './dom.ts'
import { over } from './fly.ts'
import { tip, type Place } from './tip.ts'

/** Круговая стрелка. way: 1 по ходу стрелки часов. */
const arrow = (way: 1 | -1) => svg('svg', { viewBox: '-24 -24 48 48', 'aria-hidden': 'true' }, svg('g', { transform: way < 0 ? 'scale(-1 1)' : '' }, svg('path', { d: 'M-11.500 9.600A15 15 0 1 1 13 7.500', fill: 'none', 'stroke-width': 6, 'stroke-linecap': 'round' }), svg('path', { d: 'M20.500 3L12.500 17.500L4 4.500Z', class: 'tip-of' })))

export function createTurner(game: Game, dial: Dial) {
  const button = (way: 1 | -1) => {
    const b = h('button', { class: `twist ${way < 0 ? 'left' : 'right'}`, 'aria-label': way < 0 ? 'Повернуть город против часовой стрелки' : 'Повернуть город по часовой стрелке', onclick: () => game.nudge(way) }, arrow(way))
    tip(b, () => ({ title: 'Повернуть город', text: game.view.rules?.frozen ? 'Город примёрз: в этом раунде его не повернуть.' : 'Город можно и тянуть мышью. Стрелка всегда начинает сверху, поэтому порядок зданий изменится.' }))
    return b
  }
  const left = button(-1), right = button(1), el = h('div', { class: 'turner' }, left, right)
  /** Кнопки стоят у обода часов, а часы на разных экранах стоят по-разному. */
  function seat() { for (const [b, way] of [[left, -1], [right, 1]] as const) { const p = dial.place({ side: way }); if (p) { b.style.left = `${Math.round(p.x)}px`; b.style.top = `${Math.round(p.y)}px` } } }
  let seated = ''
  addEventListener('resize', () => { seated = '' })
  return {
    el, seat,
    sync(v: View) {
      const run = v.run!, on = !!run.arch && run.phase === 'build'
      el.classList.toggle('on', on)
      for (const b of [left, right]) b.setAttribute('aria-disabled', String(!v.turns))
      const now = `${innerWidth} ${innerHeight} ${run.setup.tower}`
      if (on && now !== seated) { seated = now; seat() }
    },
  }
}

/** Рука обучения: белая перчатка с манжетой. Раскрытая ждёт, сжатая тянет. */
const finger = (x: number, y: number, low: number) => svg('rect', { x, y, width: 9.4, height: low - y, rx: 4.7 })
export const mitten = (held: boolean) => svg('svg', { viewBox: '0 0 64 68', class: held ? 'shut' : 'open' },
  svg('g', { fill: '#fff8ea', stroke: '#1b2450', 'stroke-width': 3, 'stroke-linejoin': 'round' },
    ...(held ? [19, 28, 37, 46].map((x, i) => finger(x, [21, 18, 19, 23][i]!, 40)) : [19, 28, 37, 46].map((x, i) => finger(x, [8, 3, 6, 14][i]!, 40))),
    svg('path', { d: held ? 'M19 32H55.400V42Q55 55 43 55H33Q25 55 20 47L13 38Q11 33 15 31Q18 30 19 32Z' : 'M19 34H55.400V42Q55 55 43 55H33Q25 55 20 47L9 34Q6 29 10 27Q14 25 17 29L19 32Z' }),
    svg('rect', { x: 27, y: 53, width: 22, height: 11, rx: 3, fill: '#d6a84c' })))
const glove = h('div', { class: 'glove' }, mitten(false), mitten(true))
export function hand(at: Place | null, held = false) {
  if (!at) { glove.classList.remove('on'); return }
  if (!glove.isConnected) over.append(glove)
  glove.classList.add('on'); glove.classList.toggle('held', held)
  glove.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px)`
}
