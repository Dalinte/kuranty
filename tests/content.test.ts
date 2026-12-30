import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as c from '../src/content/index.ts'
import type { Effect, Glyph, Level, Opens, Select } from '../src/core/types.ts'

const ids = (list: readonly { id: string }[]) => list.map((x) => x.id)
const known = { buildings: ids(c.buildings), gears: ids(c.gears), signs: ids(c.signs), guilds: ids(c.guilds), hands: ids(c.hands), towers: ids(c.towers) }
const exists = (list: readonly string[], id: string, where: string) => assert.ok(list.includes(id), `${where}: нет «${id}»`)
const holders = [...c.buildings, ...c.gears, ...c.signs, ...c.hourRules, ...c.hands]

test('имена не повторяются', () => {
  for (const list of [c.buildings, c.gears, c.signs, c.hourRules, c.hands, c.towers, c.guilds, c.wheels, c.goods, c.rewards, c.school.flatMap((r) => r.turns.flatMap((t) => t.notes))]) assert.equal(new Set(ids(list)).size, list.length)
})

test('все ссылки ведут на существующее', () => {
  const select = (s: Select | undefined, where: string) => { if (s?.id) exists(known.buildings, s.id, where); if (s?.guild) exists(known.guilds, s.guild, where) }
  for (const h of holders) for (const e of (h.effects ?? []) as readonly Effect[]) {
    select(e.from, h.id)
    select(e.to, h.id)
    if (e.do.type === 'sprout') exists(known.buildings, e.do.building, h.id)
  }
  for (const b of c.buildings) if (b.guild) exists(known.guilds, b.guild, b.id)
  for (const g of c.guilds) exists(known.buildings, g.starter, g.id)
  for (const t of c.towers) {
    for (const cell of t.start) assert.ok(cell.ring < t.rings && cell.sector < t.sectors, t.id)
    for (const h of t.special) assert.ok(h >= 1 && h <= t.payments.length, t.id)
    for (const list of [t.payments, t.first ?? t.payments]) assert.ok(list.length === t.payments.length && list.every((x, i) => !i || x > list[i - 1]!), `${t.id}: плата растёт`)
    if (t.first) assert.ok(t.first.every((x, i) => x <= t.payments[i]!), `${t.id}: первое знакомство не труднее`)
    if (t.needsWin) assert.ok(c.towers.findIndex((x) => x.id === t.needsWin) < c.towers.indexOf(t), `${t.id}: башни идут подряд`)
    assert.equal(new Set(t.start.map((x) => `${x.ring}:${x.sector}`)).size, 3)
  }
  for (const w of c.wheels) { if (w.parent) exists(ids(c.wheels), w.parent, w.id); if (w.needsWin) exists(known.towers, w.needsWin, w.id) }
  for (const { goal, turns } of c.school) { for (const id of goal.items) exists(known.buildings, id, 'урок'); for (const { offers } of turns) { assert.equal(new Set(offers).size, offers.length); for (const id of offers) assert.equal(c.buildings.find((b) => b.id === id)?.rarity, 'copper', id) } }
  for (const id of c.acquaintance) exists(known.buildings, id, 'знакомство')
})

test('колёса открывают каждую шестерню, знак, общее здание, гильдию и стрелку ровно один раз', () => {
  const opens: Opens[] = [c.startOpen, ...c.wheels.map((w) => w.opens)]
  for (const key of ['gears', 'signs', 'guilds', 'hands'] as const) assert.deepEqual(opens.flatMap((o): readonly string[] => o[key] ?? []).sort(), [...known[key]].sort(), key)
  assert.deepEqual(opens.flatMap((o) => o.buildings ?? []).sort(), c.buildings.filter((b) => !b.guild).map((b) => b.id).sort())
})

test('сердце башни сцепляется: колесо касается только родителя', () => {
  const spots: { id: string; parent: string | null; x: number; y: number; r: number }[] = []
  for (const w of c.wheels) {
    const r = (w.teeth * c.toothModule) / 2, p = spots.find((s) => s.id === w.parent), a = (w.angle * Math.PI) / 180
    assert.ok(p || !w.parent, `${w.id} стоит в списке раньше родителя`)
    const s = { id: w.id, parent: w.parent, x: p ? p.x + Math.cos(a) * (p.r + r) : 0, y: p ? p.y + Math.sin(a) * (p.r + r) : 0, r }
    for (const o of spots) if (o.id !== w.parent) assert.ok(Math.hypot(s.x - o.x, s.y - o.y) > s.r + o.r + 0.1, `${w.id} задевает ${o.id}`)
    spots.push(s)
  }
})

