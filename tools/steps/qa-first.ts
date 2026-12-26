// Первый забег с чистого профиля: снимок каждой подсказки и каждого хода.
import type { Page } from 'playwright-core'
import { kit, type Shot } from './qa-kit.ts'
export default async (page: Page, shot: Shot) => {
  const k = kit(page), { wait, say } = k; let n = 0, last = ''
  const snap = (s: string) => shot(`qa1-first-${String(n++).padStart(2, '0')}-${s}`)
  const read = async () => { for (let i = 0; i < 5; i++) { const h = await k.hint(); if (!h) return; if (h !== last) { last = h; say('ПОДСКАЗКА', JSON.stringify(h)); await snap('hint') } if (!(await k.click('.hint.on .hint-ok'))) return; await wait(600) } }
  await page.evaluate('localStorage.clear()'); await page.reload(); await k.ready(); await wait(2500)
  await k.click('.thing.at-clock .thing-name'); await page.waitForFunction('window.game.game.view.run', undefined, { timeout: 8000 }); await wait(1500)
  await snap('start')
  for (let g = 0; g < 60; g++) {
    await k.idle(); await wait(500); await read()
    const s = await k.state()
    if (s.phase === 'won' || s.phase === 'lost') { await wait(1500); await snap(s.phase); say(await page.evaluate('document.body.innerText')); break }
    if (s.phase === 'choice') {
      await wait(600); await snap('choice-' + s.choice); say('ВЫБОР', s.choice, JSON.stringify(await page.evaluate('document.body.innerText')))
      await k.click(s.choice === 'fork' ? '.door' : 'button.gift'); await wait(600)
      const c = await k.get<{ x: number; y: number } | null>(`v.allowed.length ? G.dial.place({ cell: v.allowed[0] }) : null`)
      if (c) { await snap('place'); await page.mouse.click(c.x, c.y); await wait(600) }
      continue
    }
    const b = await k.best()
    if (b) {
      await k.click('.watch', b.offer); await wait(250); await read()
      const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 5 }); await wait(300)
      if (s.rev < 4) await snap('try'); await page.mouse.click(p.x, p.y); await wait(500); await read()
    }
    const t = await k.state(); await k.click('.key')
    if (s.rev < 2) { await wait(1300); await snap('show'); await read() } else { await wait(350); await page.keyboard.press('Space') }
    await k.idle(); const e = await k.state()
    say(`час ${s.hour} ход ${s.turn} оборот ${s.rev}: монет ${s.coins}→${e.coins}, плата ${s.pay}, витков ${t.coils}, поставлено ${t.built}, ${e.phase}`)
  }
  say(await page.evaluate('JSON.stringify(localStorage)')); say('ошибки', k.errors)
}
