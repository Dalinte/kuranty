// Сцена на большом городе: записанное состояние late.json кладётся в сохранение, дальше настоящая игра.
//   WHO=scene npm run shot -- --steps tools/steps/scene.ts --query "?play"
// PART=play|try|chain|ring|rest выбирает, что снимать. FIX=early|late состояние. AT=0.4,1.2 моменты показа в секундах.
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'

const fix = process.env.FIX ?? 'late', part = process.env.PART ?? 'play', moments = (process.env.AT ?? '0.45,1.45,2.1,3.65,5.45,7.65').split(',').map(Number)
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const { before } = JSON.parse(readFileSync(`tests/fixtures/${fix}.json`, 'utf8')) as { before: unknown }
  await page.evaluate((data) => { localStorage.setItem('kuranty.run', JSON.stringify({ v: 1, data })) }, before)
  await page.reload({ waitUntil: 'load' })
  await page.waitForFunction('window.game', undefined, { timeout: 20000 })
  await page.evaluate('window.game.game.view.run || window.game.game.resume()')
  await page.waitForTimeout(900)
  const run = (code: string) => page.evaluate(code)
  // BARE=1 убирает приборы, чтобы смотреть на одну сцену.
  if (process.env.BARE) await run(`document.querySelector('#ui').style.display = 'none'`)
  if (part === 'rest') { await shot(`scene-${fix}-rest`); return }
  if (part === 'play') {
    // Показ останавливается в нужный миг: так снимок не зависит от скорости машины.
    await run(`(() => { const s = window.game.stage; s.speed = 0; window.game.game.launch() })()`)
    let now = 0
    for (const t of moments) {
      for (; now < t - 0.001; now += 1 / 60) await run('window.game.stage.step(1 / 60)')
      await shot(`scene-${fix}-play-${t}`)
    }
  }
}
