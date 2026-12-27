// Урок на экране: цель раунда картинками и повтор раунда, который не собрался.
import type { Game, View } from '../app/contract.ts'
import { h } from './dom.ts'
import { icon, image, kick, thumb, toward } from './kit.ts'
import type { Screens } from './screens.ts'

type Goal = NonNullable<View['lesson']>['goal']

/** Здания и то, как они связаны: стрелка «потом», звено «рядом», щит второго уровня. Горит то, что уже работает. */
function chain({ kind, items }: Goal) {
  return h('div', { class: `quest-row by-${kind}` }, items.flatMap(({ id, done }, i) => [
    i > 0 && h('span', { class: `quest-link ${done && items[i - 1]!.done ? 'done' : ''}` }, kind === 'near' ? icon('link') : toward()),
    h('span', { class: `quest-item ${done ? 'done' : ''}` }, thumb(id), kind === 'level' && icon('level-2', 'quest-star')),
  ]))
}

/** Цель висит под полосой раундов, пока игрок строит. На показе её нет: там смотрят на корзину. */
export function createQuest() {
  const el = h('div', { class: 'quest' })
  let key = '', was = 0
  return {
    el,
    sync({ lesson, failed }: View) {
      const on = !!lesson && !failed
      el.classList.toggle('on', on)
      if (!on) return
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

/** Раунд не собран. Ничего не потеряно: тот же город ждёт с начала раунда, а на картинке видно, какого звена не хватило. */
export function openFailed(game: Game, screens: Screens, view: View): HTMLElement {
  const again = () => { screens.close(node); game.retry() }
  const node: HTMLElement = h('div', { class: 'novelty' }, h('div', { class: 'framed novelty-card failed' },
    h('div', { class: 'novelty-head' }, h('span', { class: 'novelty-pic' }, image('icons/chest', '')), h('h2', null, 'Раунд не собран')),
    h('div', { class: 'velvet novelty-stage' }, view.lesson && chain(view.lesson.goal)), h('p', null, view.failed!.again),
    h('button', { class: 'brass big', 'data-sound': 'key', onclick: again }, h('span', null, 'Ещё раз ', h('kbd', null, 'Пробел')))))
  return screens.show(node, { closable: false, enter: again })
}
