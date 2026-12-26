// Поздний город: сколько идёт показ, что видно, кто принёс больше всего.
import { kit, type Shot } from './qa-kit.ts'
import { load } from './state.ts'
export default async (k0: ReturnType<typeof kit>, shot: Shot) => {
  const { page, say } = k0; await page.setViewportSize({ width: 1366, height: 768 })
  for (const [f, hour, sp] of [['station-gl', 1, 1], ['station-gl', 6, 1], ['station-gl', 12, 1], ['station-gl', 12, 4], ['station-bc', 6, 4], ['astro-cs', 9, 1]] as const) {
    const { k, s } = await load(page, f, (x) => x.hour === hour && x.phase === 'build').catch((e) => { say(f, hour, String(e)); return {} as never }); if (!k) continue
    const n = s.rings.flat().filter(Boolean).length, tag = `${f}-${hour}-x${sp}`; await shot(tag)
    for (let i = 0; i < 3; i++) { if (await page.evaluate(`[...document.querySelectorAll('.hud .speed.on')].at(-1)?.innerText.includes('${sp}')`)) break; await page.keyboard.press('KeyF') }
    if (sp === 1 && hour === 12) { await page.keyboard.down('Tab'); await k.wait(500); await shot(tag + '-tab'); await page.keyboard.up('Tab'); const p = await k.place(1, 3); await page.mouse.move(p.x, p.y); await k.wait(350); await shot(tag + '-card'); const f0 = await k.get('v.forecast.coins'); await page.keyboard.press('KeyE'); await k.wait(450); say('поворот позднего кольца', f0, '→', await k.get('v.forecast.coins')); await shot(tag + '-turned'); await page.keyboard.press('KeyZ'); await k.wait(200) }
    const t = Date.now(); await k.click('.key'); await k.wait(sp === 1 ? 5000 : 1500); await shot(tag + '-play'); await k.idle(); say('ПОКАЗ', f, 'час', hour, `×${sp}`, 'зданий', n, ((Date.now() - t) / 1000).toFixed(1), 'с'); await k.wait(500); await shot(tag + '-after')
  }
}
