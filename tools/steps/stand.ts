// Витрина и вал: одна шестерня за приезд, обмен на полном валу, мастер вместо шестерни.
//   WHO=lead npm run shot -- --size 1366x768 --steps tools/steps/stand.ts
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { shaft, town, type Plot } from '../../tests/kit.ts'
import type { RunState } from '../../src/core/types.ts'
import { kit } from './qa-kit.ts'

const homes: Plot[] = [['field', 1, 1, 1, 3], ['mill', 2, 3], ['bakery', 1, 4], ['chapel', 1, 2], ['house', 2, 5], ['house', 2, 6], ['market', 1, 10, 2]]
const city = (gears: string[], more: Partial<RunState> = {}) => town(homes, { guilds: ['bakers', 'ringers'], flow: undefined }, { hour: 4, revolution: 8, built: 0, coils: 7, nextUid: 990, shaft: shaft(...gears), offers: ['mill', 'house', 'square', 'field'].map((id) => ({ id, sector: null })), stand: [{ id: 'gong', price: 6 }, { id: 'broom', price: 4 }], ...more })
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const k = kit(page), profile = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  const open = async (run: RunState) => {
    await page.evaluate(`(() => { localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(${profile})); localStorage.setItem('kuranty.settings', JSON.stringify({ hints: false, speed: 1 })) })()`)
    await page.evaluate((x: RunState) => localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: x })), run)
    await page.reload(); await k.ready(); await k.wait(500); await page.evaluate('window.game.game.resume()'); await k.wait(2600)
  }
  const say = async (name: string) => k.say(name, JSON.stringify(await k.get('({ shaft: v.run.shaft.map((g) => g.id), coils: v.run.coils, tool: v.tool, stand: v.run.stand })')))
  const over = async (css: string) => { const b = (await page.locator(css).first().boundingBox())!; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 }); await k.wait(450) }
  await open(city(['scales'])); await over('.ware'); await shot('stand-1'); await page.locator('.ware').first().click(); await k.wait(900); await page.mouse.move(300, 420); await k.wait(300); await shot('stand-2'); await say('купил одну')
  await over('.ware:not(.sold)'); await shot('stand-3'); await page.locator('.ware:not(.sold)').first().click({ force: true }).catch(() => {}); await k.wait(300); await say('щёлкнул вторую')
  await page.keyboard.press('KeyZ'); await k.wait(700); await say('отмена')
  await open(city(['scales', 'fork', 'can', 'loupe', 'oil'], { coils: 5 })); await page.locator('.ware').first().click(); await k.wait(700); await shot('stand-4'); await over('.seat:nth-child(3) .gear'); await shot('stand-5'); await page.locator('.seat:nth-child(3) .gear').click(); await k.wait(900); await page.mouse.move(300, 420); await k.wait(300); await shot('stand-6'); await say('обмен')
  await open(city(['scales', 'fork', 'can', 'loupe', 'oil'], { phase: 'choice', choices: [{ type: 'master', instead: true }], stats: { ...city([]).stats, hoursPaid: 4 } })); await shot('stand-7')
  if (k.errors.length) throw new Error(k.errors.join('; '))
}
