// Первые ходы без интерфейса, через управление игрой: проверка сборки.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  await page.waitForFunction('window.game && window.game.game.view.run', undefined, { timeout: 20000 })
  await shot('first-0')
  const step = (code: string) => page.evaluate(code)
  await step(`(() => { const g = window.game.game; g.pick(0); g.hoverCell({ ring: 0, sector: 3 }) })()`)
  await page.waitForTimeout(300)
  await shot('first-1-try')
  console.log(await step(`JSON.stringify({ allowed: window.game.game.view.allowed.length, preview: window.game.game.view.preview && { ...window.game.game.view.preview, forecast: 0 }, coins: window.game.game.view.forecast.coins })`))
  await step(`window.game.game.clickCell({ ring: 0, sector: 3 })`)
  await page.waitForTimeout(500)
  await step(`window.game.game.launch()`)
  await page.waitForTimeout(1500)
  await shot('first-2-play')
  await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 30000 })
  await page.waitForTimeout(300)
  await shot('first-3-after')
  console.log(await step(`JSON.stringify({ phase: window.game.game.view.run.phase, turn: window.game.game.view.run.turn, coins: window.game.game.view.run.coins, coils: window.game.game.view.run.coils, offers: window.game.game.view.run.offers })`))
}
