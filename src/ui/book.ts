// Справочник: раскрытая книга. Слева всё, что бывает в игре: увиденное цветом, остальное размытым силуэтом. Справа страница выбранного.
// Это единственное место, где игра говорит о закрытом: по книге видно, сколько в ней всего.
import type { Game } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import * as content from '../content/index.ts'
import { unlocked } from '../core/profile.ts'
import type { GuildId } from '../core/types.ts'
import { h, plural } from './dom.ts'
import { deeds, knownTo, levels, phrase, traits, whereTo } from './card.ts'
import { bonusText, buildingText, gearText, hourText, masterText, signText } from './info.ts'
import { flowText, gearEl, goodsRow, icon, metalName, thumb } from './kit.ts'
import type { Screens } from './screens.ts'
import { rich, tip } from './tip.ts'

interface Entry { id: string; name: string; seen: boolean; pic: () => Node; /** Силуэт закрытого, если сама картинка у всех одинаковая. */ shape?: () => Node; page: () => (Node | false | null)[]; /** Подзаголовок, под которым запись стоит в списке. */ group?: string }
interface Chapter { name: string; pic: string; list: Entry[] }

export function openBook(game: Game, screens: Screens) {
  const { seen, systems, bonuses } = game.view.profile, open = unlocked(game.view.profile), k = knownTo(game.view), para = (text: string) => h('p', null, rich(text, undefined, true)), known = content.buildings.filter((b) => seen.buildings.includes(b.id) && !b.token)
  // Товар и слово знакомы, если о них говорило хотя бы одно встреченное здание.
  const effects = JSON.stringify(known.map((b) => b.effects)), told = known.map((b) => buildingText(b.id, 1) + masterText(b.id)).join() + (systems.includes('coils') ? '[[виток' : '')
  const met = new Set(content.goods.filter((g) => effects.includes(`"${g.id}"`)).map((g) => g.id))
  const groups: [GuildId | null, string][] = [[null, 'Общие'], ...content.guilds.map((g): [GuildId, string] => [g.id, g.name])]
  const chapters: Chapter[] = [
    { name: 'Здания', pic: 'kind-house', list: groups.flatMap(([guild, group]) => content.buildings.filter((b) => b.guild === guild && !b.token).map((b): Entry => ({
      id: b.id, name: b.name, group, seen: seen.buildings.includes(b.id), pic: () => thumb(b.id),
      page: () => [traits(b.id, k) || null, deeds(b.id, 1, k), phrase(b.id, 1, k), whereTo(b.id), levels(b.id, k), h('p', { class: 'book-master' }, h('b', null, 'Мастерство. '), rich(masterText(b.id), undefined, true))],
    }))) },
    { name: 'Шестерни', pic: 'reward-gear', list: (['copper', 'silver', 'gold'] as const).flatMap((metal) => content.gears.filter((g) => g.rarity === metal).map((g): Entry => ({
      id: g.id, name: g.name, group: metalName[metal], seen: seen.gears.includes(g.id), shape: () => icon(`gear-${g.id}`), pic: () => gearEl(g.id), page: () => [h('div', { class: 'traits' }, h('span', { class: `metal ${metal}` }, metalName[metal])), para(gearText(g.id))],
    }))) },
    { name: 'Знаки', pic: 'sign-double', list: content.signs.map((s) => ({ id: s.id, name: s.name, seen: seen.signs.includes(s.id), pic: () => icon(`sign-${s.id}`), page: () => [para(signText(s.id))] })) },
    { name: 'Бонусы арки', pic: 'launch', list: content.bonuses.map((b) => ({ id: b.id, name: b.name, seen: bonuses?.includes(b.id) ?? systems.includes('spin'), pic: () => icon(b.icon), page: () => [para(bonusText(b.id))] })) },
    { name: 'Особые раунды', pic: 'hour-cuckoo', list: content.hourRules.map((r) => ({ id: r.id, name: r.name, seen: seen.hourRules.includes(r.id), pic: () => icon(`hour-${r.id}`), page: () => [para(hourText(r.id))] })) },
    { name: 'Башни', pic: 'medallion', list: content.towers.map((t) => ({ id: t.id, name: t.name, seen: open.towers.includes(t.id), pic: () => thumb(`tower-${t.id}`), page: () => [para(t.text), h('div', { class: 'facts' }, h('span', null, flowText(t.flow))), h('div', { class: 'facts' }, h('span', null, `${t.sectors} ${plural(t.sectors, 'сектор', 'сектора', 'секторов')}, ${t.rings} кольца, ${t.payments.length} ${plural(t.payments.length, 'раунд', 'раунда', 'раундов')}`))] })) },
    { name: 'Стрелки', pic: 'pointer', list: content.hands.map((x) => ({ id: x.id, name: `${x.name} стрелка`, seen: open.hands.includes(x.id), pic: () => thumb(`hand-${x.id}`), page: () => [para(x.text)] })) },
    { name: 'Гильдии', pic: 'guild-bakers', list: content.guilds.map((g) => ({ id: g.id, name: g.name, seen: open.guilds.includes(g.id), pic: () => icon(`guild-${g.id}`), page: () => [para(g.text)] })) },
    { name: 'Товары', pic: 'basket-full', list: content.goods.map((g) => ({ id: g.id, name: g.name, seen: met.has(g.id), pic: () => icon(g.id), page: () => [h('div', { class: 'facts' }, h('span', null, icon('coin'), `${g.price} за штуку`)), g.next && met.has(g.next) ? h('div', { class: 'facts' }, h('span', null, 'На ступень выше: ', goodsRow({ [g.next]: 1 }))) : false, g.raw ? para('Это сырьё: растёт, ловится или собирается.') : false] })) },
    { name: 'Слова', pic: 'chime', list: Object.entries(content.terms).map(([word, t]) => ({ id: t.title, name: t.title, seen: told.includes(`[[${word}`), pic: () => icon({ 'Звон': 'chime', 'Запуск': 'launch', 'Соседи': 'link', 'Рост': 'growth', 'Манёвр': 'guild-clockmakers', 'Витки': 'coil', 'Корзина': 'basket', 'Ночь': 'moon-new', 'Привидение': 'guild-ghosts' }[t.title] ?? 'medallion'), page: () => [para(t.text)] })) },
  ]
  /** Глава открывается на том, что игрок уже видел. */
  const first = (c: Chapter) => c.list.find((e) => e.seen) ?? c.list[0]!
  let chapter = chapters[0]!, entry = first(chapter)
  const left = h('div', { class: 'book-left' }), right = h('div', { class: 'book-right' })
  const marks = chapters.map((c) => h('button', { class: 'mark', 'data-sound': 'page', onclick: () => { chapter = c; entry = first(c); draw() } }, icon(c.pic), h('span', null, c.name)))
  const node: HTMLElement = h('div', { class: 'book' }, h('div', { class: 'book-body' }, h('div', { class: 'marks' }, marks), left, right), h('button', { class: 'book-close', 'data-sound': 'close', 'aria-label': 'Закрыть справочник', onclick: () => screens.close(node) }, icon('close')))

  /** Край страницы тает, пока на ней есть что прокрутить. */
  const rest = () => right.classList.toggle('more', right.scrollTop + right.clientHeight < right.scrollHeight - 6)
  right.addEventListener('scroll', rest, { passive: true })
  function page() {
    right.scrollTop = 0
    requestAnimationFrame(rest)
    right.replaceChildren(...(entry.seen
      ? [h('div', { class: 'book-pic' }, entry.pic()), h('h3', null, entry.name), ...entry.page().filter((x) => !!x)]
      : [h('div', { class: 'book-pic unknown' }, (entry.shape ?? entry.pic)(), icon('lock', 'book-lock')), h('h3', null, 'Пока не встречалось'), h('p', null, 'Увидишь в забеге, и страница заполнится.')]))
  }
  function draw() {
    marks.forEach((m, i) => m.classList.toggle('on', chapters[i] === chapter))
    const n = chapter.list.length, met = chapter.list.filter((e) => e.seen).length, names = [...new Set(chapter.list.map((e) => e.group ?? ''))]
    const list: HTMLElement = h('div', { class: `book-list ${names.length > 1 ? 'grouped' : ''}` }, names.map((g) => [g && h('h4', null, g), h('div', { class: 'book-grid' }, chapter.list.filter((e) => (e.group ?? '') === g).map((e) => {
        const b = h('button', { class: `leaf ${e.seen ? '' : 'unknown'} ${e === entry ? 'on' : ''}`, 'aria-label': e.seen ? e.name : 'Пока не встречалось', 'data-sound': 'page', onclick: () => { entry = e; left.querySelector('.leaf.on')?.classList.remove('on'); b.classList.add('on'); page() } }, e.seen ? e.pic() : (e.shape ?? e.pic)())
        tip(b, () => (e.seen ? { title: e.name } : null))
        return b
      }))]))
    const jump = (i: number) => list.querySelectorAll('h4')[i]?.scrollIntoView({ behavior: settings.calm ? 'auto' : 'smooth', block: 'start' })
    const seals = chapter !== chapters[0] ? [] : [h('div', { class: 'book-seals' }, groups.map(([guild, name], i) => { const b = h('button', { 'data-sound': 'page', 'aria-label': name, onclick: () => jump(i) }, icon(guild ? `guild-${guild}` : 'kind-house')); tip(b, () => ({ title: name })); return b }))]
    left.replaceChildren(h('h3', null, chapter.name), h('small', { class: 'book-count' }, met < n ? `Открыто ${met} из ${n}` : `${n} ${plural(n, 'запись', 'записи', 'записей')}`),
      ...seals, list)
    const more = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 6)
    list.addEventListener('scroll', more, { passive: true })
    requestAnimationFrame(more)
    page()
  }
  draw()
  screens.show(node)
}
