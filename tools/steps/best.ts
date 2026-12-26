// Лучшие здания оборота на поздних городах: миг после двенадцати, конец показа, пропуск, скорость ×4 и уход табличек.
//   WHO=scene CITY=station-gl,astro-cs,late HOW=show,skip,fast,leave,pay npm run shot -- --size 1366x768 --steps tools/steps/best.ts
import type { Page } from 'playwright-core'
import { core } from '../../src/core/index.ts'
import type { RunState } from '../../src/core/types.ts'
import { load } from './state.ts'

const { CITY = 'station-gl,station-bc,astro-cs,astro-ah,late', HOW = 'show,skip,fast,leave', TAG = '' } = process.env
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const how = HOW.split(','), errors: string[] = []
  // Первая загрузка должна кончиться: иначе новый забег затрёт подложенное сохранение.
  await page.waitForFunction('window.game && window.game.game.view.run', undefined, { timeout: 30000 })
  page.on('pageerror', (e) => errors.push(e.message))
  for (const city of CITY.split(',')) {
    // Не последний ход часа: после него сразу открылась бы награда.
    const find = (s: RunState) => s.phase === 'build' && s.turn < 3 && (city === 'late' || s.hour >= 7)
    const open = async () => { const { k, s } = await load(page, city, find); await page.evaluate(`document.querySelectorAll('.hint').forEach((h) => h.remove())`); return { k, s } }
    const { k, s } = await open(), r = core.apply(s, { type: 'launch' })
    if (!r.ok) throw new Error(r.why)
    const sums = new Map<number, number>()
    for (const e of r.log.events) if (e.type === 'coins' && 'building' in e.source) sums.set(e.source.building, (sums.get(e.source.building) ?? 0) + e.amount)
    const twelve = r.log.events.find((e) => e.type === 'twelve')!.t, all = r.state.rings.flat()
    k.say(city, 'зданий', all.filter(Boolean).length, 'лучшие:', [...sums].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([u, n]) => `${all.find((b) => b?.uid === u)?.id} ${n}`).join(', '))
    if (how.includes('show')) {
      await page.evaluate('(() => { window.game.stage.speed = 0; window.game.game.launch() })()')
      let now = 0
      const to = async (t: number) => { for (; now < t; now += 1 / 60) await page.evaluate('window.game.stage.step(1 / 60)') }
      await to(twelve + 0.7); await shot(`best-${city}${TAG}-noon`)
      await to(r.log.duration + 0.9); await page.waitForTimeout(100); await to(r.log.duration + 1.9); await shot(`best-${city}${TAG}-after`)
      await page.evaluate('window.game.stage.speed = 1')
    }
    if (how.includes('leave')) {
      // Взяли часы: таблички уходят.
      await page.evaluate('window.game.game.pick(0)'); await page.waitForTimeout(700); await shot(`best-${city}${TAG}-leave`)
    }
    if (how.includes('skip')) { await open(); await page.evaluate('window.game.game.launch()'); await page.waitForTimeout(500); await page.evaluate('window.game.game.launch()'); await page.waitForTimeout(1300); await shot(`best-${city}${TAG}-skip`) }
    if (how.includes('fast')) { await open(); await page.evaluate('window.game.settings.speed = 4; window.game.stage.speed = 4; window.game.game.launch()'); await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 20000 }); await page.waitForTimeout(700); await shot(`best-${city}${TAG}-fast`) }
    if (how.includes('pay')) {
      // Последний ход часа: награда и развилка открываются сами, итог оборота ждёт под ними до нового хода.
      const { k: kit } = await load(page, city, (x) => { const r = x.phase === 'build' && x.turn === 3 ? core.apply(x, { type: 'launch' }) : null; return !!r?.ok && r.state.phase === 'choice' })
      await page.evaluate('window.game.game.launch()'); await page.waitForTimeout(300); await page.evaluate('window.game.game.launch()'); await page.waitForTimeout(900); await shot(`best-${city}${TAG}-pay-0`)
      for (let i = 0; i < 4 && (await kit.state()).phase === 'choice'; i++) { const fork = (await kit.state()).choice === 'fork'; await page.evaluate(`window.game.game.choose(${fork ? 0 : -1})`); await page.waitForTimeout(900) }
      kit.say('после выбора:', JSON.stringify(await kit.state())); await shot(`best-${city}${TAG}-pay-1`)
      await page.keyboard.press('KeyH'); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(500); await shot(`best-${city}${TAG}-pay-2`)
    }
  }
  if (errors.length) throw new Error(errors.join('; '))
}
