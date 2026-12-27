// Рычаг пружины на готовых последних оборотах: когда выезжает, сколько даёт, отменяется ли.
import { readFileSync } from 'node:fs'
import type { RunState } from '../../src/core/types.ts'
import { kit, type Shot } from './qa-kit.ts'
import { load } from './state.ts'
export default async (k0: ReturnType<typeof kit>, shot: Shot) => {
  const { page, say } = k0; await page.setViewportSize({ width: 1366, height: 768 })
  // В сохранениях ботов монеты накручены, поэтому подменяем их на долю платы: не хватает немного и сильно.
  const all = JSON.parse(readFileSync('.shots/states/townhall-rg.json', 'utf8')) as RunState[]
  for (const [hour, part] of [[4, 0.3], [6, 0.05], [7, 0.4], [8, 0.0]] as const) {
    const { k } = await load(page, 'townhall-rg', (s) => s.hour === hour && s.turn === 3 && s.phase === 'build')
    const pay = all.find((s) => s.hour === hour && s.turn === 3)!.plan.payment
    await page.evaluate(`(() => { const r = JSON.parse(localStorage['kuranty.2.run']); r.data.coins = Math.round(${pay} * ${part}); r.data.coils = 8; localStorage['kuranty.2.run'] = JSON.stringify(r) })()`); await page.reload(); await k.ready(); await k.wait(700); await page.evaluate(`window.game.game.resume(); document.querySelectorAll('.screen').forEach((e) => e.remove())`); await k.wait(1300)
    const on = () => page.locator('.crank.on').count(), f = () => k.get<number>('v.forecast.coins'), lack = pay - await k.get<number>('v.run.coins')
    const before = await on(); const b = await k.best(); if (b) { await page.keyboard.press(`Digit${b.offer + 1}`); const p = await k.place(b.ring, b.sector); await page.mouse.move(p.x, p.y); await k.wait(100); await page.mouse.click(p.x, p.y); await k.wait(700) }
    say('час', hour, 'нужно', lack, 'прогноз', await f(), '| рычаг до стройки', before, 'после', await on(), '| записка', JSON.stringify(await k.hint())); await shot(`hour-${hour}`)
    if (!(await on())) continue
    const at = (await k.at('.crank.on'))!; await page.mouse.move(at.x, at.y); await k.wait(300); say('подсказка', JSON.stringify(await page.evaluate(`document.querySelector('.tips')?.innerText`)), '| на рычаге', JSON.stringify(await page.evaluate(`document.querySelector('.crank').innerText`)))
    const was = await f(); await page.mouse.click(at.x, at.y); await k.wait(300); const one = await f(); await page.keyboard.press('KeyZ'); await k.wait(300); say('один виток', was, '→', one, 'отмена', await f())
    const l = [was]; for (let i = 0; i < 12 && await on(); i++) { await page.mouse.click(at.x, at.y); await k.wait(160); l.push(await f()) } say('все витки', l.join(' '), 'осталось', await k.get('v.run.coils'), l.at(-1)! >= lack ? 'спасён' : 'не хватило', 'рычаг', await on()); await shot(`hour-${hour}-after`)
  }
}
