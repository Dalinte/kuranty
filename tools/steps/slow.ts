// Медленная сеть: через сколько видна кнопка и что будет, если нажать её раньше, чем приехали дома.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const net = await page.context().newCDPSession(page), wait = (ms: number) => page.waitForTimeout(ms)
  await page.evaluate(`localStorage.clear()`)
  await net.send('Network.enable'); await net.send('Network.setCacheDisabled', { cacheDisabled: true })
  await net.send('Network.emulateNetworkConditions', { offline: false, latency: 120, downloadThroughput: 340 * 1024, uploadThroughput: 100 * 1024 })
  const t0 = Date.now(), past = () => ((Date.now() - t0) / 1000).toFixed(1) + ' с'
  await page.reload({ waitUntil: 'commit' })
  const button = page.getByRole('button', { name: 'Начать игру' }).first()
  await button.waitFor({ state: 'visible', timeout: 25000 }); await page.waitForFunction(`document.querySelector('#loading') === null || document.querySelector('#loading').classList.contains('done')`); console.log('кнопка видна через', past()); await shot('slow-menu')
  await page.locator('.thing.at-clock .thing-name').click(); await wait(500)
  console.log('нажал через', past(), 'заставка:', await page.evaluate(`!!document.querySelector('#loading:not(.done)')`), 'забег начат:', await page.evaluate(`!!window.game?.game.view.run`)); await shot('slow-wait')
  await page.waitForFunction('window.game && window.game.game.view.run', undefined, { timeout: 25000 }); console.log('забег начался через', past())
  await wait(900); await shot('slow-start')
  await page.waitForSelector('.hint.on', { timeout: 8000 }); console.log('записка:', await page.textContent('.hint.on p'), '| заставка убрана:', await page.evaluate(`!document.querySelector('#loading')`)); await wait(400); await shot('slow-note')
  await page.locator('.watch:not(.pocket)').first().click(); const p = (await page.evaluate(`window.game.dial.place({ cell: { ring: 0, sector: 1 } })`)) as { x: number; y: number }
  await page.mouse.move(p.x, p.y, { steps: 4 }); await wait(300); const box = (await page.locator('.plate.try').boundingBox())!
  console.log('метка примерки', await page.textContent('.plate.try'), 'над участком на', Math.round(p.y - box.y - box.height), 'пикселей, в стороне на', Math.round(Math.abs(box.x + box.width / 2 - p.x)))
}
