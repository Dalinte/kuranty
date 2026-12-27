// Рычаг пружины: немного не хватает (спасение), туман при достатке монет, выбор между мастером и рычагом.
import { readFileSync } from 'node:fs'
import type { RunState } from '../../src/core/types.ts'
import { kit, type Shot } from './qa-kit.ts'
import { load } from './state.ts'
export default async (k0: ReturnType<typeof kit>, shot: Shot) => {
  const { page, say } = k0; await page.setViewportSize({ width: 1366, height: 768 }); await page.evaluate(`localStorage.setItem('kuranty.settings', localStorage.getItem('kuranty.settings') ?? '')`)
  const all = JSON.parse(readFileSync('.shots/states/townhall-rg.json', 'utf8')) as RunState[]
  for (const [name, hour, part, rules] of [['fog', 4, 0.3, ['fog']], ['fog7', 7, 0.6, ['fog']], ['near4', 4, -1, []], ['near6', 6, -1, []], ['near7', 7, -1, []], ['near8', 8, -1, []]] as const) {
    const { k } = await load(page, 'townhall-rg', (s) => s.hour === hour && s.turn === 3 && s.phase === 'build'), src = all.find((s) => s.hour === hour && s.turn === 3)!, on = () => page.locator('.crank.on').count(), f = () => k.get<number>('v.forecast.coins')
    // Немного не хватает: плата больше прогноза на пятую часть.
    const now = await f(), pay = part < 0 ? Math.round(now * 1.2) : src.plan.payment
    await page.evaluate(`(() => { const r = JSON.parse(localStorage['kuranty.2.run']); r.data.coins = ${part < 0 ? 0 : Math.round(pay * part)}; r.data.coils = 10; r.data.plan.payment = ${pay}; r.data.plan.rules = ${JSON.stringify(rules)}; r.data.offers = r.data.offers.map(() => null); localStorage['kuranty.2.run'] = JSON.stringify(r) })()`); await page.reload(); await k.ready(); await k.wait(700); await page.evaluate(`window.game.game.resume(); document.querySelectorAll('.screen').forEach((e) => e.remove())`); await k.wait(1500)
    const real = await f(), have = await k.get<number>('v.run.coins'); say(name, 'час', hour, 'монет', have, 'оборот даст', real, 'плата', pay, have + real >= pay ? 'ХВАТАЕТ' : 'НЕ ХВАТАЕТ', '| рычаг', await on(), '| записка', JSON.stringify(await k.hint()), '| счётчик', JSON.stringify(await page.evaluate(`document.querySelector('.counter').innerText.replace(/\\s+/g, ' ')`))); await shot(name)
    await k.click('.hint.on .hint-ok'); await k.wait(500); await k.click('.hint.on .hint-ok'); await k.wait(400)
    const master = await k.get<string>(`(() => { const fee = v.rules.masterCost; if (!fee || fee > v.run.coils) return 'нет'; g.hireMode(); let b = -1; for (const c of v.allowed) { g.hoverCell(c); const p = v.preview; if (p?.ok && p.diff > b) b = p.diff } g.drop(); g.hoverCell(null); return '+' + b + ' за ' + fee })()`)
    if (!(await on())) { say(name, 'мастер', master); continue }
    const at = (await k.at('.crank.on'))!, l = [real]; for (let i = 0; i < 12 && await on(); i++) { await page.mouse.click(at.x, at.y); await k.wait(170); l.push(await f()) } say(name, 'мастер дал бы', master, '| рычаг', l.join(' '), 'осталось витков', await k.get('v.run.coils'), have + l.at(-1)! >= pay ? 'СПАСЁН' : 'не хватило'); await shot(name + '-after')
    if (name === 'near6') { await k.click('.key'); await k.wait(200); await page.keyboard.press('Space'); await k.idle(); await k.wait(900); say(name, 'после оборота', JSON.stringify(await k.state())) }
  }
}
