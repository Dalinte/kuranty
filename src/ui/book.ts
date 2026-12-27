// Справочник: раскрытая книга. Слева всё, что игрок уже видел, справа страница выбранного. О том, что ещё не встречалось, книга молчит.
import type { Game } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import * as content from '../content/index.ts'
import type { GuildId, Level } from '../core/types.ts'
import { h, plural } from './dom.ts'
import { knownTo, traits } from './card.ts'
import { buildingText, gearText, hourText, masterText, signText } from './info.ts'
import { gearEl, goodsRow, icon, metalName, thumb } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, tip } from './tip.ts'

interface Entry { id: string; name: string; pic: () => Node; page: () => (Node | false)[]; /** Подзаголовок, под которым запись стоит в списке. */ group?: string }
interface Chapter { name: string; pic: string; list: Entry[] }

export function openBook(game: Game, screens: Screens) {
  const { seen, systems } = game.view.profile, para = (text: string, cls = '') => h('p', { class: cls }, rich(text)), known = content.buildings.filter((b) => seen.buildings.includes(b.id) && !b.token)
  // Товар и слово знакомы, если о них говорило хотя бы одно встреченное здание.
  const effects = JSON.stringify(known.map((b) => b.effects)), told = known.map((b) => buildingText(b.id, 1) + masterText(b.id)).join() + (systems.includes('coils') ? '[[виток' : '')
  const met = new Set(content.goods.filter((g) => effects.includes(`"${g.id}"`)).map((g) => g.id))
  const groups: [GuildId | null, string][] = [[null, 'Общие'], ...content.guilds.map((g): [GuildId, string] => [g.id, g.name])]
  const all: Chapter[] = [
    { name: 'Здания', pic: 'kind-house', list: groups.flatMap(([guild, group]) => known.filter((b) => b.guild === guild).map((b): Entry => ({
      id: b.id, name: b.name, group, pic: () => thumb(b.id),
      page: () => [traits(b.id, knownTo(game.view)), ...([1, 2, 3] as Level[]).map((n) => h('div', { class: 'level-line' }, icon(`level-${n}`), para(n === 3 ? `${buildingText(b.id, 3)} ${masterText(b.id)}` : buildingText(b.id, n))))],
    }))) },
    { name: 'Шестерни', pic: 'reward-gear', list: (['copper', 'silver', 'gold'] as const).flatMap((metal) => content.gears.filter((g) => g.rarity === metal && seen.gears.includes(g.id)).map((g): Entry => ({
      id: g.id, name: g.name, group: metalName[metal], pic: () => gearEl(g.id), page: () => [h('div', { class: 'traits' }, h('span', { class: `metal ${metal}` }, metalName[metal])), para(gearText(g.id))],
    }))) },
    { name: 'Знаки', pic: 'sign-double', list: content.signs.filter((s) => seen.signs.includes(s.id)).map((s) => ({ id: s.id, name: s.name, pic: () => icon(`sign-${s.id}`), page: () => [para(signText(s.id))] })) },
    { name: 'Особые раунды', pic: 'hour-cuckoo', list: content.hourRules.filter((r) => seen.hourRules.includes(r.id)).map((r) => ({ id: r.id, name: r.name, pic: () => icon(`hour-${r.id}`), page: () => [para(hourText(r.id))] })) },
    { name: 'Товары', pic: 'basket-full', list: content.goods.filter((g) => met.has(g.id)).map((g) => ({ id: g.id, name: g.name, pic: () => icon(g.id), page: () => [h('div', { class: 'facts' }, h('span', null, icon('coin'), `${g.price} за штуку`)), g.next && met.has(g.next) ? h('div', { class: 'facts' }, h('span', null, 'На ступень выше: ', goodsRow({ [g.next]: 1 }))) : false, g.raw ? para('Это сырьё: растёт, ловится или собирается.') : false] })) },
    { name: 'Слова', pic: 'chime', list: Object.entries(content.terms).filter(([word]) => told.includes(`[[${word}`)).map(([, t]) => ({ id: t.title, name: t.title, pic: () => icon({ 'Звон': 'chime', 'Запуск': 'launch', 'Соседи': 'link', 'Рост': 'growth', 'Манёвр': 'guild-clockmakers', 'Витки': 'coil' }[t.title] ?? 'medallion'), page: () => [para(t.text)] })) },
  ], chapters = all.filter((c) => c.list.length)
  let chapter = chapters[0]!, entry = chapter.list[0]!
  const left = h('div', { class: 'book-left' }), right = h('div', { class: 'book-right' })
  const marks = chapters.map((c) => h('button', { class: 'mark', 'data-sound': 'page', onclick: () => { chapter = c; entry = c.list[0]!; draw() } }, icon(c.pic), h('span', null, c.name)))
  const node: HTMLElement = h('div', { class: 'book' }, h('div', { class: 'book-body' }, h('div', { class: 'marks' }, marks), left, right), h('button', { class: 'book-close', 'data-sound': 'close', 'aria-label': 'Закрыть справочник', onclick: () => screens.close(node) }, icon('close')))

  function page() {
    right.replaceChildren(h('div', { class: 'book-pic' }, entry.pic()), h('h3', null, entry.name), ...entry.page().filter((x) => x !== false))
  }
  function draw() {
    marks.forEach((m, i) => m.classList.toggle('on', chapters[i] === chapter))
    const n = chapter.list.length, names = [...new Set(chapter.list.map((e) => e.group ?? ''))]
    const list: HTMLElement = h('div', { class: `book-list ${names.length > 1 ? 'grouped' : ''}` }, names.map((g) => [g && h('h4', null, g), h('div', { class: 'book-grid' }, chapter.list.filter((e) => (e.group ?? '') === g).map((e) => {
        const b = h('button', { class: `leaf ${e === entry ? 'on' : ''}`, 'aria-label': e.name, 'data-sound': 'page', onclick: () => { entry = e; left.querySelector('.leaf.on')?.classList.remove('on'); b.classList.add('on'); page() } }, e.pic())
        tip(b, () => ({ title: e.name }))
        return b
      }))]))
    const jump = (i: number) => list.querySelectorAll('h4')[i]?.scrollIntoView({ behavior: settings.calm ? 'auto' : 'smooth', block: 'start' })
    const seals = chapter !== chapters[0] || names.length < 2 ? [] : [h('div', { class: 'book-seals' }, groups.filter(([, name]) => names.includes(name)).map(([guild, name], i) => { const b = h('button', { 'data-sound': 'page', 'aria-label': name, onclick: () => jump(i) }, icon(guild ? `guild-${guild}` : 'kind-house')); tip(b, () => ({ title: name })); return b }))]
    left.replaceChildren(h('h3', null, chapter.name), h('small', { class: 'book-count' }, `${n} ${plural(n, 'запись', 'записи', 'записей')}`),
      ...seals, list)
    const more = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 6)
    list.addEventListener('scroll', more, { passive: true })
    requestAnimationFrame(more)
    page()
  }
  draw()
  screens.show(node)
}
