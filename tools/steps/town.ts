// Ратуша глазами игрока: сбор забега, первые три оборота, плата, награда, развилка.
import type { Page } from 'playwright-core'
import { readFileSync } from 'node:fs'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const seasoned = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  await page.evaluate(`localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(${seasoned}))`)
  await page.reload()
  await page.waitForFunction('window.game', undefined, { timeout: 20000 })
  await page.waitForTimeout(1200)
  await page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ['bakers', 'gardeners'], step: 0, seed: 'снимок' })`)
  await page.waitForTimeout(1800)
  await shot('town-1')
  const auto = `(() => { const g = window.game.game, v = g.view; if (v.playing || !v.run || v.run.phase !== 'build') return false
    let best = null
    v.run.offers.forEach((o, i) => { if (!o) return; g.pick(i); for (const c of v.allowed) { g.hoverCell(c); const p = v.preview; if (p && p.ok && (!best || p.diff > best.d)) best = { d: p.diff, i, c } } g.drop() })
    if (best) { g.pick(best.i); g.clickCell(best.c) } g.hoverCell(null); return true })()`
  for (let t = 0; t < 3; t++) {
    await page.evaluate(auto)
    await page.waitForTimeout(500)
    if (t === 1) await shot('town-2-built')
    await page.evaluate('window.game.game.launch()')
    await page.waitForTimeout(t === 2 ? 2500 : 400)
    if (t === 2) await shot('town-3-play')
    await page.evaluate('window.game.game.launch()')
    await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 30000 })
    await page.waitForTimeout(900)
  }
  await page.waitForTimeout(1500)
  await shot('town-4-reward')
}
