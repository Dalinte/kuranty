// Поздний город: путь по Tab, поворот клавишами и кольцо под мышью.
//   WHO=scene PART=lesson,tab,keys,stuck npm run shot -- --size 1366x768 --query "?play&seed=1" --steps tools/steps/late.ts
import type { Page } from 'playwright-core'
import { load } from './state.ts'

const { PART = 'lesson,tab,keys,stuck', TAB = 'station-gl:12,station-bc:12,astro-cs:9,station-gl:2' } = process.env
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
    console.log('· обучение:', seen.first, 'кольцо под мышью:', await page.evaluate('window.game.game.view.hoverRing')); await shot('late-lesson')
  }
  if (parts.includes('tab')) for (const [city, hour] of TAB.split(',').map((x) => x.split(':') as [string, string])) {
    const { k, s } = await open(city, Number(hour)), name = `late-tab-${city}-${hour}`
    k.say(city, 'час', hour, 'зданий', s.rings.flat().filter(Boolean).length)
    await page.keyboard.down('Tab'); await k.wait(700); await shot(name)
    if (hour === '12') { const c = s.rings.flatMap((r, ring) => r.map((b, sector) => ({ b, ring, sector }))).filter((x) => x.b)[Math.floor(s.rings.flat().filter(Boolean).length * 0.72)]!; await over(k, c.ring, c.sector); await shot(name + '-hover') }
    await page.keyboard.up('Tab')
  }
  if (parts.includes('keys')) {
    const { k, s } = await open('station-gl', 12), ring = 1, sector = 7, uid = s.rings[ring]![sector]!.uid
    const where = async () => { const p = await k.get<{ x: number; y: number }>(`G.dial.place({ building: ${uid} })`); return `${p.x.toFixed(0)},${p.y.toFixed(0)}` }
    const next = async () => { const p = await k.place(ring, sector + 1); return `${p.x.toFixed(0)},${p.y.toFixed(0)}` }
    await shot('late-ring-none'); await over(k, 0, 7); await shot('late-ring-0'); await over(k, ring, sector); await shot('late-ring-1')
    k.say('дом стоит', await where(), 'соседний сектор', await next())
    await page.keyboard.press('KeyE'); await k.wait(480); k.say('клавиша E, примерка:', await where(), await k.get<string>('JSON.stringify(v.tool)'), 'прибавок', await k.get<number>('Object.values(v.preview.gains).filter(Boolean).length')); await shot('late-keys')
    await k.wait(700); k.say('засчитано:', await where(), 'в руке', await k.get<string>('JSON.stringify(v.tool)')); await shot('late-keys-done')
    await page.keyboard.press('KeyZ'); await k.wait(500); k.say('отмена:', await where())
    // То же кольцо рукой: картинка должна совпасть с клавишей.
    const a = await k.place(ring, sector), b = await k.place(ring, sector + 1)
    await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 12 }); await k.wait(480); k.say('перетаскивание:', await where(), await k.get<string>('JSON.stringify(v.tool)')); await shot('late-drag'); await page.mouse.move(a.x, a.y, { steps: 12 }); await page.mouse.up(); await k.wait(400)
  }
  if (parts.includes('stuck')) {
    // Витки кончились: кольцо дёргается и остаётся там, докуда их хватило. Город без бесплатных поворотов.
    const { k, s } = await open('late', 6), ring = 1, sector = s.rings[ring]!.findIndex((b) => b), uid = s.rings[ring]![sector]!.uid
    const where = async () => { const p = await k.get<{ x: number; y: number }>(`G.dial.place({ building: ${uid} })`); return `${p.x.toFixed(0)},${p.y.toFixed(0)}` }
    await over(k, ring, sector); await page.evaluate('window.game.game.view.run.coils = 1'); k.say('дом стоит', await where())
    for (let i = 1; i <= 3; i++) { await page.keyboard.press('KeyE'); await k.wait(40); const jerk = await where(), ok = await k.get<boolean>('v.preview.ok'); await k.wait(350); k.say('один виток, нажатие', i, ok ? 'можно' : 'нельзя', 'рывок', jerk, 'встало', await where()) }
    await k.wait(900); k.say('в конце', await where(), await k.get<string>('JSON.stringify(v.tool)'))
  }
  if (errors.length) throw new Error(errors.join('; '))
}
