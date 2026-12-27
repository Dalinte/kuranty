// Обход экранов бывалым игроком: меню, сердце башни, справочник, сбор забега, ратуша.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  await page.evaluate(() => {
    localStorage.setItem('kuranty.2.profile', JSON.stringify({ v: 1, data: {
      rubies: 24, wheels: ['mainspring', 'gardeners', 'copperbox', 'fairground', 'minute'], runs: 7, wins: { kitchen: 0, townhall: 1 },
      seen: { buildings: ['field', 'mill', 'bakery', 'market', 'house', 'chapel', 'oak', 'bed', 'tavern', 'belfry'], gears: ['scales', 'fork'], signs: ['double'], hourRules: ['fog'] },
      hints: ['new-gifts', 'new-growth', 'new-coils', 'new-gears', 'new-silver', 'new-heart', 'new-guilds', 'new-forks', 'new-signs', 'new-special', 'new-steps', 'new-tower-townhall', 'new-tower-station', 'first-coils', 'first-gears', 'speed', 'rubies'], systems: ['gifts', 'growth', 'coils', 'gears', 'silver', 'heart', 'guilds', 'forks', 'signs', 'special', 'steps'],
      records: { bestRevolution: 412, bestChime: 6.5, fastestWin: { kitchen: 11 } } } }))
  })
  await page.reload()
  await page.waitForFunction('window.game', undefined, { timeout: 20000 })
  const press = async (name: string) => { await page.getByText(name, { exact: true }).locator('visible=true').first().click({ timeout: 5000 }); await page.waitForTimeout(1200) }
  await page.waitForTimeout(3500)
  await shot('tour-menu')
  await press('Сердце башни'); await shot('tour-heart'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  await press('Справочник'); await shot('tour-book'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  await press('Настройки'); await shot('tour-settings'); await press('Клавиши'); await shot('tour-keys'); await page.keyboard.press('Escape'); await page.waitForTimeout(400); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  await press('Новый забег'); await page.waitForTimeout(800); await shot('tour-setup')
}
