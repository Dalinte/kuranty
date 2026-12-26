// Три первых забега подряд с чистого профиля: каждая записка, что уже стоит на экране и чего не хватает.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k; let last = '', n = 0
  await page.evaluate('localStorage.clear()'); await page.reload(); await k.ready(); await wait(1600); await shot('menu')
  const read = async (where: string) => { for (let i = 0; i < 4; i++) { const h = await k.hint(); if (!h) return; if (h !== last) { last = h; say(where, 'ЗАПИСКА', JSON.stringify(h)); await shot(`note-${String(n++).padStart(2, '0')}`) } if (/Потяни кольцо/.test(h)) { const p = await k.place(0, 1), q = await k.place(0, 2); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps: 6 }); await page.mouse.up(); await wait(450); say('потянул мышью, витков', (await k.state()).coils); await page.keyboard.press('KeyZ'); await wait(300); continue } if (!(await k.click('.hint.on .hint-ok'))) return; await wait(380) } }
  for (let run = 1; run <= 3; run++) {
    await k.click('.thing.at-clock .thing-name'); await wait(1100); if (!(await k.state()).phase || await page.locator('.setup').count()) { await shot(`setup-${run}`); await read(`сбор ${run}`); await k.text('Завести часы'); await wait(1300) }
    await wait(700); await shot(`run-${run}`)
    for (let g = 0; g < 45; g++) {
      await k.idle(); await wait(150); const s = await k.state(), w = `забег ${run} час ${s.hour} ход ${s.turn}`; await read(w)
      if (s.phase === 'won' || s.phase === 'lost') { await wait(1100); await shot(`end-${run}`); say('КОНЕЦ', run, s.phase, s.hour, JSON.stringify(await page.evaluate('document.querySelector(".result")?.innerText'))); await k.text('К столу часовщика'); await wait(1100); await read(`стол ${run}`); break }
      if (s.phase === 'choice') { await wait(420); await read(w + ' награда'); if (g < 12) await shot(`choice-${run}-${s.hour}-${s.choice}`); if (s.choice === 'gear' && await k.get<boolean>('v.run.shaft.length >= v.rules.gearSlots')) { await k.text('Отказаться от награды'); await wait(350); await k.text('Да'); await wait(250); continue }
        await k.click(s.choice === 'fork' ? '.door' : s.choice === 'master' ? '.master .brass' : 'button.gift'); await wait(350); const c = await k.get<{ x: number; y: number } | null>(`(() => { let b = null; for (const c of v.allowed) { g.hoverCell(c); const d = v.preview?.ok ? v.preview.diff : -1; if (!b || d > b.d) b = { c, d } } g.hoverCell(null); return b ? G.dial.place({ cell: b.c }) : null })()`); if (c) { await page.mouse.move(c.x, c.y); await page.mouse.click(c.x, c.y); await wait(280) } continue }
      const b = await k.best(); if (b) { await k.click('.watch', b.offer); await wait(130); await read(w); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 2 }); await wait(70); await page.mouse.click(p.x, p.y); await wait(250); await read(w) }
      if (run > 1) for (let j = 0; j < 3 && await k.get<boolean>('v.run.shaft.length < v.rules.gearSlots && v.run.coils >= 6'); j++) { await k.click('.ware', j); await wait(200) }
      await k.click('.key'); await wait(150); await page.keyboard.press('Space')
    }
    if (run < 3) { await k.text('Сердце башни'); await wait(900); await read(`сердце ${run}`); if (await k.click('.wheel.ready')) { await wait(1000); await shot(`heart-${run}`) } else say('в сердце не на что купить', run, await k.get('v.profile.rubies')); await page.keyboard.press('Escape'); await wait(600) }
  }
}
