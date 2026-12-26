// Длинный забег старательного игрока: сбор мышью, шестерни, повороты, улучшения. Записывает каждый час, после сбоя продолжает.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { wheels } from '../../src/content/index.ts'
import { kit, type Shot } from './qa-kit.ts'
type P = { x: number; y: number }
export const long = async (k: ReturnType<typeof kit>, shot: Shot, tower: string, guilds: string[], budget = 200, o: { seed?: string; ids?: string[]; master?: boolean; until?: number; wheels?: string[]; tag?: string } = {}) => {
  const { page, wait, say } = k, t0 = Date.now(), file = `.shots/${process.env.TAG ?? 'qa2'}-${o.tag ?? tower}.json`, tips = () => page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`) as Promise<string>
  const screen = () => page.evaluate(`[...document.querySelectorAll('.screen')].at(-1)?.innerText ?? ''`) as Promise<string>
  await page.setViewportSize({ width: 1366, height: 768 })
  if (o.seed) {
    await k.seasoned(`{ wheels: ${JSON.stringify(wheels.map((w) => w.id))}, hints: [${['heart', 'silver', 'gears', 'forks', 'signs', 'special', 'steps'].map((x) => `'open-${x}'`)}, 'master', 'early', 'ghost'] }`)
    await page.evaluate(`window.game.game.newRun({ tower: '${tower}', hand: 'hour', guilds: ${JSON.stringify(o.ids)}, step: 0, seed: '${o.seed}' })`); await page.evaluate(`document.querySelectorAll('.screen').forEach((e) => { if (!e.classList.contains('choice')) e.remove() })`); await wait(1300)
  } else if (existsSync(file)) { await page.evaluate((v) => { localStorage.clear(); for (const [a, b] of Object.entries(JSON.parse(v) as Record<string, string>)) localStorage.setItem(a, b) }, readFileSync(file, 'utf8')); await page.reload(); await k.ready(); await wait(1200); await k.click('.thing.at-clock .thing-name'); await wait(1200); say('продолжаю', JSON.stringify(await k.state())) }
  else {
    await k.seasoned(`{ rubies: 5, wheels: ${JSON.stringify(o.wheels ?? wheels.map((w) => w.id))} }`)
    await k.click('.thing.at-clock .thing-name'); await wait(900); await shot('setup')
    await page.locator('.pick.tower', { hasText: tower }).first().click(); await wait(700)
    for (const g of guilds) if (!(await page.locator('.pick.guild.on', { hasText: g }).count())) { await page.locator('.pick.guild', { hasText: g }).first().click(); await wait(650) }
    await wait(200); await shot('setup-ready'); await k.text('Завести часы'); await wait(1700)
  }
  const speed = async (n: number) => { for (let i = 0; i < 3; i++) { if (await page.evaluate(`[...document.querySelectorAll('.hud .speed.on')].at(-1)?.innerText.includes('${n}')`)) return; await page.keyboard.press('KeyF'); await wait(60) } }
  const seen = new Set<string>(), notes = new Set<string>(), timed = new Set<string>(); let hour = 0, last = ''
  const read = async () => { for (let i = 0; i < 3; i++) { const h = await k.hint(); if (!h) return; if (!notes.has(h)) { notes.add(h); say('ЗАПИСКА', JSON.stringify(h)); await shot('note-' + notes.size) } if (!(await k.click('.hint.on .hint-ok'))) return; await wait(350) } }
  // Примерка поворота: кольцо в руке, прогноз читаем, потом отпускаем обратно.
  const spin = () => k.get<{ ring: number; by: 1 | -1; gain: number } | null>(`(() => { let b = null; for (let r = 0; r < v.run.rings.length; r++) { if (!v.run.rings[r].some(Boolean)) continue; for (const by of [1, -1]) { g.dragRing(r, by); const p = v.preview; if (p?.ok && (!b || p.diff > b.gain)) b = { ring: r, by, gain: p.diff }; g.drop() } } return b })()`)
  for (let i = 0; i < 150; i++) {
    await k.idle(); await wait(110); await read(); const s = await k.state()
    if (s.phase === 'won' || s.phase === 'lost') { await wait(1400); await shot('end'); say('КОНЕЦ', s.phase, 'час', s.hour, JSON.stringify(await screen())); return }
    if (s.hour !== hour) { hour = s.hour; if (o.until && hour > o.until) { say('ХВАТИТ, час', hour); return } if (s.phase === 'build' && !o.seed) { writeFileSync(file, await page.evaluate('JSON.stringify(localStorage)') as string); await wait(400); await shot(`hour-${hour}`) } if ((Date.now() - t0) / 1000 > budget) { say('время вышло, час', hour); return } }
    if (s.phase === 'choice') {
      await wait(520); const t = await screen(); if (t !== last) { last = t; say('ВЫБОР', s.choice, 'час', s.hour, JSON.stringify(t.slice(0, 420))) }
      if (!seen.has('c' + s.choice)) { seen.add('c' + s.choice!); await shot('choice-' + s.choice) }
      if (s.choice === 'fork') { await k.click('.door', i % 2); await wait(350); continue }
      const full = await k.get<boolean>('v.run.shaft.length >= v.rules.gearSlots')
      if (s.choice === 'gear' && full) { await k.text('Отказаться от награды'); await wait(300); if (await page.getByText('Да', { exact: true }).count()) await k.text('Да'); await wait(300); continue }
      await k.click(s.choice === 'master' ? '.master .brass' : 'button.gift'); await wait(330)
      const at = await k.get<P | null>(`(() => { let b = null; for (const c of v.allowed) { g.hoverCell(c); const d = v.preview?.ok ? v.preview.diff : -1; if (!b || d > b.d) b = { c, d } } g.hoverCell(null); return b ? G.dial.place({ cell: b.c }) : null })()`)
      if (at) { await page.mouse.move(at.x, at.y, { steps: 2 }); await wait(150); if (!seen.has('p' + s.choice)) { seen.add('p' + s.choice!); await shot('put-' + s.choice) } await page.mouse.click(at.x, at.y); await wait(330) }
      const e = await k.state(); if (e.phase === 'choice' && e.choice === s.choice && at) say('награда не легла мышью', s.choice, JSON.stringify(at), await tips())
      continue
    }
    // Новые здания читаем с подноса, как игрок.
    for (let j = 0; j < 3; j++) { const n = await k.get<string | null>(`v.run.offers[${j}]?.id ?? null`); if (!o.seed && n && !seen.has(n)) { seen.add(n); const a = await k.at('.watch', j); if (a) { await page.mouse.move(a.x, a.y); await wait(170); say('КАРТОЧКА', JSON.stringify(await tips())) } } }
    for (let j = 0; j < 3; j++) { const a = await k.get<boolean>(`v.run.shaft.length < v.rules.gearSlots && v.run.coils >= 6`); if (a) { await k.click('.ware', j); await wait(200) } }
    let b = await k.best(); for (let j = 0; j < 3 && !(o.master && hour > 3) && (await k.state()).coils > 7 && hour > 3 && (b?.diff ?? 0) < (await k.get<number>('v.forecast.coins')) * 0.12; j++) { await page.keyboard.press('KeyR'); await wait(230); b = await k.best() ?? b }
    if ((!b || b.diff <= 0) && (await k.state()).coils > 3) { await page.keyboard.press('KeyR'); await wait(250); b = await k.best() ?? b }
    if (o.tag) say('ПОДНОС, час', hour, 'ход', s.turn, JSON.stringify(await k.get(`(() => { const r = []; v.run.offers.forEach((x, i) => { if (!x) return; g.pick(i); const l = []; for (const c of v.allowed) { g.hoverCell(c); const p = v.preview; if (p?.ok) l.push(p.diff) } g.drop(); l.sort((a, b) => b - a); r.push(x.id + ' ' + (l[0] ?? '-') + ', мест не хуже 9/10: ' + l.filter((d) => d >= l[0] * 0.9).length) }); g.hoverCell(null); return r })()`)), 'прогноз', await k.get('v.forecast.coins'))
    if (b) {
      await page.keyboard.press(`Digit${b.offer + 1}`); await wait(70); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y, { steps: 2 }); await wait(90)
      const h = await k.get<{ ring: number; sector: number } | null>('v.hover'); if (h?.ring !== b.ring || h?.sector !== b.sector) say('МИМО', b.ring, b.sector, 'видит', JSON.stringify(h))
      await page.mouse.click(p.x, p.y); await wait(170); if (!(await k.state()).built) say('не встало', JSON.stringify(b), await tips())
    }
    const hire = () => k.get<{ fee: number; gain: number; ring: number; sector: number; id: string } | null>(`(() => { const fee = v.rules.masterCost; if (!fee || fee > v.run.coils) return null; const was = v.forecast.coins; g.hireMode(); let b = null; for (const c of v.allowed) { g.hoverCell(c); const p = v.preview; if (p?.ok && (!b || p.diff > b.gain)) b = { fee, gain: p.diff, ...c, id: v.run.rings[c.ring][c.sector].id } } g.drop(); g.hoverCell(null); return b })()`)
    if (hour >= 4) { const m = await hire(), r = await spin(), w = await k.get<number>('v.run.coils'); if (m || r) say('ВЫБОР НА ВИТКИ, час', hour, 'запас', w, '| мастер', m ? `${m.id} +${m.gain} за ${m.fee}` : 'не хватает', '| поворот', r ? `+${r.gain}` : 'нет', '| прогноз', await k.get('v.forecast.coins')) }
    for (let j = 0; j < 3 && hour >= 4 && o.master !== false && !(o.tag && await k.get<boolean>('v.rules.crank > 0 && v.run.coins + v.forecast.coins < v.run.plan.payment')); j++) {
      const m = await hire(); if (!m || m.gain <= 0) break
      await page.keyboard.press('KeyV'); await wait(150); const p = await k.place(m.ring, m.sector); await page.mouse.move(p.x, p.y); await wait(200); if (!seen.has('hire')) { seen.add('hire'); await shot('hire') }
      const h = await k.get<{ ring: number; sector: number } | null>('v.hover'); if (h?.ring !== m.ring || h?.sector !== m.sector) { say('МАСТЕР МИМО', m.ring, m.sector, 'видит', JSON.stringify(h)); await page.keyboard.press('KeyV'); break }
      await page.mouse.click(p.x, p.y); await wait(300); const now = await k.get<{ c: number; f: number }>('({ c: v.run.coils, f: v.forecast.coins })'); say('мастер', m.id, '+' + m.gain, 'за', m.fee, 'осталось', now.c, 'прогноз', now.f)
    }
    for (let j = 0; j < 2 && (j === 0 || (await k.state()).coils > 4); j++) { const r = await spin(); if (!r || r.gain <= 0) break; const a = await k.get<P>(`(() => { const e = v.run.rings[${r.ring}].findIndex((x, i, a) => !x && !a[(i + 1) % a.length]), s = e < 0 ? 0 : e; return G.dial.place({ cell: { ring: ${r.ring}, sector: s } }) })()`); await page.mouse.move(a.x, a.y); await wait(90); const f = await k.get<number>('v.forecast.coins'); await page.keyboard.press(r.by === 1 ? 'KeyE' : 'KeyQ'); await wait(850); if (hour > 4 && !seen.has('spin')) { seen.add('spin'); await shot('spin') } const now = await k.get<number>('v.forecast.coins'); if (now - f !== r.gain) say('поворот обещал', r.gain, 'дал', now - f, 'наведено кольцо', await k.get('v.hoverRing')) }
    if (o.tag && await page.locator('.crank.on').count()) {
      const at = (await k.at('.crank.on'))!; await page.mouse.move(at.x, at.y); await wait(300); if (!seen.has('crank')) { seen.add('crank'); await shot('crank'); say('РЫЧАГ', JSON.stringify(await page.evaluate(`document.querySelector('.crank').innerText`)), JSON.stringify(await tips())) }
      const list: number[] = [], lack = await k.get<number>('v.run.plan.payment - v.run.coins'); for (let j = 0; j < 20 && await page.locator('.crank.on').count(); j++) { list.push(await k.get<number>('v.forecast.coins')); await page.mouse.click(at.x, at.y); await wait(170) }
      list.push(await k.get<number>('v.forecast.coins')); say('КРУЧУ, час', hour, 'нужно', lack, 'прогноз по виткам', list.join(' '), list.at(-1)! >= lack ? 'ЧАС СПАСЁН' : 'не хватило', 'витков осталось', (await k.state()).coils); await shot('cranked')
    }
    const want = await k.get<{ coins: number }>('({ coins: v.forecast.coins })'), c = await k.state()
    if (!c.playing && await k.get<boolean>('v.canPayEarly') && c.coils < 3) { await k.click('.early'); await wait(500); say('заплатил сразу, час', c.hour, 'ход', c.turn); continue }
    const key = [1, 6, 10, 12].includes(hour) ? `${hour}×${c.turn === 1 ? 1 : c.turn === 2 ? 4 : ''}` : ''; const measure = !o.seed && key && !key.endsWith('×') && !timed.has(key)
    await speed(measure && c.turn === 1 ? 1 : 4); const t1 = Date.now(); await k.click('.key'); await wait(130)
    if (measure) { timed.add(key); await wait(1500); await shot(`show-${hour}-${c.turn}`); await k.idle(); say('ПОКАЗ', key, ((Date.now() - t1) / 1000).toFixed(1), 'с, зданий', await k.get('v.run.rings.flat().filter(Boolean).length')) } else await page.keyboard.press('Space')
    await k.idle(); const e = await k.state(); say(`час ${s.hour} ход ${s.turn}: ${c.coins}+${want.coins}, вышло ${e.phase === 'build' && e.hour === s.hour ? e.coins : 'плата'}, плата ${s.pay}, витков ${c.coils}, зданий ${await k.get('v.run.rings.flat().filter(Boolean).length')}, лучший ${b?.diff}`)
    if (e.phase === 'build' && e.hour === s.hour && e.coins - c.coins !== want.coins) say('ПРОГНОЗ СОВРАЛ', want.coins, 'пришло', e.coins - c.coins)
  }
}
export default (k: ReturnType<typeof kit>, shot: Shot) => long(k, shot, 'Вокзал', ['Лунатики', 'Контрабандисты'])
