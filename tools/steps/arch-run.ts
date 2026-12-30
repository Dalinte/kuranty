// Первая ратуша от начала до конца, только мышью и клавишами: карточки, показ рукой, постройка, поворот города рукой, клавишами, колесом и кнопкой по очереди.
//   WHO=arch FROM=1 TO=8 npm run shot -- --size 1366x768 --steps tools/steps/arch-run.ts
// FROM и TO: раунды. Начать с середины можно, когда прошлый прогон дошёл до неё: он оставляет сохранение каждого раунда. SEE=3,4 раунды, где показ не пропускают.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { core } from '../../src/core/index.ts'
import { unlocked } from '../../src/core/profile.ts'
import type { RunState } from '../../src/core/types.ts'
import { before } from './path.ts'
import { kit } from './qa-kit.ts'

interface Point { x: number; y: number }
const { FROM = '1', TO = '8', SEE = '', SEED = 'арка 1', TAG = '' } = process.env, file = (hour: number) => `.shots/arch-run${TAG}-${hour}.json`
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const k = kit(page), { get, wait, say } = k, snap = (name: string) => shot(`run${TAG}-${name}`), see = SEE.split(',').map(Number)
  await k.ready()
  if (+FROM > 1 && existsSync(file(+FROM))) await page.evaluate((v) => { localStorage.clear(); for (const [a, b] of Object.entries(JSON.parse(v) as Record<string, string>)) localStorage.setItem(a, b) }, readFileSync(file(+FROM), 'utf8'))
  else {
    // Игрок только что прошёл урок и пришёл в ратушу.
    const profile = before(2)
    const { state } = core.start({ seed: SEED, tower: 'townhall', hand: 'hour', guilds: ['bakers', 'bakers'], open: { ...unlocked(profile).open, calm: true } })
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
      const arch = /арка|арки/i.test(t)
      if (arch) { await wait(1500); await snap(`card-${hour}`) }
      await wait(520); await page.keyboard.press('Space'); await wait(1150)
      // Рука показывает поворот: досматриваем, как игрок.
      if (/Здания под ней получат/.test(t)) { await wait(2300); await snap(`demo-${hour}`); await wait(4200) }
    }
    const h = await k.hint()
    if (h && !texts.has(h)) { texts.add(h); say(`раунд ${hour}, записка:`, JSON.stringify(h)); if (/кра[йя]|арк/i.test(h)) await snap(`note-${hour}`) }
    if (h && /ускорить|начинает сверху/.test(h)) await k.click('.hint-ok')
  }
  /** Точка обода под углом от двенадцати, в градусах. */
  const rim = (deg: number, r = 5.36) => get<Point>(`(() => { const a = ${deg} * Math.PI / 180, p = G.stage.camera.position.clone().set(Math.sin(a) * ${r}, 0.1, -Math.cos(a) * ${r}), q = G.stage.project(p); return { x: q.x, y: q.y } })()`)
  /** Повернуть город туда, где прогноз выше всего. */
  const spin = async () => {
    if (!(await get<boolean>('v.turns'))) return
    const run = await get<RunState>('v.run'), n = run.rings[0]!.length, wide = n > 12 ? 2 : 1, notches = n / wide, now = run.turned ?? 0, was = core.forecast(run).coins
    const best = Array.from({ length: notches }, (_, i) => { const p = core.preview(run, [{ type: 'spin', to: i * wide }]); return { to: i * wide, coins: p.ok ? p.forecast.coins : -1 } }).sort((a, b) => b.coins - a.coins)[0]!
    if (best.coins <= was) return
    const far = ((best.to - now) / wide + notches) % notches, k = far > notches / 2 ? far - notches : far, way = ['рука', 'клавиши', 'колесо', 'кнопка'][how++ % 4]!
    if (way === 'рука') {
      const from = k > 0 ? 200 : 160, all = (k * 360) / notches, p = await rim(from), points = Math.max(6, Math.round(Math.abs(all) / 8))
      await page.mouse.move(p.x, p.y, { steps: 2 }); await page.mouse.down()
      for (let i = 1; i <= points; i++) { const q = await rim(from + (all * i) / points); await page.mouse.move(q.x, q.y) }
      await wait(160); if (how < 6) await snap(`drag-${hour}`)
      await page.mouse.up()
    } else if (way === 'клавиши') for (let i = 0; i < Math.abs(k); i++) { await page.keyboard.press(k > 0 ? 'KeyE' : 'KeyQ'); await wait(130) }
    else if (way === 'колесо') { const p = await rim(90, 3); await page.mouse.move(p.x, p.y); for (let i = 0; i < Math.abs(k); i++) { await page.mouse.wheel(0, k > 0 ? 100 : -100); await wait(130) } }
    else for (let i = 0; i < Math.abs(k); i++) { await page.locator(`.twist.${k > 0 ? 'right' : 'left'}`).click(); await wait(90) }
    await wait(620)
    const after = await get<{ at: number; coins: number; tool: unknown; arch: unknown }>('({ at: v.run.turned ?? 0, coins: v.forecast.coins, tool: v.tool, arch: v.forecast.parts })')
    if (after.at !== best.to || after.coins !== best.coins || after.tool) bad.push(`раунд ${hour}, ${way}: обещано ${best.coins} на месте ${best.to}, вышло ${after.coins} на ${after.at}`)
    spins.push(`${hour}:${way} ${k > 0 ? '+' : ''}${k} ${was}→${after.coins}`)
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
