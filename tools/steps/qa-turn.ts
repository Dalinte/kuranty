// Поворот клавишами: примерка, два нажатия, Esc, пробел, кнопки во время примерки. Потом вид позднего города.
import { kit, type Shot } from './qa-kit.ts'
import { load } from './state.ts'
export default async (k0: ReturnType<typeof kit>, shot: Shot) => {
  const { page, say } = k0; await page.setViewportSize({ width: 1366, height: 768 })
  const open = async () => (await load(page, 'station-gl', (s) => s.hour === 12 && s.phase === 'build')).k
  const now = (k: ReturnType<typeof kit>) => k.get<{ r: string; c: number; f: number; p: boolean; t: string | null }>(`({ r: v.run.rings.map((r) => r.findIndex(Boolean)).join('/'), c: v.run.coils, f: v.forecast?.coins ?? 0, p: v.playing, t: v.tool ? JSON.stringify(v.tool) : null })`)
  const k = await open(), p = await k.place(1, 20); await page.mouse.move(p.x, p.y); await k.wait(400); await shot('hover')
  const board = () => page.evaluate(`document.querySelector('.forecast')?.innerText.replace(/\\n/g, ' ')`)
  const series = async (name: string, keys: string[], gap = 120) => { const a = await now(k); for (const x of keys) { await page.keyboard.press(x); await k.wait(gap) } const b = await now(k), bb = await board(); await k.wait(1100); const c = await now(k); say(name, '| до', JSON.stringify(a), '| сразу', JSON.stringify(b), bb, '| потом', JSON.stringify(c)); if (c.p) { await k.idle() } }
  await page.keyboard.press('KeyE'); await k.wait(350); await shot('preview'); await k.wait(800); await shot('settled'); say('поворот и отмена', JSON.stringify(await now(k))); await page.keyboard.press('KeyZ'); await k.wait(400); say('отменил', JSON.stringify(await now(k)))
  await series('E E', ['KeyE', 'KeyE']); await page.keyboard.press('KeyZ'); await k.wait(300); say('одна отмена после двух', JSON.stringify(await now(k))); await page.keyboard.press('KeyZ'); await k.wait(300)
  await series('E Q', ['KeyE', 'KeyQ']); await series('E Esc', ['KeyE', 'Escape']); say('экранов', await page.locator('.screen').count())
  await page.keyboard.press('KeyE'); await k.wait(100); await page.keyboard.press('KeyZ'); await k.wait(900); say('E и сразу отмена', JSON.stringify(await now(k)))
  // Карточка, путь, здания издалека.
  for (const [r, s] of [[1, 3], [0, 15], [1, 9]]) { const q = await k.place(r!, s!); await page.mouse.move(q.x, q.y); await k.wait(350); await shot(`card-${r}-${s}`) }
  await page.mouse.move(20, 500); await page.keyboard.down('Tab'); await k.wait(500); await shot('tab'); const q = await k.place(1, 5); await page.mouse.move(q.x, q.y); await k.wait(350); await shot('tab-hover'); await page.keyboard.up('Tab'); await k.wait(200); await shot('city')
  await series('E и сразу пробел', ['KeyE', 'Space'], 60); await k.idle(); await k.wait(900); await shot('crown')
  const x = await load(page, 'station-bc', (s) => s.hour === 10 && s.phase === 'build'); await shot('city-bc'); await x.k.wait(200)
}
