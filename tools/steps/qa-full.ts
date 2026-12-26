// Полный вал: что видно после щелчка по награде и как снять шестерню.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, tips = () => page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`), full = () => k.get<number>('v.run.shaft.filter(Boolean).length')
  await k.seasoned(); await page.evaluate(`window.game.game.newRun({ tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'gardeners'], step: 0, seed: 'вал' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`); await wait(1000)
  for (let g = 0; g < 26; g++) {
    await k.idle(); await wait(120); const s = await k.state(); if (s.phase === 'lost' || s.phase === 'won') { say('конец', s.phase); break }
    if (s.phase === 'choice') {
      await wait(600); const n = await full()
      if (s.choice === 'gear' && n >= 3) { say('шестерён', n); await k.click('button.gift'); for (const t of [120, 500, 900]) { await wait(t); say('после щелчка', t, (await k.state()).choice, 'шестерён', await full(), JSON.stringify(await page.evaluate(`[...document.querySelectorAll('.toast, .news, .ribbon, .try, .choice, .tip')].filter((e) => e.checkVisibility()).map((e) => e.className + ': ' + e.innerText.slice(0, 200))`))); await shot('gift-' + t) }
        const what = (x: number, y: number) => page.evaluate(`(() => { const e = document.elementFromPoint(${x}, ${y}); return e ? e.tagName + '.' + e.className + ' в ' + (e.closest('[inert]') ? 'inert' : 'обычном') : 'ничего' })()`)
        const g0 = (await k.at('.seats .gear'))!; say('в витрине над шестернёй лежит', await what(g0.x, g0.y))
        await k.text('Посмотреть город'); await wait(700); const a = (await k.at('.seats .gear'))!; say('в осмотре над шестернёй лежит', await what(a.x, a.y)); await page.mouse.move(a.x + 3, a.y + 3, { steps: 4 }); await wait(400); say('ТИП', JSON.stringify(await tips()))
        await page.mouse.click(a.x, a.y, { button: 'right' }); await wait(400); say('правая кнопка: шестерён', await full()); await shot('after-right')
        if (await full() >= 3) { const bin = await k.at('.bin'); if (bin) { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(bin.x, bin.y, { steps: 8 }); await wait(150); await page.mouse.up(); await wait(400); say('перетащил в ящик: шестерён', await full()) } }
        await k.text('Вернуться к выбору'); await wait(500); await k.click('button.gift'); await wait(600); say('после снятия и щелчка', (await k.state()).choice, 'шестерён', await full()); break }
      await k.click(s.choice === 'fork' ? '.door' : 'button.gift'); await wait(400); const c = await k.get<{ x: number; y: number } | null>(`v.allowed.length ? G.dial.place({ cell: v.allowed[0] }) : null`); if (c) { await page.mouse.click(c.x, c.y); await wait(250) } continue
    }
    for (let i = 0; i < 3 && await full() < 3; i++) { if (await k.click('.ware', i)) await wait(250) }
    const b = await k.best(); if (b) { await k.click('.watch', b.offer); await wait(60); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y); await wait(60); await page.mouse.click(p.x, p.y); await wait(150) }
    await k.click('.key'); await wait(120); await page.keyboard.press('Space')
  }
}
