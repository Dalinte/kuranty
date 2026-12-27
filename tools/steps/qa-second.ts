// После первого забега: сердце, покупка, второй и третий забег. Записываем каждую новую подсказку.
import { readFileSync } from 'node:fs'
import { kit, type Shot } from './qa-kit.ts'
type K = ReturnType<typeof kit>
export const run = async (k: K, shot: Shot, tag: string, limit = 40) => {
  const { page, wait, say } = k; let n = 0, last = ''; const seen = new Set<string>()
  const read = async () => { for (let i = 0; i < 4; i++) { const h = await k.hint(); if (!h) return; if (h !== last) { last = h; say('ПОДСКАЗКА', JSON.stringify(h)); await shot(`${tag}-hint-${n++}`) } if (!(await k.click('.hint.on .hint-ok'))) return; await wait(450) } }
  await wait(1300); await shot(`${tag}-start`)
  for (let g = 0; g < limit; g++) {
    await k.idle(); await wait(250); await read(); const s = await k.state()
    if (s.phase === 'won' || s.phase === 'lost') { await wait(1300); await shot(`${tag}-${s.phase}`); say('КОНЕЦ', s.phase, s.hour, JSON.stringify((await page.evaluate('document.querySelector(".screen")?.innerText ?? ""') as string))); return s.phase }
    if (s.phase === 'choice') {
      await wait(500); if (!seen.has(s.choice!)) { seen.add(s.choice!); await shot(`${tag}-choice-${s.choice}`) }
      say('ВЫБОР', s.choice, JSON.stringify(await page.evaluate('document.querySelector(".screen")?.innerText ?? ""')))
      await k.click(s.choice === 'fork' ? '.door' : s.choice === 'master' ? '.master .brass' : 'button.gift'); await wait(450)
      const c = await k.get<{ x: number; y: number } | null>(`v.allowed.length ? G.dial.place({ cell: v.allowed[v.allowed.length >> 1] }) : null`)
      if (c) { await page.mouse.move(c.x, c.y); await wait(200); if (g < 9) await shot(`${tag}-apply-${s.choice}`); await page.mouse.click(c.x, c.y); await wait(400) }
      if ((await k.state()).phase === 'choice' && (await k.state()).choice === s.choice) await k.click('.choice-foot .link', 1)
      await wait(300); continue
    }
    const b = await k.best()
    if (b) { await k.click('.watch', b.offer); await wait(150); await read(); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(120); await page.mouse.click(p.x, p.y); await wait(250); await read() }
    const t = await k.state(); if (g % 6 === 1) await shot(`${tag}-turn-${s.rev}`)
    await k.click('.key'); await wait(200); await page.keyboard.press('Space'); await k.idle(); const e = await k.state()
    say(`час ${s.hour} ход ${s.turn}: монет ${s.coins}→${e.coins}, плата ${s.pay}, витков ${t.coils}, поставлено ${t.built}, ${e.phase}`)
  }
}
export default async (k: K, shot: Shot) => {
  const { page, wait, say } = k
  const p = JSON.parse(readFileSync('tools/steps/qa-profile1.json', 'utf8'))
  await page.evaluate((v) => { localStorage.clear(); localStorage.setItem('kuranty.2.profile', v) }, JSON.stringify(p))
  await page.reload(); await k.ready(); await wait(2000); await shot('menu'); say('меню', await k.hint())
  await k.text('Сердце башни'); await wait(1200); await shot('heart'); say('сердце', await k.hint())
  const wheels = await page.evaluate(`[...document.querySelectorAll('.wheel')].map((w) => [w.dataset.id, w.className, w.getAttribute('aria-label')])`) as string[][]
  say('колёса', JSON.stringify(wheels))
  const n = wheels.findIndex((w) => /can|open|ready|avail/.test(w[1]!)); const at = await page.locator('.wheel').nth(Math.max(0, n)).boundingBox()
  if (at) { await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2); await wait(500); await shot('heart-hover'); await page.mouse.down(); await wait(1500); await page.mouse.up(); await wait(900); await shot('heart-bought') }
  say('рубины', await k.get('v.profile?.rubies ?? localStorage["kuranty.2.profile"].slice(0, 160)'))
  await page.keyboard.press('Escape'); await wait(500); await k.click('.thing.at-clock .thing-name'); await wait(1200); await shot('setup'); say('сбор', JSON.stringify(await page.evaluate('document.body.innerText')))
  const s = await k.state(); if (!s.phase) { await k.click('.brass'); await wait(900) }
  await run(k, shot, 'run2')
}
