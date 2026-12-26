// Пауза посреди показа: стрелка стоит, после закрытия идёт дальше.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  await page.waitForFunction('window.game && window.game.game.view.run', undefined, { timeout: 25000 }); await page.waitForTimeout(1200)
  await page.evaluate(`(() => { const g = window.game.game; window.seen = 0; const m = window.game.dial, was = m.event.bind(m); m.event = (e, s) => { window.seen++; was(e, s) }; g.pick(0); g.clickCell(g.view.allowed[3]); g.launch() })()`)
  await page.waitForTimeout(900)
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  const a = await page.evaluate('window.seen'); await page.waitForTimeout(1800); const b = await page.evaluate('window.seen')
  await shot('pause-mid')
  await page.keyboard.press('Escape'); await page.waitForTimeout(1500); const c = await page.evaluate('window.seen')
  console.log(`событий до паузы ${a}, через две секунды паузы ${b}, после продолжения ${c}`)
  await page.keyboard.press('Space'); await page.waitForTimeout(700)
  console.log('пропуск после паузы закончил показ:', await page.evaluate('!window.game.game.view.playing'))
}
