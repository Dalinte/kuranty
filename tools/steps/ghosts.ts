// Призраки и алхимики в игре: снос оставляет привидение, витки, значки, показ.
import type { Page } from 'playwright-core'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const open = { rubies: 400, wheels: [] as string[], runs: 9, wins: { kitchen: 3, townhall: 0, station: 0 }, seen: { buildings: [], gears: [], signs: [], hourRules: [] }, hints: ['heart', 'silver', 'gears', 'forks', 'signs', 'special', 'steps'].map((s) => 'open-' + s), systems: ['heart', 'silver', 'gears', 'forks', 'signs', 'special', 'steps'], records: { bestRevolution: 0, bestChime: 1, fastestWin: {} } }
  open.wheels = (await page.evaluate('[]')) as string[]
  await page.waitForFunction('window.game', undefined, { timeout: 25000 })
  const all = ['mainspring', 'gardeners', 'clockmakers', 'lunatics', 'smugglers', 'alchemists', 'ghosts', 'townhall', 'station', 'astro', 'minute', 'heavy', 'generous', 'reverse', 'lame', 'moon', 'copperbox', 'silverbox', 'toolbox', 'goldbox', 'secretbox', 'widestand', 'fairground', 'suburb', 'pocket', 'signs', 'nightbox', 'paperbox', 'steelbox', 'moresigns', 'craftbox']
  await page.evaluate((p) => { localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify({ v: 1, data: p })) }, { ...open, wheels: all })
  await page.reload(); await page.waitForFunction('window.game', undefined, { timeout: 25000 }); await page.waitForTimeout(1200)
  await page.getByText('Новый забег', { exact: true }).first().click(); await page.waitForTimeout(1200)
  await shot('all-setup')
  await page.keyboard.press('Escape'); await page.waitForTimeout(500)
  await page.getByText('Сердце башни', { exact: true }).first().click(); await page.waitForTimeout(1500); await shot('all-heart'); await page.keyboard.press('Escape'); await page.waitForTimeout(500)
  await page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ['ghosts', 'alchemists'], step: 0, seed: 'туман' })`)
  await page.waitForTimeout(1500)
  const auto = `(() => { const g = window.game.game, v = g.view; if (v.choice) { if (v.choice.type === 'fork') g.choose(0); else { g.choose(0); if (v.tool) { const c = v.allowed[0]; c ? g.clickCell(c) : (g.drop(), g.choose(-1)) } } return 'choice' }
    let best = null; v.run.offers.forEach((o, i) => { if (!o) return; g.pick(i); for (const c of v.allowed) { g.hoverCell(c); const p = v.preview; if (p && p.ok) { const d = p.diff + (o.id === 'keeper' || o.id === 'seance' || o.id === 'knell' ? 60 : 0); if (!best || d > best.d) best = { d, i, c } } } g.drop() })
    if (best) { g.pick(best.i); g.clickCell(best.c) } g.hoverCell(null); return 'build' })()`
  for (let t = 0; t < 9; t++) {
    for (let k = 0; k < 4 && await page.evaluate('!!window.game.game.view.choice'); k++) { await page.evaluate(auto); await page.waitForTimeout(300) }
    if (await page.evaluate(`window.game.game.view.run.phase !== 'build'`)) break
    await page.evaluate(auto); await page.waitForTimeout(250)
    if (t === 5) {
      // Снос молотком: на месте здания остаётся привидение, если в городе есть сторожка.
      await page.keyboard.press('KeyX')
      const p = await page.evaluate(`(() => { const G = window.game, c = G.game.view.allowed.find((c) => G.game.view.run.rings[c.ring][c.sector].id === 'market') ?? G.game.view.allowed[0]; G.game.hoverCell(c); return G.dial.place({ cell: c }) })()`) as { x: number; y: number }
      await page.mouse.move(p.x, p.y); await page.waitForTimeout(400); await shot('all-demolish')
      await page.mouse.click(p.x, p.y); await page.waitForTimeout(700)
      console.log('снесено', await page.evaluate('window.game.game.view.run.demolished'), 'привидений', await page.evaluate(`window.game.game.view.run.rings.flat().filter((b) => b?.id === 'ghost').length`))
    }
    await page.evaluate('window.game.game.launch()'); await page.waitForTimeout(t === 7 ? 1800 : 150)
    if (t === 7) await shot('all-show')
    await page.evaluate('window.game.game.view.playing && window.game.game.launch()'); await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 30000 }); await page.waitForTimeout(200)
  }
  await shot('all-town')
}
