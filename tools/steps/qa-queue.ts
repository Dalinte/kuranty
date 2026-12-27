// Записки второго и третьего забега, если «Понятно» нажимать сразу.
import { readFileSync } from 'node:fs'
import { kit, type Shot } from './qa-kit.ts'
export const second = async (k: ReturnType<typeof kit>, shot: Shot, polite: boolean) => {
  const { page, wait, say } = k; let last = ''
  const read = async (where: string) => { for (let i = 0; i < 5; i++) { const h = await k.hint(); if (!h) return; if (h !== last) { last = h; say(where, 'ЗАПИСКА', JSON.stringify(h)); await shot('hint-' + where.replace(/\W+/g, '-') + '-' + i) } if (!polite || !(await k.click('.hint.on .hint-ok'))) return; await wait(420) } }
  await page.evaluate((v) => { localStorage.clear(); localStorage.setItem('kuranty.2.profile', v) }, readFileSync('tools/steps/qa-profile1.json', 'utf8')); await page.reload(); await k.ready(); await wait(1800); await read('menu')
  for (const n of [2, 3]) {
    await k.text('Новый забег'); await wait(900); await read(`setup${n}`); await k.click('.brass.big, .setup .brass'); await wait(1500)
    if (!(await k.state()).phase) { await k.text('Завести часы'); await wait(1500) }
    for (let g = 0; g < 22; g++) {
      await k.idle(); await wait(180); await read(`run${n}`); const s = await k.state()
      if (s.phase === 'won' || s.phase === 'lost') { await wait(900); await read(`end${n}`); say('забег', n, s.phase, 'час', s.hour); await k.text('К столу часовщика'); await wait(1100); await read(`menu${n}`); break }
      if (s.phase === 'choice') { await wait(450); await read(`choice${n}`); await k.click(s.choice === 'fork' ? '.door' : s.choice === 'master' ? '.master .brass' : 'button.gift'); await wait(400); const c = await k.get<{ x: number; y: number } | null>(`v.allowed.length ? G.dial.place({ cell: v.allowed[0] }) : null`); if (c) { await page.mouse.click(c.x, c.y); await wait(350) } continue }
      const b = await k.best(); if (b) { await k.click('.watch', b.offer); await wait(80); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 2 }); await page.mouse.click(p.x, p.y); await wait(200); await read(`run${n}`) }
      await k.click('.key'); await wait(150); await page.keyboard.press('Space')
    }
  }
  say('в профиле', await page.evaluate(`(() => { const d = JSON.parse(localStorage['kuranty.2.profile']).data; return JSON.stringify([d.hints, d.systems]) })()`))
}
export default (k: ReturnType<typeof kit>, shot: Shot) => second(k, shot, true)
