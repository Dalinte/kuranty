// Показ на обычной скорости по кадрам: первый ход урока, ход с мельницей, пекарня.
//   WHO=scene TURNS=1,2 npm run shot -- --size 1366x768 --query "?play" --steps tools/steps/story.ts
// EVERY=0.4 шаг между кадрами в секундах игрока, SPEED=2 быстрая скорость, CALM=1 «Меньше движения», LIVE=1 запись в настоящем времени, STILL=1 только стройка, без показа.
import type { Page } from 'playwright-core'

type Put = [offer: number, ring: number, sector: number]
const TURNS: Put[] = [[0, 0, 0], [0, 0, 2], [0, 0, 3], [0, 1, 6], [0, 1, 7], [0, 0, 6], [0, 1, 0], [0, 0, 1], [1, 0, 7], [0, 0, 5], [0, 0, 0], [1, 1, 0]]
const { EVERY = '0.45', SPEED = '1', STILL, CALM, LIVE, TAG = '' } = process.env, want = (process.env.TURNS ?? '1,2').split(',').map(Number)
/** Завести ключ и снять весь ход кадрами. Время сцены идёт по команде, поэтому кадры не зависят от занятой машины. */
export async function film(page: Page, shot: (name: string) => Promise<void>, name: string, every: number) {
  await page.evaluate('(() => { const { stage, game } = window.game; window.tempo = stage.speed; game.launch(); stage.speed = 0 })()')
  for (let k = 0; k < 300 && await page.evaluate('window.game.game.view.playing'); k++) {
    await page.evaluate(`(() => { const { stage } = window.game; for (let left = ${every} * window.tempo; left > 0; left -= 1 / 60) stage.step(Math.min(left, 1 / 60)) })()`); await page.waitForTimeout(40)
    await shot(`${name}-play-${String(k).padStart(2, '0')}`)
  }
  await page.evaluate('window.game.stage.speed = window.tempo')
}

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const errors: string[] = [], run = <T>(code: string) => page.evaluate(code) as Promise<T>, wait = (ms: number) => page.waitForTimeout(ms)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.waitForFunction('window.game', undefined, { timeout: 30000 })
  await run(`(() => { localStorage.clear(); localStorage.setItem('kuranty.settings', JSON.stringify({ speed: ${SPEED}, calm: ${!!CALM} })) })()`); await page.reload()
  await page.waitForFunction('window.game && window.game.game.view.run', undefined, { timeout: 30000 }); await wait(1500)
  for (const [i, [offer, ring, sector]] of TURNS.slice(0, Math.max(...want)).entries()) {
    const n = i + 1, name = `story${TAG}-${String(n).padStart(2, '0')}`, seen = want.includes(n)
    // Новинка посреди экрана ждёт щелчка.
    if (await page.locator('.novelty').count()) { await page.mouse.click(683, 40); await wait(900) }
    await run('window.game.game.pick(' + offer + ')'); await wait(150)
    if (seen) { const p = await run<{ x: number; y: number }>(`window.game.dial.place({ cell: { ring: ${ring}, sector: ${sector} } })`); await page.mouse.move(p.x, p.y, { steps: 4 }); await wait(600); await shot(`${name}-try`) }
    await run(`window.game.game.clickCell({ ring: ${ring}, sector: ${sector} })`); await wait(seen ? 900 : 200)
    if (seen) await shot(`${name}-built`)
    if (!seen || STILL) { await run('(() => { const g = window.game.game; g.launch(); g.launch() })()'); await wait(900); continue }
    if (LIVE) {
      // Как видит игрок: сцена и числа интерфейса идут в настоящем времени, миллисекунды стоят в имени кадра.
      await run('window.game.game.launch()')
      for (const t = Date.now(); await run<boolean>('window.game.game.view.playing');) await shot(`${name}-live-${String(Date.now() - t).padStart(5, '0')}`)
    } else await film(page, shot, name, Number(EVERY))
    await wait(1200)
    await shot(`${name}-after`)
  }
  if (errors.length) throw new Error(errors.join('; '))
}
