// Поворот клавишей на астрономических часах: обещанное и полученное для каждого кольца.
import { existsSync, readFileSync } from 'node:fs'
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, file = '.shots/qa2-Астрономические.json'; if (!existsSync(file)) throw new Error('сначала сыграй astro')
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.evaluate((v) => { localStorage.clear(); for (const [a, b] of Object.entries(JSON.parse(v) as Record<string, string>)) localStorage.setItem(a, b) }, readFileSync(file, 'utf8')); await page.reload(); await k.ready(); await wait(1200); await k.click('.thing.at-clock .thing-name'); await wait(3500)
  const rings = await k.get<number>('v.run.rings.length')
  for (let r = 0; r < rings; r++) for (const by of [1, -1]) {
    const want = await k.get<{ was: number; now: number }>(`(() => { const was = v.forecast.coins; g.rotate(${r}, ${by}); const now = g.view.forecast.coins; g.undo(); return { was, now } })()`)
    const free = await k.get<{ s: number; x: number; y: number }[]>(`v.run.rings[${r}].map((b, s) => b ? null : ({ s, ...G.dial.place({ cell: { ring: ${r}, sector: s } }) })).filter(Boolean)`)
    let miss = 0; for (const c of free) { await page.mouse.move(c.x, c.y); await wait(30); if (await k.get('v.hoverRing') !== r) miss++ }
    const c = free[0]!; await page.mouse.move(c.x, c.y); await wait(150); const over = await k.get('v.hoverRing'); if (by === 1) await shot(`hover-${r}`)
    await page.keyboard.press(by === 1 ? 'KeyE' : 'KeyQ'); await wait(400); const got = await k.get<number>('v.forecast.coins'); say('кольцо', r, by, 'мышь видит', over, 'пустых', free.length, 'промахов', miss, '| было', want.was, 'обещано', want.now, 'вышло', got, got === want.now ? 'ВЕРНО' : 'РАСХОДИТСЯ'); if (over === r) await shot(`after-${r}-${by}`)
    await page.keyboard.press('KeyZ'); await wait(300)
  }
}
