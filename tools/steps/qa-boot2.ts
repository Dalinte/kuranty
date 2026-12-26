// Верстак: подсказка у чертежа знаков и у рубина. Игра без моделей: что видит игрок после «Начать игру».
import { wheels } from '../../src/content/index.ts'
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, tips = () => page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`), url = page.url(); await page.setViewportSize({ width: 1366, height: 768 })
  await k.seasoned(`{ wheels: ${JSON.stringify(wheels.map((w) => w.id))}, wins: { kitchen: 2 } }`); await k.click('.thing.at-clock .thing-name'); await wait(1500)
  for (const css of ['.pick.layout', '.medal']) for (let i = 0; i < 2; i++) { const a = await k.at(css, i); if (!a) continue; await page.mouse.move(a.x, a.y, { steps: 3 }); await wait(350); say('ТИП', css, i, JSON.stringify(await tips())) }
  await k.click('.pick.tower[data-id=kitchen]'); await wait(900); for (let i = 0; i < 4; i++) { const b = await page.locator('.pick.step').nth(i).boundingBox({ timeout: 800 }).catch(() => null); if (b) say('рубин', i, Math.round(b.width), '×', Math.round(b.height), 'точек') }
  await k.click('.pick.step', 1); await wait(700); await shot('rubies'); say('ступени', JSON.stringify(await page.evaluate(`[...document.querySelectorAll('.pick.step.on')].map((e) => e.dataset.id)`)))
  await page.route('**/*.glb', (r) => r.abort()); await page.evaluate('localStorage.clear()'); await page.goto(url); await wait(4000); await shot('noglb-menu'); await page.locator('.thing.at-clock .thing-name').click({ timeout: 3000 }).catch(() => {}); await wait(4000); await shot('noglb-play'); say('без моделей', JSON.stringify(await page.evaluate('document.body.innerText.slice(0, 200)')), JSON.stringify(k.errors.slice(0, 3)))
}
