// Урок на экране: цель раунда картинками и повтор раунда, который не собрался.
import type { Game, View } from '../app/contract.ts'
import { h, num } from './dom.ts'
import { again, buildingDef, icon, keepsText, kick, thumb, toward } from './kit.ts'
import type { Screens } from './screens.ts'
import { tip } from './tip.ts'

type Goal = NonNullable<View['lesson']>['goal']

/** Здания и то, как они связаны: стрелка «потом», звено «рядом», щит второго уровня. Горит то, что уже работает. */
function chain({ kind, items }: Goal) {
  return h('div', { class: `quest-row by-${kind}` }, items.flatMap(({ id, done }, i) => {
    const item = h('span', { class: `quest-item ${done ? 'done' : ''}` }, thumb(id), kind === 'level' && icon('level-2', 'quest-star'))
    tip(item, () => ({ title: buildingDef(id).name }))
    return [i > 0 && h('span', { class: `quest-link ${done && items[i - 1]!.done ? 'done' : ''}` }, kind === 'near' ? icon('link') : toward()), item]
  }))
}

/** Цель висит на цепочках в левом верхнем углу: город под ней не прячется. */
export function createQuest() {
  const el = h('div', { class: 'quest' })
  let key = '', was = 0
  return {
    el,
    sync({ lesson, playing }: View) {
      // На показе звенья не пересчитываются: табличка остаётся, какой была.
      if (playing) return
      el.classList.toggle('on', !!lesson)
      if (!lesson) return
      const now = JSON.stringify(lesson.goal), done = lesson.goal.items.filter((x) => x.done).length
      if (now === key) return
      key = now
      el.replaceChildren(chain(lesson.goal))
      el.classList.toggle('full', done === lesson.goal.items.length)
      if (done > was) for (const x of el.querySelectorAll('.quest-item.done')) kick(x, 'lights')
      was = done
    },
  }
}

/** Раунд не собран. Ничего не потеряно: тот же город ждёт с начала раунда, а карточка говорит, сколько не хватило и почему. */
export function openFailed(game: Game, screens: Screens, view: View, confirm: (title: string, text: string, yes: () => void) => void): HTMLElement {
  const retry = () => { screens.close(node); game.retry() }, stop = () => { screens.close(node); game.surrender() }
  const anew = () => confirm('Начать с первого раунда?', `Башня и гильдии останутся те же, а здания придут другие.${keepsText(game.prize())}`, () => { screens.close(node); game.anew() })
  const { coins, plan: { payment }, hour } = view.run!
  const node: HTMLElement = h('div', { class: 'novelty' }, h('div', { class: 'framed novelty-card failed' }, h('span', { class: 'tape' }, `Раунд ${hour} не собран`),
    h('h2', null, 'Не хватило ', h('b', null, num(payment - coins)), icon('coin')),
    h('div', { class: 'tube', style: { '--w': coins / payment } }, h('i', { class: 'gap' }), h('i', { class: 'fill' }), h('b', { class: 'sum' }, `${num(coins)} из ${num(payment)}`, icon('coin'))),
    view.lesson && h('div', { class: 'velvet novelty-stage' }, chain(view.lesson.goal)), h('p', { class: 'why' }, icon('lantern'), h('span', null, view.failed!.again)),
    h('button', { class: 'brass big', 'data-sound': 'key', onclick: retry }, icon('restart'), h('span', null, 'Начать с первого хода')),
    // Урок не бросают на полпути: из него выходят через паузу.
    !view.lesson && again('Начать с первого раунда', anew), !view.lesson && h('button', { class: 'link', 'data-sound': 'close', onclick: stop }, 'Закончить забег')))
  return screens.show(node, { closable: false, enter: retry })
}
