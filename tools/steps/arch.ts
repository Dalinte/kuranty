// Арки на ободе: покой, поворот рукой, клавишей, колесом и кнопкой, лучшее из найденного, показ хода, вокзал, гололёд, туман, знакомство.
//   WHO=arch CITY=hall SHOW=rest,drag,keys,best,build,play npm run shot -- --size 1366x768 --steps tools/steps/arch.ts
// GATES=8:coins,3:again места обода с единицы. TURNED=2 город уже повёрнут. FRESH=1 игрок видит новую арку впервые: карточка, рука и записки. KNOW=new-gate,first-gate что он уже прочёл. RULE=short особый раунд, HAND=generous другая стрелка.
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { signsAt, town, type Plot } from '../../tests/kit.ts'
import type { BonusId, RunState } from '../../src/core/types.ts'
import { kit } from './qa-kit.ts'

const { SHOW = 'rest,drag,keys', CITY = 'hall', GATES = '', TURNED = '0', TAG = '', FRESH, RULE, HAND, KNOW = '' } = process.env
const offers = (...ids: string[]) => ids.map((id) => ({ id, sector: null })), more = { built: 0, coils: 6, turned: +TURNED, stood: +TURNED }
const cities: Record<string, () => RunState> = {
  /** Третий раунд ратуши: арка пришла впервые, она одна и с монетами. */
  hall: () => town([['field', 1, 1, 1, 3], ['mill', 2, 3], ['bakery', 1, 4], ['chapel', 1, 2], ['house', 2, 5], ['house', 2, 6], ['market', 1, 10, 2], ['tavern', 1, 7]], { guilds: ['bakers', 'bakers'], flow: undefined }, { ...more, hour: 3, revolution: 7, offers: offers('mill', 'house', 'square', 'field') }),
  signs: () => town([['field', 1, 1, 2, 9], ['mill', 2, 3, 2], ['bakery', 1, 4, 2], ['chapel', 1, 2, 2], ['house', 2, 5], ['house', 3, 6, 2], ['market', 1, 10, 3], ['tavern', 1, 7, 2], ['oven', 2, 8], ['fair', 3, 11], ['belfry', 2, 12, 2]], { guilds: ['bakers', 'ringers'], flow: undefined }, { ...more, hour: 5, revolution: 14, offers: offers('mill', 'house', 'square', 'field'), signs: signsAt(12, { 1: 'golden', 5: 'booming', 10: 'lucky' }) }),
  station: () => town(Array.from({ length: 26 }, (_, i): Plot => [['field', 'mill', 'bakery', 'market', 'chapel', 'tavern', 'house', 'oven', 'barn', 'fair', 'metronome', 'post', 'square'][(i * 5) % 13]!, 1 + (i % 2), 1 + ((i * 7) % 24), (1 + (i % 3)) as 1 | 2 | 3]), { tower: 'station', guilds: ['bakers', 'ringers'], flow: undefined }, { ...more, hour: 6, revolution: 16, offers: offers('mill', 'chapel', 'house', 'field', 'post'), signs: signsAt(24, { 3: 'golden', 9: 'booming', 16: 'lucky' }) }),
  /** Астрономические часы: после каждого хода край города сам уходит назад, а центр вперёд. */
  astro: () => town([['field', 1, 1, 2, 7], ['mill', 2, 3, 2], ['bakery', 1, 4, 2], ['chapel', 3, 2, 2], ['house', 2, 5], ['house', 3, 6, 2], ['market', 1, 10, 3], ['tavern', 3, 7, 2], ['oven', 2, 8], ['belfry', 3, 12, 2], ['square', 2, 11]], { tower: 'astro', guilds: ['bakers', 'ringers'], flow: undefined }, { ...more, hour: 4, revolution: 12, offers: offers('mill', 'chapel', 'house', 'field', 'post') }),
  night: () => town([['field', 1, 1, 1, 3], ['mill', 2, 3], ['bakery', 1, 4], ['moonhouse', 1, 9], ['house', 2, 6], ['market', 1, 10, 2]], { guilds: ['bakers', 'lunatics'], flow: undefined }, { ...more, hour: 3, revolution: 7, offers: offers('mill', 'house', 'square', 'field') }),
}
const first: Record<string, [number, BonusId][]> = { hall: [[8, 'coins']], signs: [[2, 'coins'], [9, 'again']], station: [[1, 'coins'], [17, 'chime']], night: [[3, 'coins'], [8, 'again']], astro: [[3, 'coins'], [9, 'again']] }
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const show = SHOW.split(','), k = kit(page), before = cities[CITY]!(), snap = (name: string) => shot(`arch${TAG}-${CITY}-${name}`)
  if (RULE) before.plan = { ...before.plan, rules: [RULE] }
  if (HAND) before.setup = { ...before.setup, hand: HAND as RunState['setup']['hand'] }
  const gates = GATES ? GATES.split(',').map((x) => x.split(':') as [string, BonusId]).map(([place, bonus]) => ({ place: +place - 1, bonus })) : first[CITY]!.map(([place, bonus]) => ({ place: place - 1, bonus }))
  before.arch = { ...before.arch!, gates }
  const profile = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  const hints = FRESH ? `['new-spin', 'new-tower-townhall', 'new-builds-2', 'new-coils', 'first-coils', 'new-gifts', 'speed', 'refresh', 'new-growth', 'new-guild-ringers', 'new-heart', 'rubies', ${KNOW.split(',').map((x) => `'${x}'`).join()}]` : 'p.data.hints'
  await page.evaluate(`(() => { const p = ${profile}; p.data.hints = ${hints}; ${FRESH ? "p.data.seen.buildings = [...new Set([...p.data.seen.buildings, 'field', 'mill', 'bakery', 'market', 'chapel', 'house', 'tavern', 'square'])];" : ''} localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(p)); localStorage.setItem('kuranty.settings', JSON.stringify({ hints: ${!!FRESH}, speed: 1 })) })()`)
  await page.evaluate((x: RunState) => localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: x })), before)
  await page.reload(); await k.ready(); await k.wait(700)
  await page.evaluate('window.game.game.resume()'); await k.wait(3200)
  const num = () => k.get<{ at: number; coins: number; parts: unknown; best: unknown }>('({ at: v.run.turned ?? 0, coins: (v.preview?.ok ? v.preview.forecast : v.forecast)?.coins, parts: (v.preview?.ok ? v.preview.forecast : v.forecast)?.parts, best: v.best })')
  const say = async (name: string) => k.say(name, JSON.stringify(await num()))
  /** Точка на диске города под углом от двенадцати. */
  const at = (deg: number, r = 4.2) => k.get<{ x: number; y: number }>(`(() => { const a = ${deg} * Math.PI / 180, p = G.stage.camera.position.clone().set(Math.sin(a) * ${r}, 0.1, -Math.cos(a) * ${r}), q = G.stage.project(p); return { x: q.x, y: q.y } })()`)
  if (show.includes('card')) { await k.wait(600); for (const i of [0, 1, 2]) { await snap(`card-${i}`); await k.wait(900) } await page.keyboard.press('Space'); for (let i = 0; i < 9; i++) { await k.wait(600); await snap(`demo-${i}`) } await k.wait(1500); await snap('note'); k.say('записка:', await k.hint()) }
  if (show.includes('rest')) { await page.mouse.move(20, 400); await k.wait(400); await snap('rest'); await say('покой') }
  if (show.includes('drag')) {
    const from = +(process.env.FROM ?? 285), by = +(process.env.BY ?? 60), p = await at(from)
    await page.mouse.move(p.x, p.y, { steps: 3 }); await page.mouse.down()
    for (let i = 1; i <= 12; i++) { const q = await at(from + (by * i) / 12); await page.mouse.move(q.x, q.y); await k.wait(30); if (i === 6) await snap('drag-half') }
    await k.wait(300); await snap('drag'); await say('в руке')
    await page.mouse.up(); await k.wait(900); await snap('dropped'); await say('отпустил')
    await page.mouse.move(20, 400); await k.wait(2200); await snap('later'); await say('чуть позже'); k.say('записка:', await k.hint())
    await page.keyboard.press('KeyZ'); await k.wait(900); await say('отмена')
  }
  if (show.includes('keys')) { for (const key of ['KeyE', 'KeyE', 'KeyQ', 'KeyQ', 'KeyQ']) { await page.keyboard.press(key); await k.wait(350); await say(key) } await snap('keys'); await page.keyboard.press('KeyZ'); await k.wait(600); await say('отмена') }
  if (show.includes('wheel')) { const p = await at(90); await page.mouse.move(p.x, p.y); for (const d of [100, 100, -100]) { await page.mouse.wheel(0, d); await k.wait(300); await say(`колесо ${d}`) } await page.keyboard.press('KeyZ'); await k.wait(500) }
  if (show.includes('best')) { for (const b of ['right', 'right', 'right']) { await page.locator(`.twist.${b}`).click(); await k.wait(300); await say('кнопка') } await k.wait(300); await snap('best'); if (await page.locator('.refind.on').count()) { await page.locator('.refind').click(); await k.wait(900); await snap('found'); await say('лучшее') } }
  if (show.includes('build')) { await k.get('g.pick(0)'); const p = await k.place(1, 7); await page.mouse.move(p.x, p.y, { steps: 3 }); await k.wait(500); await snap('build'); await k.get('g.drop()'); await page.mouse.move(20, 400) }
  if (show.includes('tab')) { await k.get('g.showChain(true)'); await k.wait(700); await snap('tab'); await k.get('g.showChain(false)') }
  if (show.includes('play')) { await page.mouse.move(20, 400); await page.keyboard.press('Space'); await k.wait(700); if (!(await k.get('v.playing'))) await page.keyboard.press('Space'); for (const i of [0, 1, 2, 3]) { await k.wait(i ? 1300 : 250); await snap('play-' + i) } await k.idle(); await k.wait(900); await snap('next'); await say('следующий ход'); k.say(JSON.stringify(await k.get('v.run.arch'))) }
  if (show.includes('book')) { await page.keyboard.press('KeyH'); await k.wait(700); await page.getByText('Бонусы арки').first().click(); await k.wait(600); await snap('book'); await page.keyboard.press('Escape'); await k.wait(400) }
  if (k.errors.length) throw new Error(k.errors.join('; '))
}
