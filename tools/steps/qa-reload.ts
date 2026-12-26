// Перезагрузки, выход и возвращение, сдача.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, brief = async () => { const s = await k.state(); return `${s.phase}/${s.choice} час ${s.hour} оборот ${s.rev} монет ${s.coins} витков ${s.coils}` }
  const again = async () => { await page.reload(); await k.ready(); await wait(1300) }
  await k.seasoned(); await page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ['bakers', 'gardeners'], step: 0, seed: 'снимок' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`); await wait(1200)
  const turn = async (skip = true) => { const b = await k.best(); if (b) { await k.click('.watch', b.offer); await wait(100); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(80); await page.mouse.click(p.x, p.y); await wait(200) } await k.click('.key'); await wait(250); if (skip) { await page.keyboard.press('Space'); await k.idle(); await wait(200) } }
  await turn(false); await wait(700); const was = await brief(); await again(); await shot('menu'); say('меню', JSON.stringify(await page.evaluate('document.body.innerText.slice(-220)')))
  await k.click('.thing.at-clock .thing-name'); await wait(1100); say('посреди показа', was, '=> после', await brief(), 'показ идёт', (await k.state()).playing); await shot('back')
  await k.idle(); for (let i = 0; i < 6 && (await k.state()).phase === 'build'; i++) await turn()
  await wait(800); const c = await brief(), t = await page.evaluate('document.querySelector(".screen")?.innerText ?? ""'); await again(); await k.click('.thing.at-clock .thing-name'); await wait(1300); const t2 = await page.evaluate('document.querySelector(".screen")?.innerText ?? ""')
  say('награда', c, '=>', await brief(), 'та же', t === t2); await shot('reward')
  await page.keyboard.press('Escape'); await wait(500); await shot('reward-esc'); say('Esc на награде', await brief(), JSON.stringify((await page.evaluate('document.querySelector(".screen")?.innerText ?? ""') as string).slice(0, 160)))
  if (await page.getByText('Выйти в меню', { exact: true }).count()) { await k.text('Выйти в меню'); await wait(1000); await shot('left'); await k.click('.thing.at-clock .thing-name'); await wait(1000); say('выход и возврат', await brief()) }
  for (let i = 0; i < 3 && !(await page.getByText('Сдаться', { exact: true }).locator('visible=true').count()); i++) { await k.click('.pause-open, .tool[aria-label="Пауза"]'); await page.keyboard.press('Escape'); await wait(500) }
  say('сдаться видно', await k.text('Сдаться')); await wait(500); await shot('confirm'); say('вопрос', JSON.stringify((await page.evaluate('[...document.querySelectorAll(".screen")].at(-1)?.innerText ?? ""') as string).slice(0, 200)))
  await k.get(`[...document.querySelectorAll('.screen')].at(-1)?.querySelector('.brass')?.innerText`).then((x) => say('первая кнопка', x))
  await page.locator('.screen').last().locator('.brass').first().click().catch(() => {}); await wait(1500); await shot('gave-up'); say('после сдачи', await brief(), JSON.stringify((await page.evaluate('document.querySelector(".screen")?.innerText ?? ""') as string).slice(0, 300)))
}
