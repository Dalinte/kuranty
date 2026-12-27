// Одни и те же мгновения урока в двух версиях: крупная плашка раунда, записка, карточка часов, показ.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (n: string) => Promise<void>) => {
  const wait = (ms: number) => page.waitForTimeout(ms), tag = process.env.TAG ?? 'new'
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
  await page.evaluate(`localStorage.clear(); localStorage.setItem('kuranty.settings', '{"speed":1,"labels":true}')`); await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(900)
  await page.click('.thing.at-clock'); await wait(1300); await shot(`${tag}-1-round`)
  await wait(2600); await shot(`${tag}-2-note`)
  await page.locator('.watch:not(.pocket)').first().hover(); await wait(700); await shot(`${tag}-3-card`)
  const size = (css: string) => page.evaluate(`(() => { const e = document.querySelector('${css}'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), getComputedStyle(e).fontSize] })()`)
  for (const css of ['.hint', '.hint p', '.now', '.tip', '.watch-name', '.turn', '.bell', '.tray']) console.log(css, JSON.stringify(await size(css)))
}
