// Полный забег настоящей мышью и клавишами. Настройки через окружение:
//   WHO=qa PLAY=first npm run shot -- --steps tools/steps/play.ts            первый запуск с обучением
//   PLAY=townhall GUILDS=bakers,gardeners TURNS=6                            бывалый игрок на ратуше, первые ходы
//   LAZY=1 ставит здания наугад и чаще проигрывает
import type { Page } from 'playwright-core'
import { readFileSync } from 'node:fs'

type Point = { x: number; y: number }
const E = process.env, mode = E.PLAY ?? 'first', guilds = (E.GUILDS ?? 'bakers,ringers').split(','), limit = Number(E.TURNS ?? 60)

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const name = `${E.WHO ?? 'qa'}-${mode}`, wait = (ms: number) => page.waitForTimeout(ms)
  const get = <T>(code: string) => page.evaluate(`(() => { const G = window.game, g = G?.game, v = g?.view; return ${code} })()`) as Promise<T>
  const ready = () => page.waitForFunction('window.game', undefined, { timeout: 25000 })
  const say = (...a: unknown[]) => console.log('·', ...a)
  const center = async (css: string, n = 0): Promise<Point | null> => { const b = await page.locator(css).locator('visible=true').nth(n).boundingBox({ timeout: 1500 }).catch(() => null); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
  const click = async (p: Point | null) => { if (!p) return false; await page.mouse.move(p.x, p.y, { steps: 4 }); await wait(60); await page.mouse.click(p.x, p.y); return true }
  /** Подсказки обучения без действия закрываются кнопкой. */
  const understood = async () => { for (let i = 0; i < 4; i++) { const p = await center('.hint.on .hint-ok'); if (!p) return; await click(p); await wait(420) } }

  await page.evaluate('localStorage.clear()')
  if (mode !== 'first') {
    const seasoned = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
    await page.evaluate(`localStorage.setItem('kuranty.2.profile', JSON.stringify(${seasoned}))`)
  }
  await page.reload(); await ready(); await wait(1500)
  await shot(`${name}-menu`)
  if (mode === 'first') await click(await center('.thing.at-clock .thing-name'))
  else {
    await click(await center('.thing.at-clock .thing-name')); await wait(900)
    await shot(`${name}-setup`)
    await page.evaluate(`window.game.game.newRun({ tower: '${mode}', hand: '${E.HAND ?? 'hour'}', guilds: ${JSON.stringify(guilds)}, step: 0, seed: '${E.SEED ?? 'мышь'}' })`)
    await page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`)
  }
  await page.waitForFunction('window.game.game.view.run', undefined, { timeout: 8000 })
  await wait(1200)
  await page.keyboard.press('KeyF'); await page.keyboard.press('KeyF')

  let turns = 0, reloaded = false, tried = false, shots = 0
  for (let guard = 0; guard < 260 && turns < limit; guard++) {
    const s = await get<{ phase: string; choice: string | null; tool: string | null; hour: number; turn: number; rev: number; coins: number; coils: number; pay: number; playing: boolean }>(`({ phase: v.run?.phase, choice: v.choice?.type ?? null, tool: v.tool?.type ?? null, hour: v.run?.hour, turn: v.run?.turn, rev: v.run?.revolution, coins: v.run?.coins, coils: v.run?.coils, pay: v.run?.plan.payment, playing: v.playing })`)
    if (s.playing) { await wait(200); continue }
    if (s.phase === 'won' || s.phase === 'lost') { await wait(1800); await shot(`${name}-${s.phase}`); say('конец забега:', s.phase, 'час', s.hour, 'оборотов', s.rev); break }
    await understood()
    if (s.phase === 'choice') {
      await wait(700)
      if (shots < 6) { shots++; await shot(`${name}-choice-${s.hour}-${s.choice}`) }
      if (s.choice === 'fork') { await click(await center('.door', E.LAZY ? 1 : 0)); await wait(900); continue }
      if (s.choice === 'gear') { await click(await center('button.gift', 0)); await wait(600); if (await get<boolean>(`v.choice?.type === 'gear'`)) await click(await center('.choice-foot .link', 1)); await wait(400); continue }
      await click(await center(s.choice === 'master' ? '.master .brass' : 'button.gift', 0)); await wait(500)
      const at = await get<Point | null>(`(() => { const c = v.allowed[Math.floor(v.allowed.length / 2)]; return c ? G.dial.place({ cell: c }) : null })()`)
      if (!at) { say('награду некуда применить', s.choice); await get(`g.choose(-1)`); continue }
      await click(at); await wait(700)
      continue
    }
    // Лучшее место ищет сама игра, а рука идёт туда мышью.
    const plan = await get<{ offer: number; at: Point; cell: { ring: number; sector: number }; diff: number } | null>(`(() => {
      let best = null
      v.run.offers.forEach((o, i) => { if (!o) return; g.pick(i); for (const c of v.allowed) { g.hoverCell(c); const p = v.preview, d = ${E.LAZY ? 'Math.random() * 100' : 'p && p.ok ? p.diff : -1'}; if (p && p.ok && (!best || d > best.diff)) best = { offer: i, cell: c, diff: d } } g.drop() })
      g.hoverCell(null)
      return best && { ...best, at: G.dial.place({ cell: best.cell }) }
    })()`)
    if (plan) {
      if (turns % 3 === 2) await page.keyboard.press(`Digit${plan.offer + 1}`); else await click(await center('.watch', plan.offer))
      await wait(250)
      if (await get<string | null>('v.tool?.type ?? null') !== 'build') { say('часы не взялись мышью, ход', s.rev); await get(`g.pick(${plan.offer})`) }
      await page.mouse.move(plan.at.x, plan.at.y, { steps: 6 }); await wait(300)
      const hover = await get<{ ring: number; sector: number } | null>('v.hover')
      if (hover?.ring !== plan.cell.ring || hover?.sector !== plan.cell.sector) say('мышь видит другой участок', JSON.stringify(hover), 'вместо', JSON.stringify(plan.cell))
      if (turns < 3 || turns === 7) await shot(`${name}-try-${s.rev}`)
      if (hover?.ring === plan.cell.ring && hover?.sector === plan.cell.sector) await page.mouse.click(plan.at.x, plan.at.y)
      else { await get(`g.clickCell(${JSON.stringify(plan.cell)})`) }
      await wait(420)
      if (await get<number>('v.run.built') === 0) say('здание не встало, ход', s.rev, JSON.stringify(plan))
    }
    await understood()
    if (!tried && s.rev >= 4 && s.coils >= 2) {
      // Кольцо: клавиша, отмена, потом перетаскивание мышью.
      tried = true
      const before = await get<string>('JSON.stringify(v.run.rings.map((r) => r.map((b) => b?.id ?? 0)))')
      const p = (await get<Point>(`G.dial.place({ cell: { ring: 0, sector: 0 } })`))
      await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(150)
      await page.keyboard.press('KeyE'); await wait(400)
      say('поворот клавишей', before !== await get<string>('JSON.stringify(v.run.rings.map((r) => r.map((b) => b?.id ?? 0)))'))
      await page.keyboard.press('KeyZ'); await wait(300)
      say('отмена вернула кольцо', before === await get<string>('JSON.stringify(v.run.rings.map((r) => r.map((b) => b?.id ?? 0)))'))
      const q = await get<Point>(`G.dial.place({ cell: { ring: 0, sector: 1 } })`)
      await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move((p.x + q.x) / 2, (p.y + q.y) / 2, { steps: 6 }); await page.mouse.move(q.x, q.y, { steps: 8 }); await wait(200)
      await shot(`${name}-drag`)
      await page.mouse.up(); await wait(500)
      say('перетаскивание повернуло кольцо', before !== await get<string>('JSON.stringify(v.run.rings.map((r) => r.map((b) => b?.id ?? 0)))'))
      await understood()
      await page.keyboard.down('Tab'); await wait(500); await shot(`${name}-chain`); await page.keyboard.up('Tab')
    }
    if (turns % 2) await page.keyboard.press('Space'); else await click(await center('.key'))
    await wait(350)
    if (turns === 1 || turns === 9) { await wait(900); await shot(`${name}-show-${s.rev}`) }
    if (!reloaded && turns === 4) {
      reloaded = true
      await page.reload(); await ready(); await wait(1500)
      await shot(`${name}-reloaded`)
      await click(await center('.thing.at-clock .thing-name')); await wait(1200)
      say('после перезагрузки: оборот', await get<number>('v.run?.revolution'), 'ждали', s.rev + 1)
      await page.keyboard.press('KeyF'); await page.keyboard.press('KeyF')
    }
    await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 40000 })
    await wait(300)
    const t = await get<{ coins: number; phase: string }>('({ coins: v.run?.coins, phase: v.run?.phase })')
    say(`час ${s.hour} ход ${s.turn}: плата ${s.pay}, монет ${t.coins}, витков ${s.coils}, ${t.phase}`)
    turns++
  }
  await shot(`${name}-end`)
}
