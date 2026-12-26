// Поворот в плотном городе: то ли кольцо видит свободная рука и видно ли, что изменилось.
import { kit, type Shot } from './qa-kit.ts'
import { load } from './state.ts'
type C = { ring: number; sector: number; x: number; y: number; id: string }
export default async (k0: ReturnType<typeof kit>, shot: Shot) => {
  const { page, say } = k0; await page.setViewportSize({ width: 1366, height: 768 })
  for (const [f, hour] of [['station-gl', 12], ['station-bc', 9], ['astro-cs', 9]] as const) {
    const { k } = await load(page, f, (x) => x.hour === hour && x.phase === 'build')
    const all = await k.get<C[]>(`v.run.rings.flatMap((r, i) => r.map((b, s) => b && ({ ring: i, sector: s, id: b.id, ...G.dial.place({ cell: { ring: i, sector: s } }) })).filter(Boolean))`), bad: string[] = []
    for (const c of all) { await page.mouse.move(c.x, c.y); await k.wait(35); const h = await k.get<{ r: number | null; c: { ring: number; sector: number } | null }>('({ r: v.hoverRing, c: v.hover })'); if (h.r !== c.ring) bad.push(`${c.id} ${c.ring}:${c.sector}→кольцо ${h.r}`) }
    say(f, 'зданий', all.length, 'мышь на участке здания, а кольцо другое:', bad.length, bad.join(', '))
    const a = all.find((c) => bad.some((b) => b.includes(`${c.ring}:${c.sector}→`))) ?? all[0]!; await page.mouse.move(a.x, a.y); await k.wait(350); await shot(`${f}-aim`)
    const q = await k.get<{ x: number; y: number }>(`G.dial.place({ cell: { ring: ${a.ring}, sector: ${a.sector + 1} } })`)
    await page.mouse.down(); await page.mouse.move((a.x + q.x) / 2, (a.y + q.y) / 2, { steps: 5 }); await page.mouse.move(q.x, q.y, { steps: 6 }); await k.wait(350); await shot(`${f}-drag`); say('тяну', a.id, 'кольцо', a.ring, 'в руке', JSON.stringify(await k.get('v.tool')), 'прогноз', await k.get('v.forecast.coins'), JSON.stringify(await page.evaluate(`document.querySelector('.forecast')?.innerText`)))
    await page.mouse.up(); await k.wait(450); await shot(`${f}-dropped`); await page.keyboard.press('KeyZ'); await k.wait(300)
  }
}
