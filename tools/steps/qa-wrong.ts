// Новичок ошибается: ставит мельницу не туда, заводит пустой ход, ставит наугад. Потом меньше движения без подсказок.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k; let last = ''
  await page.evaluate('localStorage.clear()'); await page.reload(); await k.ready(); await wait(1800); await k.click('.thing.at-clock .thing-name'); await wait(2200)
  await k.click('.key'); await wait(900); await shot('early-key'); say('ключ до постройки', JSON.stringify(await k.state()), await k.hint()); await k.idle(); await wait(400); await shot('early-key2'); say('потом', await k.hint())
  if ((await k.state()).rev === 1) { await k.click('.watch'); await wait(250); const p = await k.place(0, 6); await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(300); await shot('mill-wrong'); await page.mouse.click(p.x, p.y); await wait(600); say('мельница после рынка', await k.hint(), 'построено', (await k.state()).built) }
  for (let g = 0; g < 26; g++) {
    await k.idle(); await wait(200); const h = await k.hint(); if (h && h !== last) { last = h; say('ЗАПИСКА', JSON.stringify(h)) } await k.click('.hint.on .hint-ok'); const s = await k.state()
    if (s.phase === 'lost' || s.phase === 'won') { await wait(1500); await shot('end'); say('КОНЕЦ', s.phase, 'час', s.hour, JSON.stringify(await page.evaluate('document.querySelector(".result")?.innerText'))); break }
    if (s.phase === 'choice') { await wait(400); await k.click('button.gift', g % 3); await wait(300) } else if (!s.built) await k.click('.watch', g % 3)
    await wait(80); const c = await k.get<{ x: number; y: number } | null>(`v.allowed.length ? G.dial.place({ cell: v.allowed[(${g} * 7 + 3) % v.allowed.length] }) : null`); if (c) { await page.mouse.move(c.x, c.y); await wait(60); await page.mouse.click(c.x, c.y); await wait(200) }
    if ((await k.state()).phase === 'build') { const a = await k.state(); await k.click('.key'); await wait(150); await page.keyboard.press('Space'); await k.idle(); say(`час ${a.hour} ход ${a.turn}: монет ${(await k.state()).coins}, плата ${a.pay}`) }
  }
  await k.seasoned(); await page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ['bakers', 'ringers'], step: 0, seed: 'тихо' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`); await wait(1000)
  await page.keyboard.press('Escape'); await wait(500); await page.locator('.switch').nth(0).click(); await page.locator('.switch').nth(1).click(); await wait(250); await shot('switches'); await page.keyboard.press('Escape'); await wait(500)
  const b = await k.best(); if (b) { await k.click('.watch', b.offer); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y); await wait(80); await page.mouse.click(p.x, p.y) } await wait(200); await k.click('.key'); await wait(900); await shot('calm'); await page.setViewportSize({ width: 1366, height: 768 }); await wait(600); await shot('resized'); await k.idle(); say('показ при изменении окна дошёл до конца', JSON.stringify(await k.state()))
}
