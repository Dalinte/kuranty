// Открыть сохранённый ход из .shots/states и дальше играть мышью. Ходы пишет node tools/bots.ts --keep.
import type { Page } from 'playwright-core'
import { readFileSync } from 'node:fs'
import type { RunState } from '../../src/core/types.ts'
import { kit } from './qa-kit.ts'
export const load = async (page: Page, file: string, find: (s: RunState) => boolean, n = 0, over = '{}') => {
  const k = kit(page), all = JSON.parse(readFileSync(`.shots/states/${file}.json`, 'utf8')) as RunState[]
  const s = all.filter(find)[n]
  if (!s) throw new Error('нет такого хода: ' + file)
  const p = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  await page.evaluate(`(() => { const p = ${p}; Object.assign(p.data, ${over}); localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(p)) })()`)
  await page.evaluate((x: RunState) => localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: x })), s)
  await page.reload(); await k.ready(); await k.wait(700)
  await page.evaluate(`window.game.game.resume(); document.querySelectorAll('.screen').forEach((e) => { if (!e.classList.contains('choice')) e.remove() })`)
  await k.wait(1200)
  return { k, s }
}
