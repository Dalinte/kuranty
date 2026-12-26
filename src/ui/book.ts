// Справочник: раскрытая книга. Слева всё, что бывает в игре, открытое цветом и закрытое силуэтом, справа страница выбранного.
import type { Game } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import * as content from '../content/index.ts'
import type { GuildId, Level } from '../core/types.ts'
import { h, plural } from './dom.ts'
import { buildingText, gearText, hourText, masterText, signText, traits } from './info.ts'
import { gearEl, goodsRow, icon, metalName, thumb } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, tip } from './tip.ts'

interface Entry { id: string; name: string; seen: boolean; pic: () => Node; /** Силуэт закрытого, если картинка целиком у всех одинаковая. */ shape?: () => Node; page: () => (Node | false)[]; /** Подзаголовок, под которым запись стоит в списке. */ group?: string }
interface Chapter { name: string; pic: string; list: Entry[] }

export function openBook(game: Game, screens: Screens) {
  const { seen } = game.view.profile, para = (text: string, cls = '') => h('p', { class: cls }, rich(text))
  const groups: [GuildId | null, string][] = [[null, 'Общие'], ...content.guilds.map((g): [GuildId, string] => [g.id, g.name])]
  const chapters: Chapter[] = [
    { name: 'Здания', pic: 'kind-house', list: groups.flatMap(([guild, group]) => content.buildings.filter((b) => b.guild === guild && !b.token).map((b): Entry => ({
      id: b.id, name: b.name, group, seen: seen.buildings.includes(b.id), pic: () => thumb(b.id),
      page: () => [traits(b.id), ...([1, 2, 3] as Level[]).map((n) => h('div', { class: 'level-line' }, icon(`level-${n}`), para(n === 3 ? `${buildingText(b.id, 3)} ${masterText(b.id)}` : buildingText(b.id, n))))],
    }))) },
    { name: 'Шестерни', pic: 'reward-gear', list: (['copper', 'silver', 'gold'] as const).flatMap((metal) => content.gears.filter((g) => g.rarity === metal).map((g): Entry => ({
      id: g.id, name: g.name, group: metalName[metal], seen: seen.gears.includes(g.id), pic: () => gearEl(g.id), shape: () => icon(`gear-${g.id}`), page: () => [h('div', { class: 'traits' }, h('span', { class: `metal ${metal}` }, metalName[metal])), para(gearText(g.id))],
    }))) },
    { name: 'Знаки', pic: 'sign-double', list: content.signs.map((s) => ({ id: s.id, name: s.name, seen: seen.signs.includes(s.id), pic: () => icon(`sign-${s.id}`), page: () => [para(signText(s.id))] })) },
    { name: 'Особые часы', pic: 'hour-cuckoo', list: content.hourRules.map((r) => ({ id: r.id, name: r.name, seen: seen.hourRules.includes(r.id), pic: () => icon(`hour-${r.id}`), page: () => [para(hourText(r.id))] })) },
    { name: 'Товары', pic: 'basket-full', list: content.goods.map((g) => ({ id: g.id, name: g.name, seen: true, pic: () => icon(g.id), page: () => [h('div', { class: 'facts' }, h('span', null, icon('coin'), `${g.price} за штуку`)), g.next ? h('div', { class: 'facts' }, h('span', null, 'На ступень выше: ', goodsRow({ [g.next]: 1 }))) : false, g.raw ? para('Это сырьё: растёт, ловится или собирается.') : false] })) },
    { name: 'Слова', pic: 'chime', list: Object.values(content.terms).map((t) => ({ id: t.title, name: t.title, seen: true, pic: () => icon({ 'Звон': 'chime', 'Запуск': 'reward-spring', 'Соседи': 'kind-house', 'Рост': 'growth', 'Манёвр': 'guild-clockmakers', 'Витки': 'coil' }[t.title] ?? 'medallion'), page: () => [para(t.text)] })) },
  ]
  let chapter = chapters[0]!, entry = chapter.list.find((e) => e.seen) ?? chapter.list[0]!
  const left = h('div', { class: 'book-left' }), right = h('div', { class: 'book-right' })
  const marks = chapters.map((c) => h('button', { class: 'mark', 'data-sound': 'page', onclick: () => { chapter = c; entry = c.list.find((e) => e.seen) ?? c.list[0]!; draw() } }, icon(c.pic), h('span', null, c.name)))
  const node: HTMLElement = h('div', { class: 'book' }, h('div', { class: 'book-body' }, h('div', { class: 'marks' }, marks), left, right), h('button', { class: 'book-close', 'data-sound': 'close', 'aria-label': 'Закрыть справочник', onclick: () => screens.close(node) }, icon('close')))

  function page() {
    right.replaceChildren(...(entry.seen
      ? [h('div', { class: 'book-pic' }, entry.pic()), h('h3', null, entry.name), ...entry.page().filter((x) => x !== false)]
      : [h('div', { class: 'book-pic unknown' }, (entry.shape ?? entry.pic)()), h('h3', null, 'Пока не встречалось'), h('p', null, 'Увидишь в забеге, и страница заполнится.')]))
  }
  function draw() {
    marks.forEach((m, i) => m.classList.toggle('on', chapters[i] === chapter))
    const known = chapter.list.filter((e) => e.seen).length, names = [...new Set(chapter.list.map((e) => e.group ?? ''))]
    const list: HTMLElement = h('div', { class: `book-list ${names.length > 1 ? 'grouped' : ''}` }, names.map((g) => [g && h('h4', null, g), h('div', { class: 'book-grid' }, chapter.list.filter((e) => (e.group ?? '') === g).map((e) => {
        const b = h('button', { class: `leaf ${e.seen ? '' : 'unknown'} ${e === entry ? 'on' : ''}`, 'aria-label': e.seen ? e.name : 'Неизвестно', 'data-sound': 'page', onclick: () => { entry = e; left.querySelector('.leaf.on')?.classList.remove('on'); b.classList.add('on'); page() } }, e.seen ? e.pic() : (e.shape ?? e.pic)())
        tip(b, () => (e.seen ? { title: e.name } : null))
        return b
      }))]))
    const jump = (i: number) => list.querySelectorAll('h4')[i]?.scrollIntoView({ behavior: settings.calm ? 'auto' : 'smooth', block: 'start' })
    const seals = chapter !== chapters[0] ? [] : [h('div', { class: 'book-seals' }, groups.map(([guild, name], i) => { const b = h('button', { 'data-sound': 'page', 'aria-label': name, onclick: () => jump(i) }, icon(guild ? `guild-${guild}` : 'kind-house')); tip(b, () => ({ title: name })); return b }))]
    left.replaceChildren(h('h3', null, chapter.name), known < chapter.list.length ? h('small', { class: 'book-count' }, `Открыто ${known} из ${chapter.list.length}`) : h('small', { class: 'book-count' }, `${known} ${plural(known, 'запись', 'записи', 'записей')}`),
      ...seals, list)
    const more = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 6)
    list.addEventListener('scroll', more, { passive: true })
    requestAnimationFrame(more)
    page()
  }
  draw()
  screens.show(node)
}