test('колесо ждёт свою систему', () => {
  for (const w of c.wheels) {
    const need = w.opens.gears || w.opens.hands ? 'gears' : w.opens.guilds ? 'guilds' : w.opens.signs ? 'signs' : w.opens.buildings ? 'silver' : w.needs
    // Садовников видно раньше второй гильдии: их покупают на первые рубины.
    if (w.id !== 'gardeners') assert.equal(w.needs, need, w.id)
    assert.doesNotMatch(w.text, /сектор|кольц|плат[аыу]?(?![а-яё])/i, `${w.id}: колесо говорит, что получит игрок`)
  }
})

test('строка значков повторяет числа здания, предел стоит отдельно, а там, где картинок не хватает, она не врёт', () => {
  const rows = (id: string, level: Level = 1) => c.glyphs(c.buildings.find((b) => b.id === id)!, level)
  const say = (id: string, level: Level = 1) => rows(id, level)?.map(({ row, max, growth }) => row.map((g) => ('sign' in g ? g.sign : [g.icon, g.n].filter(Boolean).join(' '))).join(' ') + (max ? `, до ${max.n} ${max.icon}` : '') + (growth ? ', рост' : '')).join('; ') ?? null
  assert.equal(say('mill'), 'grain into flour, до 6 grain')
  assert.equal(say('mill', 2), 'grain into flour, до 12 grain')
  assert.equal(say('bakery'), 'coin 2; flour into bread, до 6 flour')
  assert.equal(say('house'), 'coin 2 plus coin 2 each near kind-house')
  assert.equal(say('market', 2), 'good into coin, до 8 good')
  assert.equal(say('chapel'), 'chime +0,5')
  assert.equal(say('tavern', 3), 'coin 3 each good, до 30 coin')
  assert.equal(say('post', 2), 'coin 5; launch opposite')
  // Поле кладёт три зерна, а рост прибавляет потом: это отдельное дело, о котором в уроке молчат.
  assert.equal(say('field'), 'grain 3; grain 1 each growth 3, рост')
  assert.equal(say('barn'), 'grain 2 plus grain 1 each grain, до 6 grain')
  assert.equal(say('bakeshop'), 'bread pie into coin +1; good into coin, до 4 good')
  assert.equal(say('canteen'), 'chime +0,3; bread into chime +0,5, до 2 bread')
  assert.equal(say('oven'), 'grain into flour into bread into pie, до 6 good')
  assert.equal(say('choir'), 'coin 1 each kind-bell')
  assert.equal(say('weighhouse'), 'coin 1 each good kind-workshop')
  assert.equal(say('moonhouse'), 'moon-new coin 5')
  assert.equal(say('alarm', 3), 'chime +0,8; launch next')
  assert.equal(say('metronome'), 'coin 3 plus coin 3 each launch')
  assert.equal(say('ferry'), 'chime +0,1 each empty')
  assert.equal(say('compost'), 'good 2 into growth +1 near kind-garden, до 4 good')
  assert.equal(say('still'), 'grain fish apple herb into elixir, до 3 good')
  assert.equal(say('crypt'), 'coin 3')
  // Главное не нарисовать: мелкая прибавка за него не выдаётся.
  for (const id of ['medium', 'ghostball', 'mistgarden', 'warehouse', 'fullmoon']) assert.equal(rows(id), null, id)
  for (const b of c.buildings) for (const level of [1, 2, 3] as const) {
    const list = c.glyphs(b, level)
    if (b.rarity === 'copper') assert.ok(list, `${b.id}: нужен хотя бы один значок`)
    assert.ok(!list || (list.length > 0 && list.reduce((n, r) => n + r.row.length, list.length - 1) <= 9), b.id)
    for (const g of (list ?? []).flatMap((r): readonly Glyph[] => [...r.row, ...(r.max ? [{ icon: r.max.icon }] : [])])) if ('icon' in g) assert.ok(g.icon === 'good' || existsSync(`public/ui/icons/${g.icon}.webp`), `${b.id}: нет картинки ${g.icon}`)
  }
})

