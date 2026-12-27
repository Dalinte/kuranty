// Общие руки проверяющего: только мышь и клавиши, состояние игры лишь читаем.
import type { Page } from 'playwright-core'
import { readFileSync } from 'node:fs'
export type Shot = (name: string) => Promise<void>
export interface State { phase: string | null; choice: string | null; tool: string | null; hour: number; turn: number; rev: number; coins: number; coils: number; pay: number; built: number; playing: boolean }
export const kit = (page: Page) => {
  const wait = (ms: number) => page.waitForTimeout(ms)
  const get = <T>(code: string) => page.evaluate(`(() => { const G = window.game, g = G?.game, v = g?.view; return ${code} })()`) as Promise<T>
  const ready = () => page.waitForFunction('window.game', undefined, { timeout: 25000 })
  const state = () => get<State>(`({ phase: v.run?.phase ?? null, choice: v.choice?.type ?? null, tool: v.tool?.type ?? null, hour: v.run?.hour, turn: v.run?.turn, rev: v.run?.revolution, coins: v.run?.coins, coils: v.run?.coils, pay: v.run?.plan.payment, built: v.run?.built, playing: v.playing })`)
  const at = async (css: string, n = 0) => { const b = await page.locator(css).locator('visible=true').nth(n).boundingBox({ timeout: 1200 }).catch(() => null); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
  const click = async (css: string, n = 0) => { const p = await at(css, n); if (!p) return false; await page.mouse.move(p.x, p.y, { steps: 3 }); await page.mouse.click(p.x, p.y); return true }
  const text = (name: string) => page.getByText(name, { exact: true }).locator('visible=true').first().click({ timeout: 4000 }).then(() => true, () => false)
  const hint = () => get<string | null>(`document.querySelector('.hint.on')?.innerText ?? null`)
  const place = (ring: number, sector: number) => get<{ x: number; y: number }>(`G.dial.place({ cell: { ring: ${ring}, sector: ${sector} } })`)
  const best = () => get<{ offer: number; ring: number; sector: number; diff: number } | null>(`(() => { let b = null; v.run.offers.forEach((o, i) => { if (!o) return; g.pick(i); for (const c of v.allowed) { g.hoverCell(c); const p = v.preview; if (p && p.ok && (!b || p.diff > b.diff)) b = { offer: i, ring: c.ring, sector: c.sector, diff: p.diff } } g.drop() }); g.hoverCell(null); return b })()`)
  const seasoned = async (over = '{}') => {
    const p = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
    await page.evaluate(`(() => { const p = ${p}; Object.assign(p.data, ${over}); localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(p)) })()`)
    await page.reload(); await ready(); await wait(1500)
  }
  const idle = () => page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 40000 })
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message))
  return { page, wait, get, ready, state, at, click, text, hint, place, best, seasoned, idle, errors, say: (...a: unknown[]) => console.log('·', ...a) }
}
