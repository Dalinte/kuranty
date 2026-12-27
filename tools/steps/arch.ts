// Арка: покой, наведение, клавиши, перетаскивание, бонус на секторе, показ хода, вокзал, глава справочника, цена кадра.
//   WHO=arch CITY=hall SHOW=rest,house,hover,low,tip,keys,drag,spun,build,tab,play,book,fog,fps npm run shot -- --size 1366x768 --steps tools/steps/arch.ts
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { signsAt, town, type Plot } from '../../tests/kit.ts'
import type { BonusId, RunState } from '../../src/core/types.ts'
import { kit } from './qa-kit.ts'

const { SHOW = 'rest,hover,low,keys,drag,spun', CITY = 'hall', LEFT = 'coins', RIGHT = 'again', TAG = '', LAST } = process.env
const offers = (...ids: string[]) => ids.map((id) => ({ id, sector: null })), fresh = { built: 0, coils: 6 }
const cities: Record<string, () => RunState> = {
  /** Третий раунд ратуши: арка пришла впервые. */
  hall: () => town([['field', 1, 1, 1, 3], ['mill', 2, 3], ['bakery', 1, 4], ['chapel', 1, 2], ['house', 2, 5], ['house', 2, 6], ['market', 1, 10, 2], ['tavern', 1, 7]], { guilds: ['bakers', 'bakers'] }, { ...fresh, hour: 3, revolution: 7, offers: offers('mill', 'house', 'square') }),
  signs: () => town([['field', 1, 1, 2, 9], ['mill', 2, 3, 2], ['bakery', 1, 4, 2], ['chapel', 1, 2, 2], ['house', 2, 5], ['house', 3, 6, 2], ['market', 1, 10, 3], ['tavern', 1, 7, 2], ['oven', 2, 8], ['fair', 3, 11], ['belfry', 2, 12, 2]], { guilds: ['bakers', 'ringers'] }, { ...fresh, hour: 5, revolution: 14, offers: offers('mill', 'house', 'square'), signs: signsAt(12, { 1: 'golden', 5: 'booming', 10: 'lucky' }) }),
  station: () => town(Array.from({ length: 26 }, (_, i): Plot => [['field', 'mill', 'bakery', 'market', 'chapel', 'tavern', 'house', 'oven', 'barn', 'fair', 'metronome', 'post', 'square'][(i * 5) % 13]!, 1 + (i % 2), 1 + ((i * 7) % 24), (1 + (i % 3)) as 1 | 2 | 3]), { tower: 'station', guilds: ['bakers', 'ringers'] }, { ...fresh, hour: 6, revolution: 16, offers: offers('mill', 'chapel', 'house'), signs: signsAt(24, { 3: 'golden', 9: 'booming', 16: 'lucky' }) }),
  kitchen: () => town([['field', 1, 2, 3], ['market', 1, 6], ['chapel', 1, 1], ['house', 2, 4], ['house', 2, 5]], { tower: 'kitchen' }, { ...fresh, offers: offers('market', 'house', 'mill') }),
}
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const show = SHOW.split(','), k = kit(page), before = cities[CITY]!(), snap = (name: string) => shot(`arch${TAG}-${CITY}-${name}`)
  // LAST=12345: последний ход раунда с такой целью, полоса говорит, хватит ли монет.
  if (LAST) Object.assign(before, { turn: 3, taken: [40, 60], coins: 100, plan: { ...before.plan, payment: +LAST } })
  if (SHOW.includes('fog')) before.plan = { ...before.plan, rules: ['fog'] }
  before.arch = { ...before.arch!, left: LEFT as BonusId, right: RIGHT as BonusId }
  const profile = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  const open = async (run: RunState) => {
    await page.evaluate(`(() => { localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(${profile})); localStorage.setItem('kuranty.settings', JSON.stringify({ hints: false, speed: 1 })) })()`)
    await page.evaluate((x: RunState) => localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: x })), run)
    await page.reload(); await k.ready(); await k.wait(700)
    await page.evaluate('window.game.game.resume()'); await k.wait(1300)
    // Карточку новинки закрываем как игрок: спрятанная, она держала бы клавиши.
    for (let i = 0; i < 5 && (await page.locator('.screen.on').count()); i++) { k.say('экран:', (await page.locator('.screen.on').first().innerText()).replace(/\s+/g, ' ').slice(0, 90)); await page.keyboard.press('Space'); await k.wait(700) }
    await page.mouse.move(20, 400); await k.wait(250)
  }
  const stops = () => k.get<{ sector: number; side: string; diff: number }[]>('v.stops')
  /** Точка сектора на экране: участок дальнего кольца. */
  const over = async (sector: number, dx = 0) => { const p = await k.place(await k.get<number>('v.run.rings.length') - 1, sector); await page.mouse.move(p.x + dx, p.y, { steps: 3 }); await k.wait(450); return p }
  await k.ready(); await open(before)
  k.say(JSON.stringify(await stops()))
  if (show.includes('rest')) await snap('rest')
  const list = await stops(), best = [...list].sort((a, b) => b.diff - a.diff)[0]!
  if (show.includes('house')) {
    // Мышь на самом доме: карточка должна говорить то же число, что его табличка.
    const p = await k.get<{ x: number; y: number; uid: number }>(`(() => { const b = v.run.rings.map((r) => r[${best.sector}]).find(Boolean); return { ...G.dial.place({ building: b.uid }), uid: b.uid } })()`)
    await page.mouse.move(p.x, p.y + 16, { steps: 3 }); await k.wait(900); await snap('house')
    k.say('примерка', JSON.stringify(await k.get('v.aim')), 'дому обещано', await k.get(`v.preview?.forecast.byBuilding[${p.uid}]?.coins ?? null`), '| карточка:', (await page.locator('.tips.on').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(-90)); await page.mouse.move(20, 400); await k.wait(300)
  }
  if (show.includes('hover')) { await over(best.sector); await snap('hover'); await page.mouse.move(20, 400); await k.wait(300) }
  const low = list.find((x) => list.some((y) => y.sector === x.sector && y.side !== x.side))
  if (show.includes('low') && low) { await over(low.sector, 14); await snap('low'); k.say('низ, мышь справа:', JSON.stringify(await k.get('v.aim'))); await page.mouse.move(20, 400); await k.wait(300) }
  if (show.includes('tip')) { const p = await k.get<{ x: number; y: number }>("G.dial.place({ arch: 'left' })"); await page.mouse.move(p.x, p.y, { steps: 3 }); await k.wait(400); await snap('tip'); await page.mouse.move(20, 400); await k.wait(300) }
  if (show.includes('keys')) { await page.keyboard.press('KeyQ'); await k.wait(120); await snap('keys-0'); await k.wait(430); await snap('keys-1'); await k.wait(800); await snap('keys-2'); k.say('клавиша Q:', JSON.stringify(await k.get('({ under: v.run.arch.under, lit: v.run.arch.lit, rotations: v.run.rotations })'))); await page.keyboard.press('KeyZ'); await k.wait(900); k.say('отмена:', JSON.stringify(await k.get('({ under: v.run.arch.under, stops: v.stops.length })'))) }
  if (show.includes('drag')) {
    const p = await over(best.sector), way = await k.get<number>(`v.stops.find((x) => x.sector === ${best.sector}).side === 'left' ? 1 : -1`)
    await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(p.x + i * 14 * way, p.y - i * 16); await k.wait(40) }
    await k.wait(250); await snap('drag'); k.say('в руке:', JSON.stringify(await k.get('v.tool'))); await page.mouse.up(); await k.wait(900); await snap('dropped'); await page.mouse.move(20, 400); await page.keyboard.press('KeyZ'); await k.wait(900)
  }
  if (show.includes('spun')) { const p = await over(best.sector); await page.mouse.click(p.x, p.y); await k.wait(260); await snap('spun-0'); await k.wait(330); await snap('spun-1'); await page.mouse.move(20, 400); await k.wait(700); await snap('spun-2') }
  if (show.includes('build')) { await k.get('g.pick(0)'); await over((best.sector + 1) % (await k.get<number>('v.run.rings[0].length'))); await snap('build'); await k.get('g.drop()'); await page.mouse.move(20, 400) }
  if (show.includes('tab')) { await k.get('g.showChain(true)'); await k.wait(700); await snap('tab'); await k.get('g.showChain(false)') }
  if (show.includes('play')) { await page.keyboard.press('Space'); await k.wait(700); if (!(await k.get('v.playing'))) await page.keyboard.press('Space'); for (const i of [0, 1, 2, 3]) { await k.wait(900); await snap('play-' + i) } await k.idle(); await k.wait(700); await snap('next') }
  if (show.includes('book')) { await page.keyboard.press('KeyH'); await k.wait(700); await page.getByText('Бонусы арки').first().click(); await k.wait(600); await snap('book'); await page.keyboard.press('Escape'); await k.wait(400) }
  if (show.includes('fps')) {
    // Кадр с краской края и светящимися секторами против того же кадра без них. Замеры чередуются, берём медиану.
    const cost = await page.evaluate(`(async () => {
      const { stage, game } = window.game, gl = stage.renderer.getContext(), px = new Uint8Array(4), mid = (v) => v.sort((a, b) => a - b)[v.length >> 1].toFixed(2)
      let rim = null; stage.scene.traverse((o) => { if (o.renderOrder === 3 && o.isMesh) rim = o })
      const run = (n) => { const t = performance.now(); for (let i = 0; i < n; i++) { stage.step(1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) } return (performance.now() - t) / n }, on = [], off = []
      for (let i = 0; i < 8; i++) for (const show of i % 2 ? [true, false] : [false, true]) { rim.parent.visible = show; game.pick(1); game.drop(); stage.speed = 0; run(10); (show ? on : off).push(run(30)); stage.speed = 1 }
      rim.parent.visible = true
      return 'с краской края ' + mid(on) + ', без неё ' + mid(off)
    })()`)
    k.say('кадр, мс:', cost)
  }
  if (k.errors.length) throw new Error(k.errors.join('; '))
}
