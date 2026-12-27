// «Начать путь заново»: после первого хода урока сбросить прогресс и убедиться, что записки пришли снова.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const note = () => page.evaluate(`document.querySelector('.hint.on')?.textContent ?? ''`) as Promise<string>, wait = (ms: number) => page.waitForTimeout(ms)
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await page.evaluate(`localStorage.clear()`); await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(700)
  await page.click('.thing.at-clock'); await wait(3200); console.log('первый раз:', await note())
  await page.locator('.watch:not(.pocket)').first().click(); await wait(600); console.log('дальше:', await note())
  await page.evaluate(`window.game.game.restart()`); await wait(1200)
  await page.evaluate(`window.game.game.newRun({ tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'], step: 0 }); document.querySelectorAll('.menu').forEach((e) => e.closest('.screen')?.remove())`); await wait(3200)
  console.log('после сброса:', await note(), '| забегов', await page.evaluate(`window.game.game.view.profile.runs`)); await shot('again')
}
