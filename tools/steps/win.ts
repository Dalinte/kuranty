// Конец первой ратуши мышью: победа, сколько пришло рубинов, куда ведёт «Дальше» и видно ли на столе, что рубины пора потратить.
//   WHO=lead npm run shot -- --size 1366x768 --steps tools/steps/win.ts        LOST=1: забег закончили сами
import type { Page } from 'playwright-core'
import { bonuses } from '../../src/content/index.ts'
import type { RunState } from '../../src/core/types.ts'
import { type Job, playRun } from '../bots.ts'
import { before } from './path.ts'

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const keep: RunState[] = [], wait = (ms: number) => page.waitForTimeout(ms), lost = !!process.env.LOST, name = process.env.NAME ?? (lost ? 'lost' : 'win')
  playRun({ tower: 'kitchen', bot: 'pupil', hand: 'hour', step: 0, pair: ['bakers', 'ringers'], seed: 'победа', immortal: true, love: [], once: '', gift: false, without: [], journey: 2, keep } as Job)
  const last = keep.findLast((s) => s.setup.tower === 'townhall' && s.phase === 'build' && s.hour === 8)!, run = { ...last, coins: lost ? 0 : last.plan.payment }
  const p = before(2), all = run.setup.open.systems
  const profile = { ...p, seen: { ...p.seen, buildings: [...new Set([...p.seen.buildings, ...run.rings.flat().flatMap((b) => (b ? [b.id] : [])), ...run.offers.flatMap((o) => (o ? [o.id] : []))])] }, hints: [...p.hints, 'new-tower-townhall', 'speed', 'early', 'crank', 'master', 'demolish', 'refresh', ...all.flatMap((x) => ['new-' + x, 'first-' + x]), ...bonuses.map((x) => 'new-bonus-' + x.id)] }
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
  await page.evaluate(([a, b]) => { localStorage.clear(); localStorage.setItem('kuranty.settings', '{"speed":2,"labels":true}'); localStorage.setItem('kuranty.2.profile', a!); localStorage.setItem('kuranty.2.run', b!) }, [JSON.stringify({ v: 1, data: profile }), JSON.stringify({ v: 1, data: run })])
  await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(900)
  const get = <T>(code: string) => page.evaluate(`(() => { const g = window.game.game, v = g.view; return ${code} })()`) as Promise<T>
  await page.click('.thing.at-clock'); await wait(2200); await shot(`${name}-last`)
  console.log(`  раунд ${await get('v.run.hour')}, есть ${await get('v.run.coins')} из ${await get('v.run.plan.payment')}, рубинов ${await get('v.profile.rubies')}`)
  if (lost) await page.evaluate('window.game.game.surrender()')
  else await page.locator('.early.on').first().click()
  await wait(2200); await shot(`${name}-result`)
  console.log('  итог:', (await page.locator('.result').innerText()).replace(/\s+/g, ' '))
  await page.locator('.result-foot .brass').click(); await wait(1800); await shot(`${name}-table`)
  console.log(`  после «Дальше»: ${await get(`v.run ? 'новый забег ' + v.run.setup.tower : 'стол'`)}, карточка: ${(await page.locator('.novelty').last().innerText().catch(() => 'нет')).replace(/\s+/g, ' ')}`)
  await page.keyboard.press('Space'); await wait(1900); await shot(`${name}-chest`)
  console.log('  записка:', await page.evaluate(`document.querySelector('.hint.on p')?.textContent ?? 'нет'`))
  await page.locator('.thing.at-box .plate').first().click(); await wait(1500); await shot(`${name}-heart`)
  console.log('  сердце башни:', (await page.locator('.heart-side').innerText()).replace(/\s+/g, ' '))
}
