// Путь новичка мышью: RUN=2…7 ставит профиль перед этим забегом, дальше игрок ходит сам, берёт лучшее число и читает всё, что ему показали.
//   WHO=lead RUN=2 TURNS=4 npm run shot -- --steps tools/steps/path.ts
import type { Page } from 'playwright-core'
import { openings, school } from '../../src/content/guide.ts'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const n = Number(process.env.RUN ?? 2), turns = Number(process.env.TURNS ?? 4), wait = (ms: number) => page.waitForTimeout(ms)
  const systems = openings.slice(0, n - 1).map((o) => o.system), old = systems.slice(0, -1)
  const known = ['market', 'field', 'mill', 'bakery', 'house', 'chapel', ...(n > 2 ? ['tavern', 'barn', 'square', 'pier'] : []), ...(n > 3 ? ['bakeshop', 'weighhouse', 'post'] : []), ...(n > 4 ? ['keymaker'] : [])]
  const profile = { rubies: n === 3 ? 5 : n > 3 ? 8 : 0, wheels: ['mainspring', ...(n > 3 ? ['townhall'] : [])], runs: n - 1, wins: { kitchen: 0 }, seen: { buildings: known, gears: [], signs: [], hourRules: [] },
    hints: [...school.flatMap((r) => r.turns.flatMap((t) => t.notes.map((x) => x.id))), ...old.map((s) => 'new-' + s)], systems, records: { bestRevolution: 205, bestChime: 2.5, fastestWin: { kitchen: 12 } } }
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
  await page.evaluate((p) => { localStorage.clear(); localStorage.setItem('kuranty.settings', '{"speed":4}'); localStorage.setItem('kuranty.2.profile', JSON.stringify({ v: 1, data: p })) }, profile)
  await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(1200)
  const get = <T>(code: string) => page.evaluate(`(() => { const g = window.game.game, v = g.view; return ${code} })()`) as Promise<T>
  let cards = 0
  /** Прочесть и закрыть всё, что игра показала сама. */
  const read = async (where: string) => {
    for (let i = 0; i < 3; i++) {
      const card = page.locator('.novelty, [class*=novelty]').filter({ has: page.locator('button') }).last()
      if (!(await card.isVisible().catch(() => false))) break
      console.log(`  ${where} карточка: ${(await card.innerText()).replace(/\s+/g, ' ')}`)
      await wait(700); await shot(`path-${n}-card${++cards}`)
      await page.keyboard.press('Space'); await wait(1300)
    }
    const note = (await page.evaluate(`document.querySelector('.hint.on p')?.textContent ?? ''`)) as string
    if (note) console.log(`  ${where} записка: «${note}»`)
  }
  await read('меню')
  if (n === 3) {
    await page.click('.thing.at-box .thing-name'); await wait(1500); await shot(`path-${n}-heart`)
    await page.locator('.wheel:not(.owned)').first().click({ timeout: 3000 }).catch(() => console.log('  колесо не щёлкается')); await wait(700)
    const buy = page.getByRole('button', { name: /Купить|Завести/ }).first(); if (await buy.isVisible().catch(() => false)) await buy.click()
    await wait(1200); console.log('  колёса:', await get('v.profile.wheels.join()'), 'рубины', await get('v.profile.rubies')); await shot(`path-${n}-bought`)
    await page.getByRole('button', { name: 'Вернуться к столу' }).click().catch(() => {}); await wait(900)
  }
  await page.click('.thing.at-clock'); await wait(1600)
  if (!(await get('!!v.run'))) { await shot(`path-${n}-bench`); await page.getByRole('button', { name: 'Завести часы' }).click(); await wait(1600) }
  console.log(`  забег: ${await get('v.run.setup.tower + ", " + v.run.setup.guilds.join("+") + ", витки " + v.run.coils')}`)
  await wait(1800); await read('начало'); await shot(`path-${n}-start`)
  for (let t = 0; t < turns; t++) {
    const pick = await get<{ offer: number; ring: number; sector: number; diff: number } | null>(`(() => { let best = null; v.run.offers.forEach((o, offer) => { if (!o) return; g.pick(offer); for (const c of [...v.allowed]) { g.hoverCell(c); const d = v.preview?.ok ? v.preview.diff : -1; if (!best || d > best.diff) best = { offer, ...c, diff: d } } g.hoverCell(null); g.drop() }); return best })()`)
    if (pick) {
      await page.locator('.watch:not(.pocket)').nth(pick.offer).click(); await wait(200)
      const p = (await page.evaluate(`window.game.dial.place({ cell: { ring: ${pick.ring}, sector: ${pick.sector} } })`)) as { x: number; y: number }
      await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(120); await page.mouse.click(p.x, p.y); await wait(350)
    }
    console.log(`  ход ${t + 1}: новое на подносе ${await get(`[...v.fresh].join() || 'нет'`)}, беру ${await get(`v.run.rings.flat().filter(Boolean).length + ' зданий'`)}, ход принесёт ${await get('v.forecast?.coins')}`)
    await page.keyboard.press('Space'); await wait(450); await page.keyboard.press('Space')
    await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 15000 }); await wait(900)
    await read(`после хода ${t + 1}`)
    if (await get('!!v.choice')) {
      console.log('  подарок:', await get(`v.choice.type + ' ' + (v.choice.options ?? []).map((o) => o.reward ?? o).join(' или ')`)); await shot(`path-${n}-gift`)
      await get(`(() => { const c = v.choice; g.choose(0); if (c.type !== 'gear' && c.type !== 'fork') g.clickCell(v.allowed[0]) })()`); await wait(2600); await read('после подарка')
    }
    if (await get(`v.run && (v.run.phase === 'lost' || v.run.phase === 'won')`)) break
  }
  console.log(`  итог: раунд ${await get('v.run.hour')}, ${await get('v.run.phase')}`); await shot(`path-${n}-end`)
}
