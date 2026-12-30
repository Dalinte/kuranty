// Собирает docs/CONTENT.md из src/content: npm run docs
import { writeFileSync } from 'node:fs'
import * as c from '../src/content/index.ts'
import type { Effect, Level, Mods, WheelDef } from '../src/core/types.ts'

type Row = (string | number)[]
const section = (title: string, head: string[], rows: Row[]) =>
  `## ${title} (${rows.length})\n\n| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n`

/** Текст без скобок терминов. */
const text = (t: string, effects?: readonly Effect[], level: Level = 1) => c.describe(t, effects, level).replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1')
/** Три уровня одной строкой: где числа расходятся, стоят все три. */
function levels(t: string, effects: readonly Effect[]) {
  const [a, b, d] = ([1, 2, 3] as const).map((l) => text(t, effects, l)) as [string, string, string]
  return a === b && b === d ? a : [a, `2: ${b}`, `3: ${d}`].join('<br>')
}
const metal = { copper: 'медь', silver: 'серебро', gold: 'золото' }
const kind = { garden: 'сад', workshop: 'цех', shop: 'лавка', bell: 'колокол', device: 'механизм', house: 'дом' }
const name = (list: readonly { id: string; name: string }[], id: string) => list.find((x) => x.id === id)!.name
const pay = (m?: Mods) => (m?.payFactor?.times ? `×${String(m.payFactor.times).replace('.', ',')}` : '')

const buildings = (title: string, guild: string | null) => section(title, ['Здание', 'id', 'Вид', 'Металл', 'Что делает', 'Мастерство'],
  c.buildings.filter((b) => b.guild === guild).map((b) => [b.name, `\`${b.id}\``, kind[b.kind], metal[b.rarity], levels(b.text, b.effects), text(b.master, b.effects, 3)]))
function opens(w: WheelDef) {
  const o = w.opens
  return [
    ...(o.guilds ?? []).map((id) => name(c.guilds, id)), ...(o.towers ?? []).map((id) => name(c.towers, id)), ...(o.hands ?? []).map((id) => name(c.hands, id)),
    ...(o.buildings ?? []).map((id) => name(c.buildings, id)), ...(o.gears ?? []).map((id) => name(c.gears, id)), ...(o.signs ?? []).map((id) => name(c.signs, id)), ...(o.feature ? [`\`${o.feature}\``] : []),
  ].join(', ')
}

writeFileSync('docs/CONTENT.md', `# Куранты: содержимое

Файл собран командой \`npm run docs\`, руками не правится. Правила словами: \`GDD.md\`.

${[
  section('Товары', ['Товар', 'Цена', 'Сырьё', 'На ступень выше'], c.goods.map((g) => [g.name, g.price, g.raw ? 'да' : '', g.next ? name(c.goods, g.next) : ''])),
  buildings('Общие здания', null),
  ...c.guilds.map((g) => buildings(g.name, g.id)),
  section('Шестерни', ['Шестерня', 'id', 'Металл', 'Что делает'], c.gears.map((g) => [g.name, `\`${g.id}\``, metal[g.rarity], text(g.text, g.effects)])),
  section('Знаки', ['Знак', 'id', 'Что делает'], c.signs.map((s) => [s.name, `\`${s.id}\``, text(s.text, s.effects)])),
  section('Бонусы арки', ['Бонус', 'id', 'На медальоне', 'Что даёт сектору'], c.bonuses.map((b) => [b.name, `\`${b.id}\``, b.badge, text(b.text, b.effects)])),
  section('Стрелки', ['Стрелка', 'id', 'Правило', 'Плата'], c.hands.map((h) => [h.name, `\`${h.id}\``, text(h.text, h.effects), pay(h.mods)])),
  section('Особые раунды', ['Раунд', 'id', 'Правило', 'Плата'], c.hourRules.map((h) => [h.name, `\`${h.id}\``, text(h.text, h.effects), h.payBy ? pay({ payFactor: { times: h.payBy[2] } }) : pay(h.mods)])),
  section('Башни', ['Башня', 'Секторы × кольца', 'Плата по раундам', 'Особые раунды', 'Знаков'], c.towers.map((t) => [t.name, `${t.sectors} × ${t.rings}`, t.payments.join(', '), t.special.join(', '), t.signs])),
  section('Ступени', ['Ступень', 'Правило'], c.steps.map((s) => [s.step, s.text])),
  section('Награды', ['Награда', 'За какой раунд', 'Вес', 'Что даёт'], c.rewards.map((r) => [r.name, r.rich ? 'особый' : 'обычный', r.weight, text(r.text)])),
  section('Колёса сердца башни', ['Колесо', 'Рубины', 'Цепляется за', 'Нужна победа', 'Открывает'], c.wheels.map((w) => [w.name, w.cost, w.parent ? name(c.wheels, w.parent) : '', w.needsWin ? name(c.towers, w.needsWin) : '', opens(w)])),
].join('\n')}`)
