// Первая ратуша от начала до конца, только мышью и клавишами: карточки, постройка, поворот города щелчком, рукой и клавишами по очереди.
//   WHO=arch FROM=1 TO=8 npm run shot -- --size 1366x768 --steps tools/steps/arch-run.ts
// FROM и TO: раунды. Начать с середины можно, когда прошлый прогон дошёл до неё: он оставляет сохранение каждого раунда. SEE=3,4 раунды, где показ не пропускают.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { core } from '../../src/core/index.ts'
import { unlocked } from '../../src/core/profile.ts'
import type { Side } from '../../src/core/types.ts'
import { before } from './path.ts'
import { kit } from './qa-kit.ts'

interface Way { sector: number; side: Side; diff: number | null }
interface Point { x: number; y: number }
const { FROM = '1', TO = '8', SEE = '', SEED = 'арка 1', TAG = '' } = process.env, file = (hour: number) => `.shots/arch-run${TAG}-${hour}.json`
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const k = kit(page), { get, wait, say } = k, snap = (name: string) => shot(`run${TAG}-${name}`), see = SEE.split(',').map(Number)
  await k.ready()
  if (+FROM > 1 && existsSync(file(+FROM))) await page.evaluate((v) => { localStorage.clear(); for (const [a, b] of Object.entries(JSON.parse(v) as Record<string, string>)) localStorage.setItem(a, b) }, readFileSync(file(+FROM), 'utf8'))
  else {
    // Игрок только что прошёл урок и пришёл в ратушу.
    const profile = before(2)
    const { state } = core.start({ seed: SEED, tower: 'townhall', hand: 'hour', guilds: ['bakers', 'bakers'], step: 0, open: { ...unlocked(profile).open, calm: true } })
    await page.evaluate(([p, r]) => { localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify({ v: 1, data: p })); localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: r })) }, [profile, state] as const)
  }
  await page.reload(); await k.ready(); await wait(900); await get('g.resume()'); await wait(1200)

  const texts = new Set<string>(), spins: string[] = [], bad: string[] = []
  let hour = 0, how = 0, lost = 0, renewed = 0
  /** Карточки и записки: прочесть, снять первую арочную, закрыть как игрок. */
  const cards = async () => {
    for (let i = 0; i < 6; i++) {
      const el = page.locator('.novelty.on').first()
      if (!(await el.count())) break
      const t = (await el.innerText()).replace(/\s+/g, ' ').trim()
      if (!texts.has(t)) { texts.add(t); say(`раунд ${hour}, карточка:`, t.slice(0, 150)) }
      if (/Арка|арки/.test(t)) { await wait(1500); await snap(`card-${hour}`) }
      await wait(520); await page.keyboard.press('Space'); await wait(1150)
    }
    const h = await k.hint()
    if (h && !texts.has(h)) { texts.add(h); say(`раунд ${hour}, записка:`, JSON.stringify(h)); if (/кра[йя]|арк/i.test(h)) await snap(`note-${hour}`) }
    if (h && /ускорить/.test(h)) await k.click('.hint-ok')
  }
  const rim = (angle: number, r = 5.4) => get<Point>(`(() => { const p = G.stage.camera.position.clone().set(Math.sin(${angle}) * ${r}, 0.1, -Math.cos(${angle}) * ${r}), q = G.stage.project(p); return { x: q.x, y: q.y } })()`)
  const angle = (sector: number) => get<number>(`(() => { const n = v.run.rings[0].length, step = Math.PI * 2 / n, u = v.run.arch.under, a = (${sector} + 0.5) * step - (u === null ? 0 : (u + 0.5) * step); return Math.atan2(Math.sin(a), Math.cos(a)) })()`)
  const spin = async () => {
    const list = await get<Way[]>('v.stops'), best = [...list].sort((a, b) => (b.diff ?? 0) - (a.diff ?? 0))[0]
    if (!best || (best.diff ?? 0) <= 0) return
    const was = await get<number>('v.forecast.coins'), way = ['щелчок', 'рука', 'клавиши'][how++ % 3]!, last = (await get<number>('v.run.rings.length')) - 1
    const a = await angle(best.sector)
    if (way === 'щелчок') {
      // У нижнего сектора бонус выбирает мышь: левая половина берёт левый, правая правый.
      const p = await k.place(last, best.sector), low = list.some((x) => x.sector === best.sector && x.side !== best.side)
      if (low) p.x += best.side === 'left' ? -16 : 16
      await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(220)
      const aim = await get<{ sector: number } | null>('v.aim')
      if (aim?.sector !== best.sector) bad.push(`раунд ${hour}: мышь над сектором ${best.sector + 1}, а видит ${aim ? aim.sector + 1 : 'ничего'}, участок ${JSON.stringify(await get('v.hover'))}, сверху ${await page.evaluate(`(() => { const e = document.elementFromPoint(${p.x}, ${p.y}); return e.tagName + ' ' + e.className })()`)}, повороты ${JSON.stringify(list)}`)
      if (how < 3) await snap(`aim-${hour}`)
      await page.mouse.click(p.x, p.y)
    } else if (way === 'рука') {
      // Нижний сектор подъезжает с той стороны, куда его тянут.
      const from = best.side === 'left' ? (a > 0 ? a - Math.PI * 2 : a) : a < 0 ? a + Math.PI * 2 : a, p = await rim(from, 4.4)
      await page.mouse.move(p.x, p.y, { steps: 2 }); await page.mouse.down()
      for (let i = 1; i <= 14; i++) { const q = await rim(from * (1 - i / 14), 4.4); await page.mouse.move(q.x, q.y, { steps: 2 }) }
      await wait(160); if (how < 4) await snap(`drag-${hour}`)
      await page.mouse.up()
    } else {
      const n = list.filter((x) => x.side === best.side).findIndex((x) => x.sector === best.sector) + 1
      for (let i = 0; i < n; i++) { await page.keyboard.press(best.side === 'left' ? 'KeyQ' : 'KeyE'); await wait(110) }
      await wait(330); if (how < 5) await snap(`keys-${hour}`)
      await wait(520)
    }
    await wait(620)
    const now = await get<{ under: number | null; coins: number; tool: unknown }>('({ under: v.run.arch.under, coins: v.forecast.coins, tool: v.tool })')
    if (now.under !== best.sector || now.coins !== was + best.diff! || now.tool) bad.push(`раунд ${hour}, ${way}: сектор ${best.sector + 1}, обещано ${was + best.diff!}, вышло ${now.coins}, под аркой ${now.under === null ? 'никого' : now.under + 1}`)
    spins.push(`${hour}:${way} +${best.diff}`)
  }

  for (let guard = 0; guard < 70; guard++) {
    await k.idle(); await wait(260)
    const s = await k.state()
    if (s.hour !== hour && s.phase === 'build') { hour = s.hour; writeFileSync(file(hour), await page.evaluate('JSON.stringify(localStorage)') as string); if (hour > +TO) break }
    await cards()
    // Проиграл раунд: начинаем его с первого хода, как живой игрок. Город прежний, здания придут другие.
    if (await get('!!v.failed') && lost < 8) {
      lost++; await wait(1600); if (lost === 1) await snap(`lost-${hour}`)
      say(`раунд ${s.hour} проигран: ${(await page.locator('.novelty-card.failed h2').innerText()).replace(/\s+/g, ' ')}`)
      await page.getByRole('button', { name: 'Начать с первого хода' }).click(); await wait(1500); continue
    }
    if (s.phase === 'won' || (await get('!!v.failed'))) { await wait(2200); await snap('end'); say('КОНЕЦ:', s.phase, 'раунд', s.hour, (await page.locator('.screen.on').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 240)); break }
    if (s.phase === 'choice') {
      await wait(450); await k.click('button.gift'); await wait(350)
      const at = await get<Point | null>(`(() => { let b = null; for (const c of v.allowed) { g.hoverCell(c); const d = v.preview?.ok ? v.preview.diff : -1; if (!b || d > b.d) b = { c, d } } g.hoverCell(null); return b ? G.dial.place({ cell: b.c }) : null })()`)
      if (at) { await page.mouse.move(at.x, at.y, { steps: 2 }); await wait(150); await page.mouse.click(at.x, at.y); await wait(420) }
      continue
    }
    // На первом ходу раунда карточка ждёт, пока плашка раунда сядет на место.
    if (s.turn === 1) { await wait(2200); await cards() }
    // Первый щелчок раунда может посадить на место его плашку, тогда здание ставим ещё раз.
    for (let i = 0; i < 6 && (await get<number>('v.run.built')) < (await get<number>('v.rules.builds')); i++) {
      let b = await k.best()
      // Ни одно здание почти не поможет: обновляем поднос, как советует игра.
      while (b && b.diff < (await get<number>('v.forecast.coins')) * 0.04 && await page.locator('.tools .refresh:not(.veiled):not([aria-disabled=true])').count()) { await page.locator('.tools .refresh').click(); await wait(700); renewed++; b = await k.best() }
      if (!b) break
      await page.keyboard.press(`Digit${b.offer + 1}`); await wait(90)
      const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 2 }); await wait(110); await page.mouse.click(p.x, p.y); await wait(480)
    }
    if (!(await get<number>('v.run.built'))) bad.push(`раунд ${hour}: здание не встало`)
    // Карточка могла дождаться, пока сядет плашка раунда, и лежать поверх города.
    await cards()
    await spin()
    await cards()
    await page.mouse.move(24, 420)
    if (s.turn === 2) { await wait(700); await snap(`town-${hour}`) }
    await page.keyboard.press('Space'); await wait(160)
    if (see.includes(hour)) { for (let i = 0; i < 5 && (await get('v.playing')); i++) { await wait(1300); await snap(`play-${hour}-${s.turn}-${i}`) } await k.idle() }
    else { await page.keyboard.press('Space'); await k.idle() }
    const e = await get<{ taken: number[]; coins: number }>('({ taken: v.run.taken, coins: v.run.coins })')
    say(`раунд ${s.hour} ход ${s.turn}: цель ${s.pay}, монет ${e.coins}, ходы ${e.taken.join('+')}`)
  }
  say('повороты:', spins.length, spins.join(', '), '| обновлений:', renewed, '| проигранных раундов:', lost)
  if (k.errors.length) bad.push(...k.errors)
  if (bad.length) throw new Error('\n' + bad.join('\n'))
}
