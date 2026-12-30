// Что игрок читает вокруг арки: записка после неудачного поворота, совет новому зданию под аркой, строки со зданием в руке, рычаг и карточка следующего раунда, числа при выборе места для подарка, прибавка арки у кнопки поворота.
//   WHO=lead npm run shot -- --size 1366x768 --steps tools/steps/arch-notes.ts        ONLY=upset,boost,lever,gift,low
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { town, type Plot } from '../../tests/kit.ts'
import type { BonusId, RunState } from '../../src/core/types.ts'
import { kit } from './qa-kit.ts'

const only = (process.env.ONLY ?? 'upset,boost,lever,gift,low').split(',')
const homes: Plot[] = [['field', 1, 1, 1, 3], ['mill', 2, 3], ['bakery', 1, 4], ['chapel', 1, 2], ['house', 2, 5], ['house', 2, 6], ['market', 1, 10, 2], ['tavern', 1, 7]]
const offers = (...ids: string[]) => ids.map((id) => ({ id, sector: null })), gate = (place: number, bonus: BonusId) => ({ place: place - 1, bonus })
const known = ['field', 'mill', 'bakery', 'market', 'chapel', 'house', 'tavern', 'square', 'barn', 'keymaker']
/** Что первая ратуша рассказала к третьему раунду. */
const told = ['new-spin', 'new-gate', 'new-tower-townhall', 'new-builds-2', 'new-coils', 'first-coils', 'new-gifts', 'speed', 'refresh', 'new-guild-ringers', 'new-heart', 'rubies']

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const k = kit(page), profile = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  const open = async (change: Partial<RunState>, gates: { place: number; bonus: BonusId }[], hints: string[], more: Partial<RunState['setup']['open']> = {}) => {
    const base = town(homes, { guilds: ['bakers', 'bakers'], flow: undefined }, { hour: 3, revolution: 7, built: 0, coils: 6, turned: 0, stood: 0, offers: offers('mill', 'house', 'square', 'field'), ...change }), s = { ...base, stats: { ...base.stats, hoursPaid: base.hour - 1 } }, run = { ...s, setup: { ...s.setup, open: { ...s.setup.open, ...more } }, arch: { ...s.arch!, gates } }
    await page.evaluate(`(() => { const p = ${profile}; p.data.hints = ${JSON.stringify(hints)}; p.data.seen.buildings = ${JSON.stringify(known)}; localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(p)); localStorage.setItem('kuranty.settings', JSON.stringify({ hints: true, speed: 2 })) })()`)
    await page.evaluate((x: RunState) => localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: x })), run)
    await page.reload(); await k.ready(); await k.wait(700); await page.evaluate('window.game.game.resume()'); await k.wait(3000)
  }
  const card = () => k.get<string | null>(`[...document.querySelectorAll('.novelty')].at(-1)?.innerText.replace(/\\s+/g, ' ') ?? null`), rows = () => k.get<string[]>(`[...document.querySelectorAll('.share.on')].map((e) => e.innerText.replace(/\\s+/g, ' '))`)
  const read = async () => { for (let i = 0; i < 4 && (await card()); i++) { k.say('карточка:', await card()); await k.wait(500); await page.keyboard.press('Space'); await k.wait(1500) } }
  if (only.includes('upset')) {
    // Рынок уезжает под арку к началу круга, а поле и мельница остаются после него.
    await open({}, [gate(3, 'coins')], [...told, 'new-growth'])
    for (let i = 0; i < 5; i++) { await page.keyboard.press('KeyE'); await k.wait(260) }
    await page.mouse.move(30, 420); await k.wait(1800); await shot('note-upset'); k.say('сбит порядок:', await rows(), '| записка:', await k.hint())
  }
  if (only.includes('boost')) {
    // Булочная просится после рынка, а утроенный сектор стоит раньше него.
    await open({ rings: town([['field', 1, 1, 3, 9], ['mill', 2, 2, 3], ['bakery', 1, 3, 3], ['chapel', 1, 2, 2], ['market', 1, 10]]).rings, offers: offers('bakeshop', 'house', 'square', 'field') }, [gate(7, 'coins')], [...told, 'new-growth', 'first-gate', 'order'])
    await read(); await k.click('.watch', 0); await k.wait(900); await shot('note-boost'); k.say('совет:', await k.hint(), '| строки:', await rows(), '| светятся:', await k.get('v.good.map((c) => [c.ring + 1, c.sector + 1].join("/"))'))
    await page.keyboard.press('Escape')
  }
  if (only.includes('lever')) {
    await open({ hour: 5, turn: 2, revolution: 10, coins: 5000, offers: offers('bakeshop', 'house', 'mill', 'field') }, [gate(3, 'coins'), gate(8, 'again')], [...told, 'first-gate', 'order', 'new-gates', 'new-bonus-again', 'early', 'master', 'demolish'], { systems: ['gifts', 'coils', 'spin'], later: [{ system: 'growth', hour: 6 }] })
    await read()
    for (const offer of [1, 2]) { await page.evaluate(`(() => { const g = window.game.game; g.pick(${offer}); g.clickCell(g.view.allowed[0]) })()`); await k.wait(500) }
    await k.click('.early.on'); await k.wait(2600)
    if ((await k.state()).choice === 'blueprint') { await page.getByText('Отказаться от награды').first().click(); await k.wait(1800) }
    if ((await k.state()).choice === 'fork') { await k.click('.door', 0); await k.wait(2400) }
    k.say('после рычага: раунд', (await k.state()).hour, 'карточка:', await card()); await shot('note-lever'); await read()
    k.say('лента «Новое»:', await k.get('[...v.fresh]'), 'на подносе:', await k.get('v.run.offers.map((o) => o && o.id)'))
  }
  if (only.includes('gift')) {
    await open({ turn: 2, plan: { payment: 10, rules: [], reward: 'blueprint' } as RunState['plan'] }, [gate(8, 'coins')], [...told, 'first-gate', 'order', 'new-growth', 'early'])
    await page.keyboard.press('Space'); await k.wait(800); if (!(await k.state()).playing) await page.keyboard.press('Space')
    await k.idle(); await k.wait(2200); await read(); await shot('note-gift-0')
    await k.click('.gift-cards .card, .gift-cards button, .gift-cards > *', 0); await k.wait(900)
    const c = await k.get<{ ring: number; sector: number }>('v.allowed[4]'); const p = await k.place(c.ring, c.sector); await page.mouse.move(p.x, p.y, { steps: 3 }); await k.wait(700); await shot('note-gift-1'); k.say('подарок в руке:', await k.get('v.tool?.type'), await k.get('v.preview?.ok && v.preview.diff'))
  }
  if (only.includes('low')) for (const [i, at] of [8, 5].entries()) {
    await open({ rings: town([['field', 1, 1, 3, 9], ['mill', 2, 2, 3], ['bakery', 1, 3, 3], ['chapel', 1, 4, 3], ['market', 1, at, 3], ['fair', 2, at, 3], ['tavern', 2, 10, 3]]).rings, hour: 6 }, [gate(at, 'coins')], [...told, 'first-gate', 'order', 'new-growth', 'early', 'master', 'demolish'])
    await page.mouse.move(30, 420); await k.wait(600); await shot(`note-low-${i}`); k.say('прибавка внизу', await rows())
  }
  if (k.errors.length) throw new Error(k.errors.join('; '))
}
