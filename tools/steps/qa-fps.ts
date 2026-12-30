// Настоящая цена кадра на позднем вокзале: двенадцатый час, 26 зданий, показ на ×1. Замер делает общий сценарий главного координатора,
// он снимает ограничение частоты и ждёт видеокарту. Этот файл только доводит игру до нужного места, поэтому годится и для выпущенной версии.
//   /srv/projects/city-builder/tools/heavy --quick node /srv/projects/city-builder/tools/live/fps.ts --url https://dalinte.github.io/kuranty/ --sizes 1920x1080 --steps tools/steps/qa-fps.ts
import type { Page } from 'playwright-core'
import { readFileSync } from 'node:fs'
import type { RunState } from '../../src/core/types.ts'
export default async (page: Page) => {
  const run = (JSON.parse(readFileSync(process.env.STATE ?? '.shots/states/station-2.json', 'utf8')) as RunState[]).find((s) => s.hour === 12 && s.phase === 'build')!
  const profile = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  await page.evaluate(`localStorage.setItem('kuranty.2.profile', JSON.stringify(${profile})); localStorage.setItem('kuranty.settings', JSON.stringify({ hints: false, speed: 1 }))`)
  await page.evaluate((x: RunState) => localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: x })), run)
  await page.reload()
  await page.waitForSelector('.thing.at-clock', { timeout: 25000 }); await page.waitForTimeout(900)
  await page.locator('.thing.at-clock').click({ force: true }); await page.waitForTimeout(2500)
  // Здания не поставлены: ключ переспрашивает и полсекунды не слушает второго нажатия. REST=1: меряем покой, а не показ.
  if (!process.env.REST) { await page.locator('.key').click(); await page.waitForTimeout(800); await page.locator('.key').click() }
  await page.waitForTimeout(1200)
}
