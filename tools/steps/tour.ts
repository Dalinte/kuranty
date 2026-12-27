// Обход экранов бывалым игроком: меню, сердце башни, справочник, сбор забега, ратуша.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  await page.evaluate(() => {
    localStorage.setItem('kuranty.2.profile', JSON.stringify({ v: 1, data: {
      rubies: 24, wheels: ['mainspring', 'gardeners', 'townhall', 'copperbox', 'fairground', 'minute'], runs: 7, wins: { kitchen: 1 },
      seen: { buildings: ['field', 'mill', 'bakery', 'market', 'house', 'chapel', 'oak', 'bed', 'tavern', 'belfry'], gears: ['scales', 'fork'], signs: ['double'], hourRules: ['fog'] },
      hints: ['open-heart', 'open-silver', 'open-gears', 'open-forks', 'open-signs', 'open-special', 'open-steps'], systems: ['heart', 'silver', 'gears', 'forks', 'signs', 'special', 'steps'],
      records: { bestRevolution: 412, bestChime: 6.5, fastestWin: { kitchen: 11 } } } }))
  })
  await page.reload()
  await page.waitForFunction('window.game', undefined, { timeout: 20000 })
  const press = async (name: string) => { await page.getByText(name, { exact: true }).locator('visible=true').first().click({ timeout: 5000 }); await page.waitForTimeout(1200) }
  await page.waitForTimeout(3500)
  await shot('tour-menu')
  await press('Сердце башни'); await shot('tour-heart'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  await press('Справочник'); await shot('tour-book'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  await press('Настройки'); await shot('tour-settings'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  await press('Новый забег'); await page.waitForTimeout(800); await shot('tour-setup')
}
