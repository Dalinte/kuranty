// Поздний город: путь по Tab. Поворот города снимает arch.ts.
//   WHO=scene PART=lesson,tab npm run shot -- --size 1366x768 --query "?play&seed=1" --steps tools/steps/late.ts
import type { Page } from 'playwright-core'
import { load } from './state.ts'

const { PART = 'lesson,tab', TAB = 'station-gl:12,station-bc:12,astro-cs:9,station-gl:2' } = process.env
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const parts = PART.split(','), errors: string[] = []
  // Первая загрузка должна кончиться: иначе новый забег затрёт подложенное сохранение.
  await page.waitForFunction('window.game && window.game.game.view.run', undefined, { timeout: 30000 })
  page.on('pageerror', (e) => errors.push(e.message))
  const open = async (city: string, hour: number) => {
    const r = await load(page, city, (s) => s.phase === 'build' && s.hour === hour)
    await page.evaluate(`document.querySelectorAll('.hint').forEach((h) => h.remove())`); await page.mouse.move(683, 20)
    return r
  }
  const over = async (k: Awaited<ReturnType<typeof open>>['k'], ring: number, sector: number) => { const p = await k.place(ring, sector); await page.mouse.move(p.x, p.y, { steps: 3 }); await k.wait(450) }
  if (parts.includes('lesson')) {
    const seen = await page.evaluate(`(() => { const { game, dial } = window.game, p = dial.place({ cell: { ring: 0, sector: 3 } }); return { ...p, first: !!game.view.run.setup.script } })()`) as { x: number; y: number; first: boolean }
    await page.mouse.move(seen.x, seen.y, { steps: 3 }); await page.waitForTimeout(500)
    console.log('· обучение:', seen.first); await shot('late-lesson')
  }
  if (parts.includes('tab')) for (const [city, hour] of TAB.split(',').map((x) => x.split(':') as [string, string])) {
    const { k, s } = await open(city, Number(hour)), name = `late-tab-${city}-${hour}`
    k.say(city, 'час', hour, 'зданий', s.rings.flat().filter(Boolean).length)
    await page.keyboard.down('Tab'); await k.wait(700); await shot(name)
    if (hour === '12') { const c = s.rings.flatMap((r, ring) => r.map((b, sector) => ({ b, ring, sector }))).filter((x) => x.b)[Math.floor(s.rings.flat().filter(Boolean).length * 0.72)]!; await over(k, c.ring, c.sector); await shot(name + '-hover') }
    await page.keyboard.up('Tab')
  }
  if (errors.length) throw new Error(errors.join('; '))
}
