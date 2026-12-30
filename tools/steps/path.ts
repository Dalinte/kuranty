// Путь новичка мышью после урока: LEVEL=2 первая ратуша, LEVEL=3 вокзал. Игрок ходит сам, берёт лучшее число и читает всё, что ему показали.
//   WHO=lead LEVEL=2 TURNS=9 npm run shot -- --steps tools/steps/path.ts        SPEED=1: смотреть показ на обычной скорости
import type { Page } from 'playwright-core'
import { school } from '../../src/content/guide.ts'
import { core } from '../../src/core/index.ts'
import { finishRun, firstRun, fresh, nextTower, remember, unlocked } from '../../src/core/profile.ts'
import type { Profile, RunState } from '../../src/core/types.ts'

/** Профиль перед нужным уровнем: прошлые уровни выиграны, всё, что они открывают, уже показано. */
export function before(level: number): Profile {
  const won = (s: RunState, hours: number): RunState => ({ ...s, phase: 'won', revolution: hours * 3 + 1, stats: { ...s.stats, hoursPaid: hours, bestRevolution: 205, bestChime: 2.5 } })
  const lesson = core.start(firstRun('урок')).state
  let p = finishRun(remember(fresh(), lesson), won(lesson, 4)).profile
  p = { ...p, seen: { ...p.seen, buildings: [...new Set(school.flatMap((r) => r.turns.flatMap((t) => t.offers)).concat('market'))] }, hints: school.flatMap((r) => r.turns.flatMap((t) => t.notes.map((x) => x.id))) }
  for (let i = 2; i < level; i++) {
    const { open } = unlocked(p), tower = nextTower(p), s = core.start({ seed: 'путь', tower, hand: 'hour', guilds: ['bakers', 'ringers'], open }).state, hours = s.road.length
    /** Бонусы арки, которые игрок успел увидеть. */
    const kinds = [...(open.bonuses ?? []), ...(open.laterBonuses ?? []).filter((l) => l.hour <= hours).map((l) => l.bonus)]
    const all = [...open.systems, ...(open.later ?? []).map((l) => l.system)]
    p = finishRun({ ...p, seen: { ...p.seen, buildings: [...p.seen.buildings, ...(open.queue ?? []).slice(0, hours)] } }, won({ ...s, setup: { ...s.setup, open: { ...s.setup.open, systems: all } } }, hours)).profile
    p = { ...p, ...(kinds.length && { bonuses: kinds }), hints: [...p.hints, 'new-tower-' + tower, 'speed', ...all.flatMap((x) => ['new-' + x, 'first-' + x]), ...(kinds.length ? ['new-gate', 'first-gate', 'order'] : []), ...(kinds.length > 1 ? ['new-gates'] : []), ...kinds.map((x) => 'new-bonus-' + x)], ...(kinds.length && { gates: Math.min(2, kinds.length) }) }
  }
  return p
}

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const level = Number(process.env.LEVEL ?? 2), turns = Number(process.env.TURNS ?? 6), name = process.env.NAME ?? `path-${level}`, wait = (ms: number) => page.waitForTimeout(ms), errors: string[] = []
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
  await page.evaluate(([p, speed]) => { localStorage.clear(); localStorage.setItem('kuranty.settings', `{"speed":${speed},"labels":true}`); localStorage.setItem('kuranty.2.profile', JSON.stringify({ v: 1, data: p })) }, [before(level), process.env.SPEED ?? '2'] as const)
  await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(1200)
  const get = <T>(code: string) => page.evaluate(`(() => { const g = window.game.game, v = g.view; return ${code} })()`) as Promise<T>
  let cards = 0
  /** Прочесть и закрыть всё, что игра показала сама. */
  const read = async (where: string) => {
    for (let i = 0; i < 4; i++) {
      const card = page.locator('.novelty').last()
      if (!(await card.isVisible().catch(() => false))) break
      console.log(`  ${where} карточка: ${(await card.innerText()).replace(/\s+/g, ' ')}`)
      await wait(700); await shot(`${name}-card${++cards}`)
      await page.keyboard.press('Space'); await wait(1400)
    }
    const note = (await page.evaluate(`document.querySelector('.hint.on p')?.textContent ?? ''`)) as string
    if (note) console.log(`  ${where} записка: «${note}»`)
    return note
  }
  console.log(`  до забега: системы ${await get('v.profile.systems.join()')}, рубины ${await get('v.profile.rubies')}, следующий уровень ${await get('v.next')}`)
  await read('меню'); await shot(`${name}-menu`)
  // Первые рубины: заходим в сердце башни и покупаем то, что зовёт к себе.
  if (await get(`v.profile.systems.includes('heart') && v.profile.wheels.length === 1`)) {
    await page.locator('.thing.at-box .plate').first().click(); await wait(1600); await shot(`${name}-heart`)
    const ready = page.locator('.wheel.ready'), names = await ready.evaluateAll((l) => l.map((e) => e.getAttribute('aria-label')))
    console.log('  можно купить:', names.join(', ') || 'ничего')
    if (names.length) { await ready.first().click(); await wait(700); await shot(`${name}-wheel`); await page.locator('.wheel-card .brass').click(); await wait(1500); await shot(`${name}-bought`) }
    console.log('  колёса:', await get('v.profile.wheels.join()'), 'рубины', await get('v.profile.rubies'))
    await page.locator('.heart-back').click(); await wait(1000); await read('после покупки')
  }
  await page.click('.thing.at-clock'); await wait(1600)
  if (!(await get('!!v.run'))) {
    await read('верстак')
    for (const i of [0, 1]) if (await page.locator('.guild').nth(i).isVisible().catch(() => false)) { await page.locator('.guild').nth(i).click(); await wait(600) }
    await shot(`${name}-bench`); await page.locator('.order .brass.big').click(); await wait(1600)
  }
  console.log(`  забег: ${await get('v.run.setup.tower + ", " + v.run.setup.guilds.join("+") + ", придёт: " + (v.run.setup.open.later ?? []).map((l) => l.hour + " " + l.system).join(", ")')}`)
  await wait(1800); await read('начало'); await shot(`${name}-start`)
  for (let t = 0; t < turns; t++) {
    // Карточка нового здания приходит, когда плашка раунда села на место.
    await wait(1500); await read('перед ходом')
    if (await get(`v.run.setup.open.systems.includes('coils') && v.run.coils > 0 && !v.profile.hints.includes('first-coils') && v.profile.hints.includes('new-coils')`)) { await shot(`${name}-first-coils`); await page.locator('.tools .refresh').click(); await wait(900); console.log('  обновил часы, витков', await get('v.run.coils')) }
    // Шестерня с витрины: покупаем, пока хватает витков и места.
    const ware = page.locator('.ware:not(.sold):not([aria-disabled=true])').first()
    if (await ware.isVisible().catch(() => false)) { await shot(`${name}-stand${t + 1}`); await ware.click(); await wait(900); console.log('  купил шестерню, на валу', await get('v.run.shaft.map((x) => x.id).join()')) }
    const best = () => get<{ offer: number; ring: number; sector: number; diff: number } | null>(`(() => { let best = null; v.run.offers.forEach((o, offer) => { if (!o) return; g.pick(offer); for (const c of [...v.allowed]) { g.hoverCell(c); const d = v.preview?.ok ? v.preview.diff : -1; if (!best || d > best.diff) best = { offer, ...c, diff: d } } g.hoverCell(null); g.drop() }); return best })()`)
    const news = await get<string>(`[...v.fresh].join()`), round = `раунд ${await get('v.run.hour')} ход ${await get('v.run.turn')}`, builds = await get<number>('v.rules.builds - v.run.built')
    for (let b = 0; b < builds; b++) {
    let pick = await best()
    // Ничего стоящего на подносе: обновляем часы, как советует игра.
    for (let i = 0; i < 3 && (await get<boolean>(`v.run.setup.open.systems.includes('coils') && v.run.coils > v.run.refreshes && !v.fresh.size && ${pick?.diff ?? 0} < v.forecast.coins * 0.04`)); i++) { await page.locator('.tools .refresh').click(); await wait(700); pick = await best(); console.log('  обновил часы') }
    if (pick) {
      await page.locator('.watch:not(.pocket)').nth(pick.offer).hover(); await wait(500)
      if (news && !b) await shot(`${name}-hover${t + 1}`)
      await page.locator('.watch:not(.pocket)').nth(pick.offer).click(); await wait(500)
      const note = await read(`${round}, в руке`)
      const p = (await page.evaluate(`window.game.dial.place({ cell: { ring: ${pick.ring}, sector: ${pick.sector} } })`)) as { x: number; y: number }
      await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(300)
      if (note || t === 1) await shot(`${name}-try${t + 1}`)
      await page.mouse.click(p.x, p.y); await wait(500)
    }
    if (!b) await shot(`${name}-half${t + 1}`)
    }
    // Город под аркой поворачиваем щелчком туда, где прибавка больше. У нижнего сектора бонус выбирает половина, по которой щёлкнули.
    const turn = await get<{ sector: number; side: string; diff: number | null; low: boolean } | null>(`(() => { const x = [...v.stops].sort((a, b) => b.diff - a.diff)[0]; return x ? { ...x, low: v.stops.some((y) => y.sector === x.sector && y.side !== x.side) } : null })()`)
    if (turn?.diff && turn.diff > 0) {
      const was = await get<number>('v.forecast.coins'), p = (await page.evaluate(`window.game.dial.place({ cell: { ring: ${(await get<number>('v.run.rings.length')) - 1}, sector: ${turn.sector} } })`)) as { x: number; y: number }
      await page.mouse.move(p.x + (turn.low ? (turn.side === 'left' ? -14 : 14) : 0), p.y, { steps: 3 }); await wait(300); await page.mouse.down(); await page.mouse.up(); await wait(1100)
      const now = await get<number>('v.forecast.coins')
      console.log(`  ${round}: сектор ${turn.sector + 1} под арку, обещано +${turn.diff}, вышло ${now - was >= 0 ? '+' : ''}${now - was}${now - was === turn.diff ? '' : ' НЕ СОВПАЛО'}`)
    }
    console.log(`  ${round}: новое ${news || 'нет'}, зданий ${await get('v.run.rings.flat().filter(Boolean).length')}, ход принесёт ${await get('v.forecast?.coins')}, есть ${await get('v.run.coins')} из ${await get('v.run.plan.payment')}`)
    if (t < 2 || (await get('v.run.turn')) === 3) await shot(`${name}-built${t + 1}`)
    await page.keyboard.press('Space'); await wait(450); await page.keyboard.press('Space')
    await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 40000 }); await wait(900)
    if (await get('!!v.failed')) { await wait(700); await shot(`${name}-failed`); console.log('  не хватило:', await get('v.failed.again')); await page.getByRole('button', { name: /с первого хода/ }).click(); await wait(1500); console.log('  переигровка: раунд', await get('v.run.hour'), 'ход', await get('v.run.turn')); break }
    await read(`после: ${round}`)
    if (await get('!!v.choice')) {
      console.log('  подарок:', await get(`v.choice.type + ' ' + (v.choice.options ?? []).map((o) => o.reward ?? o).join(' или ')`)); await shot(`${name}-gift${t + 1}`)
      await get(`(() => { const c = v.choice; g.choose(0); if (c.type !== 'gear' && c.type !== 'fork') g.clickCell(v.allowed[0]) })()`); await wait(2800); await read('после подарка')
    }
    if (await get(`v.run && (v.run.phase === 'lost' || v.run.phase === 'won')`)) break
  }
  console.log(`  итог: раунд ${await get('v.run.hour')}, ${await get('v.run.phase')}, системы ${await get('v.run.setup.open.systems.join()')}`); await shot(`${name}-end`)
  if (errors.length) console.log(errors.join('\n'))
}
