// Первый забег, где игрок послушался и повернул город: какие записки приходят дальше.
import { kit, type Shot } from './qa-kit.ts'
export const first = async (k: ReturnType<typeof kit>, shot: Shot, turn: boolean) => {
  const { page, wait, say } = k; let last = '', n = 0
  await page.evaluate('localStorage.clear()'); await page.reload(); await k.ready(); await wait(1700); await k.click('.thing.at-clock .thing-name'); await wait(2000)
  const read = async () => { for (let i = 0; i < 3; i++) { const h = await k.hint(); if (!h) return; if (h !== last) { last = h; const s = await k.state(); say('оборот', s.rev, 'ЗАПИСКА', JSON.stringify(h)); if (s.rev > 3) await shot('hint-' + n++) } if (turn && /Щёлкни по сектору/.test(h)) { const c = (await k.state()).coils, p = await k.get<{ x: number; y: number }>('G.dial.place({ cell: { ring: v.run.rings.length - 1, sector: v.stops[0].sector } })'); await page.mouse.click(p.x, p.y); await wait(900); say('поворот стоил', c - (await k.state()).coils); continue } if (!(await k.click('.hint.on .hint-ok'))) return; await wait(420) } }
  for (let g = 0; g < 24; g++) {
    await k.idle(); await wait(200); await read(); const s = await k.state(); if (s.phase === 'won' || s.phase === 'lost') { await wait(800); say('конец', s.phase, 'висит', await k.hint()); break }
    if (s.phase === 'choice') { await wait(400); await k.click('button.gift'); await wait(350); const c = await k.get<{ x: number; y: number } | null>(`v.allowed.length ? G.dial.place({ cell: v.allowed[0] }) : null`); if (c) { await page.mouse.click(c.x, c.y); await wait(250) } continue }
    const b = await k.best(); if (b) { await k.click('.watch', b.offer); await wait(150); await read(); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 2 }); await wait(60); await page.mouse.click(p.x, p.y); await wait(300); await read() }
    await k.click('.key'); await wait(150); await page.keyboard.press('Space')
  }
}
export default (k: ReturnType<typeof kit>, shot: Shot) => first(k, shot, true)
