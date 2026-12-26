// Подсказки всех предметов стола и все страницы справочника.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k
  await k.seasoned()
  await page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ['bakers', 'gardeners'], step: 0, seed: 'снимок' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`); await wait(1300)
  await shot('town')
  const els = await page.evaluate(`[...document.querySelectorAll('button, .hud *')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 20 && b.height > 14 && e.checkVisibility() && (e.tagName === 'BUTTON' || e.children.length < 6) }).map((e) => { const b = e.getBoundingClientRect(); return [e.tagName + '.' + (e.getAttribute('class') ?? ''), b.x + b.width / 2, b.y + b.height / 2] })`) as [string, number, number][]
  const seen = new Set<string>()
  for (const [c, x, y] of els.slice(0, 70)) { await page.mouse.move(x, y); await wait(170); const t = await page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`) as string; if (t && !seen.has(t)) { seen.add(t); say('ТИП', c.slice(0, 40), JSON.stringify(t)) } }
  for (const [r, s] of [[0, 1], [0, 4], [1, 2]]) { const p = await k.place(r!, s!); await page.mouse.move(p.x, p.y); await wait(350); say('УЧАСТОК', r, s, JSON.stringify(await page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`))) }
  await shot('cell')
}
