// Края стола: отмена после каждого действия, снос, полный запас, частые щелчки, правая кнопка.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k
  await k.seasoned(); await page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ['bakers', 'gardeners'], step: 0, seed: 'края' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`); await wait(1200)
  const snap = () => k.get<string>(`JSON.stringify({ r: v.run.rings.map((r) => r.map((b) => b?.id ?? 0)), coils: v.run.coils, coins: v.run.coins, built: v.run.built, offers: v.run.offers.map((o) => o && o.id) })`)
  const put = async () => { const b = await k.best(); if (!b) return false; await k.click('.watch', b.offer); await wait(100); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(80); await page.mouse.click(p.x, p.y); await wait(250); return true }
  const cell = () => k.get<{ x: number; y: number }>(`(() => { for (let r = 0; r < v.run.rings.length; r++) for (let s = 0; s < v.run.rings[r].length; s++) if (v.run.rings[r][s]) return G.dial.place({ cell: { ring: r, sector: s } }) })()`)
  const check = async (name: string, act: () => Promise<unknown>) => { const a = await snap(); await act(); await wait(300); const b = await snap(); await page.keyboard.press('KeyZ'); await wait(300); const c = await snap(); say(name, a === b ? 'НИЧЕГО НЕ ИЗМЕНИЛО' : 'сработало', '| отмена', a === c ? 'вернула' : 'НЕ ВЕРНУЛА ' + a + ' => ' + b + ' => ' + c, '|', await k.get(`document.querySelector('.toast, .note, .hint.on')?.innerText ?? ''`)) }
  await check('постройка', put)
  await check('поворот E', async () => { const p = await cell(); await page.mouse.move(p.x, p.y); await wait(120); await page.keyboard.press('KeyE') })
  await check('новый набор R', () => page.keyboard.press('KeyR'))
  await check('снос X', async () => { await page.keyboard.press('KeyX'); await wait(150); const p = await cell(); await page.mouse.move(p.x, p.y); await wait(200); await shot('demolish'); await page.mouse.click(p.x, p.y); await wait(200) })
  if ((await k.state()).tool) await page.mouse.click(700, 60, { button: 'right' })
  const before = await k.state(); for (let i = 0; i < 6; i++) await k.click('.watch', 0); await wait(200); say('шесть щелчков по часам: инструмент', (await k.state()).tool, 'построено', (await k.state()).built, 'было', before.built)
  await k.click('.watch', 1); await page.mouse.click(960, 560, { button: 'right' }); await wait(200); say('правая кнопка сняла выбор', (await k.state()).tool === null); await page.mouse.click(960, 560, { button: 'right' }); await wait(300); await shot('right'); say('вторая правая кнопка открыла', JSON.stringify(await page.evaluate('document.querySelector(".screen")?.innerText ?? ""'))); if (await page.locator('.screen').count()) await page.keyboard.press('Escape')
  await wait(500); await put(); const r = (await k.state()).rev; const key = (await k.at('.key'))!; for (let i = 0; i < 8; i++) await page.mouse.click(key.x, key.y, { delay: 10 }); await k.idle(); await wait(300); say('восемь щелчков по ключу: оборот был', r, 'стал', (await k.state()).rev, (await k.state()).phase); await shot('spam')
  // Пустые обороты без построек: предупредит ли игра и куда денутся лишние витки.
  for (let i = 0; i < 3 && (await k.state()).phase === 'build'; i++) { const a = await k.state(); await k.click('.key'); await wait(250); if (i === 0) await shot('empty-launch'); await page.keyboard.press('Space'); await k.idle(); await wait(250); const b = await k.state(); say('пустой оборот: витков', a.coils, '→', b.coils, 'монет', a.coins, '→', b.coins, b.phase) }
  await wait(1500); await shot('after')
}
