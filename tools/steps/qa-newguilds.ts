// Карточки четырёх новых гильдий, карман и снос глазами игрока.
import * as content from '../../src/content/index.ts'
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, tips = () => page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`) as Promise<string>, read = new Set<string>()
  await page.setViewportSize({ width: 1366, height: 768 })
  for (const [guilds, seed] of [[['alchemists', 'ghosts'], 'котёл'], [['lunatics', 'smugglers'], 'ночь'], [['alchemists', 'ghosts'], 'склеп']] as const) {
    await k.seasoned(`{ wheels: ${JSON.stringify(content.wheels.map((w) => w.id))} }`)
    await page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ${JSON.stringify(guilds)}, step: 0, seed: '${seed}' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => { if (!s.classList.contains('choice')) s.remove() })`); await wait(1500)
    const gifts = async () => {
        for (let c = 0; c < 4 && (await k.state()).phase === 'choice'; c++) { const x = await k.state(); await k.click(x.choice === 'fork' ? '.door' : x.choice === 'master' ? '.master .brass' : 'button.gift'); await wait(350); const at = await k.get<{ x: number; y: number } | null>('v.allowed.length ? G.dial.place({ cell: v.allowed[0] }) : null'); if (at) { await page.mouse.move(at.x, at.y); await page.mouse.click(at.x, at.y); await wait(300) } }
    }
    await gifts()
    for (let t = 0; t < 7; t++) {
      const s = await k.state(); if (s.phase !== 'build') break
      for (let i = 1; i <= 3; i++) { const id = await k.get<string | null>(`v.run.offers[${i - 1}]?.id ?? null`); if (!id || read.has(id)) continue; read.add(id); const a = await k.at('.watch', i); if (!a) continue; await page.mouse.move(a.x, a.y); await wait(170); say('КАРТОЧКА', JSON.stringify(await tips())) }
      if (t === 0) { await k.click('.watch', 1); await wait(150); await shot(`pocket-${seed}-hand`); await k.click('.watch', 0); await wait(400); await shot(`pocket-${seed}-in`); say('карман', JSON.stringify(await k.get('v.run.pocket')), 'инструмент', (await k.state()).tool, 'построено', (await k.state()).built) }
      if (t === 1) { await page.keyboard.press('Digit0'); await wait(200); const c = await k.get<{ x: number; y: number } | null>('v.allowed.length ? G.dial.place({ cell: v.allowed[4] }) : null'); if (c) { await page.mouse.move(c.x, c.y); await page.mouse.click(c.x, c.y); await wait(350) } say('из кармана', JSON.stringify(await k.get('v.run.pocket')), 'построено', (await k.state()).built) }
      if (t === 3) { await page.keyboard.press('KeyX'); await wait(150); const c = await k.get<{ x: number; y: number } | null>('v.allowed.length ? G.dial.place({ cell: v.allowed.at(-1) }) : null'); if (c) { await page.mouse.move(c.x, c.y); await wait(250); await shot(`demolish-${seed}`); await page.mouse.click(c.x, c.y); await wait(600); await shot(`demolished-${seed}`); await page.mouse.move(c.x + 1, c.y); await wait(250); say('на месте сноса', JSON.stringify(await tips())) } }
      const b = await k.best(); if (b) { await page.keyboard.press(`Digit${b.offer + 1}`); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y); await wait(60); await page.mouse.click(p.x, p.y); await wait(180) }
      await k.click('.key'); await wait(150); await page.keyboard.press('Space'); await k.idle(); await wait(650)
      await gifts()
    }
    await shot(`city-${seed}`)
  }
}