test('шаблоны заполняются на трёх уровнях, термины есть в словаре, строки короткие', () => {
  const check = (where: string, text: string, effects?: readonly Effect[], level?: Level) => {
    const out = c.describe(text, effects, level), plain = out.replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1')
    for (const [, key] of out.matchAll(/\[\[([^\]|]+)/g)) assert.ok(c.terms[key!], `${where}: нет термина «${key}»`)
    assert.doesNotMatch(plain, /[{}[\]]|undefined|NaN| {2}| [.,]/, where)
    assert.ok(plain.length <= 115, `${where}: длинно, ${plain.length}: ${plain}`)
    if (plain) assert.match(plain[0]!, /[А-ЯЁ0-9]/, where)
    // Для времени два слова: ход и раунд. Час на циферблате путали с часом забега.
    assert.doesNotMatch(plain, /оборот|полдень|полдня|полдню|(?<![а-яё])час(а|у|ом|е)?(?![а-яё])/i, where)
    return out
  }
  for (const b of c.buildings) for (const level of [1, 2, 3] as const) { check(b.id, b.text, b.effects, level); check(b.id, b.master, b.effects, level); if (b.growth) check(b.id, b.growth, b.effects, level) }
  for (const h of [...c.gears, ...c.signs, ...c.hourRules, ...c.hands]) check(h.id, h.text, h.effects)
  for (const x of [...c.guilds, ...c.rewards, ...c.wheels, ...c.towers]) check(x.id, x.text)
  for (const [id, t] of [...Object.entries(c.terms).map(([k, x]) => [k, x.text] as const), ...Object.entries(c.refusals)]) assert.doesNotMatch(t, /оборот|полдень|(?<![а-яё])час(а|у|ом|е)?(?![а-яё])/i, id)
  const text = (id: string, level: Level) => { const b = c.buildings.find((x) => x.id === id)!; return c.describe(b.text, b.effects, level) }
  assert.equal(text('field', 1), 'Кладёт в [[корзина|корзину]] 3 зерна.')
  assert.equal(text('field', 2), 'Кладёт в [[корзина|корзину]] 6 зёрен.')
  assert.equal(text('mistgarden', 1), 'Раз в 3 хода зовёт [[привидение]] на пустой участок рядом.')
  assert.equal(text('chapel', 1), 'Добавляет 0,5 [[звон|звона]]: все монеты после неё дороже.')
  assert.equal(text('post', 1), 'Приносит 1 монету и [[запуск|запускает]] здание напротив.')
  assert.equal(text('post', 2), 'Приносит 5 монет и [[запуск|запускает]] здание напротив.')
})

test('улучшение прибавляет число, а не удваивает правило: запусков с уровнем больше не становится', () => {
  for (const b of c.buildings) for (const e of b.effects) {
    if (e.do.type === 'launch') assert.ok(!Array.isArray(e.do.times) && !Array.isArray(e.to?.take), b.id)
    if (e.do.type === 'launch' || e.do.type === 'hand') assert.ok(!Array.isArray(e.limit), b.id)
  }
})

test('куда ставить: коротко, с глаголом, и картинками из того, что в игре есть', () => {
  const kinds = new Set<string>(c.buildings.map((b) => b.kind))
  for (const { id, token, where } of c.buildings) {
    assert.equal(!where, !!token, id)
    if (!where) continue
    assert.match(where.text, /^Ставь /, id)
    assert.ok(where.text.split(' ').length <= 8, `${id}: ${where.text}`)
    assert.ok(where.row.length <= 4 && where.row.filter((x) => x === 'self').length === 1, id)
    for (const x of [...where.row, ...(where.bad ?? [])]) assert.ok(x === 'self' || x === 'empty' || kinds.has(x) || known.buildings.includes(x), `${id}: ${x}`)
    // Плохое и хорошее место сравнивают все, кому место важно. Подписи короткие и разные.
    assert.equal(!where.vs, where.by === 'any', id)
    if (where.vs) assert.ok(where.vs[0] !== where.vs[1] && where.vs.every((x) => x.split(' ').length <= 3), `${id}: ${where.vs.join(' / ')}`)
    if (where.bad) assert.ok(where.bad.filter((x) => x === 'self').length === 1 && where.bad.join() !== where.row.join(), id)
  }
})
