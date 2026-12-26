// Витрина и полный вал, перезагрузка на награде, «Посмотреть город».
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, tips = () => page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`), gears = () => k.get<string>(`JSON.stringify(v.run.gears?.map((x) => x.id ?? x) ?? Object.keys(v.run))`)
  await k.seasoned(); await page.evaluate(`window.game.game.newRun({ tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'gardeners'], step: 0, seed: 'вал' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`); await wait(1100)
  let looked = false, full = 0
  for (let g = 0; g < 26; g++) {
    await k.idle(); await wait(150); const s = await k.state(); if (s.phase === 'lost' || s.phase === 'won') { say('конец', s.phase); break }
    if (s.phase === 'choice') {
      await wait(700)
      if (!looked) { looked = true; const a = await k.get<string>('JSON.stringify(v.choice)'); await k.text('Посмотреть город'); await wait(700); await shot('peek'); say('осмотр', JSON.stringify(await page.evaluate('document.body.innerText.slice(-160)'))); await page.reload(); await k.ready(); await wait(1200); await k.click('.thing.at-clock .thing-name'); await wait(1200); say('награда после перезагрузки та же', a === await k.get<string>('JSON.stringify(v.choice)')) }
      await k.click(s.choice === 'fork' ? '.door' : 'button.gift'); await wait(450); if (s.choice === 'gear' && (await k.state()).choice === 'gear') { await shot('gear-full'); say('вал полон на награде', JSON.stringify(await page.evaluate('document.body.innerText.slice(-200)'))); await k.text('Отказаться от награды'); await wait(400) }
      const c = await k.get<{ x: number; y: number } | null>(`v.allowed.length ? G.dial.place({ cell: v.allowed[0] }) : null`); if (c) { await page.mouse.click(c.x, c.y); await wait(300) } continue
    }
    for (let i = 0; i < 3; i++) { const a = await k.at('.ware', i); if (!a) break; const before = await gears(), co = (await k.state()).coils; if (co < 4) break; await page.mouse.move(a.x, a.y); await wait(220); const t = await tips(); await page.mouse.click(a.x, a.y); await wait(350); const after = await gears(); say('покупка', i, 'витков', co, '→', (await k.state()).coils, before === after ? 'НЕ КУПИЛАСЬ' : 'куплена', after, JSON.stringify(t)); if (before === after && !full++) await shot('full') }
    const b = await k.best(); if (b) { await k.click('.watch', b.offer); await wait(60); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y); await wait(60); await page.mouse.click(p.x, p.y); await wait(180) }
    await k.click('.key'); await wait(150); await page.keyboard.press('Space')
  }
}
