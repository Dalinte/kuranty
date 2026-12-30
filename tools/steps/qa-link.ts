// Ратуша по ссылке, в выпущенной версии: отладочного входа там нет. Ход считает ядро по сохранению, которое пишет сама игра, а делают его мышь и клавиши.
//   /srv/projects/city-builder/tools/heavy node tools/steps/qa-link.ts [ссылка]
// Середины участков сняты с рабочей сборки на 1366×768: .shots/cells-townhall-1366.json
import { readFileSync } from 'node:fs'
import { apply, forecast, rules } from '../../src/core/index.ts'
import type { Cell, Command, RunState } from '../../src/core/types.ts'
import { open } from '../browser.ts'

type Choose = Extract<Command, { type: 'choose' }>
const cells = JSON.parse(readFileSync('.shots/cells-townhall-1366.json', 'utf8')) as [number, number][][]
const s = await open({ url: process.argv[2] ?? 'https://dalinte.github.io/kuranty/', size: [1366, 768] }), { page } = s, wait = (ms: number) => page.waitForTimeout(ms)
const state = async () => (await page.evaluate(`JSON.parse(localStorage.getItem('kuranty.2.run') ?? 'null')?.data ?? null`)) as RunState | null
const text = (css: string) => page.evaluate((c) => [...document.querySelectorAll(c)].filter((e) => e.checkVisibility()).map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ')).join(' | '), css)
const click = async (css: string, n = 0) => { const b = await page.locator(css).locator('visible=true').nth(n).boundingBox({ timeout: 900 }).catch(() => null); if (b) { await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 }); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) } return !!b }
/** Участок города стоит там, куда его увёз поворот. */
const point = async ({ ring, sector }: Cell) => { const row = cells[ring]!, [x, y] = row[(sector + ((await state())?.turned ?? 0)) % row.length]!; await page.mouse.move(x, y, { steps: 4 }); await wait(90) }
const every = (x: RunState) => x.rings.flatMap((r, ring) => r.map((b, sector) => ({ b, at: { ring, sector } })))
/** Лучшая из команд по доходу оборота. */
function best<T extends Command>(x: RunState, list: T[], least = 0): T | null {
  let top = forecast(x).coins + least, found: T | null = null
  for (const c of list) { const r = apply(x, c); if (!r.ok) continue; const v = forecast(r.state).coins; if (v > top) { top = v; found = c } }
  return found
}
const done = { ходов: 0, поворотов: 0, мастеров: 0, шестерён: 0, витков_в_звон: 0, мимо: 0 }, log = (...a: unknown[]) => console.log(...a)
/** Команда рукой игрока: сработала, если сохранение игры изменилось. */
async function hand(act: () => Promise<unknown>, pause = 350) { const was = JSON.stringify(await state()); await act(); await wait(pause); const ok = was !== JSON.stringify(await state()); if (!ok) done.мимо++; return ok }

try {
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
  const profile = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  await page.evaluate(`localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(${profile}))`); await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(1200)
  await click('.thing.at-clock .thing-name'); await wait(1300)
  await click('.pick.tower[data-id=townhall]'); await wait(900); log('верстак:', (await text('.pick.tower, .pick.guild')).slice(0, 160))
  await page.getByText('Начать', { exact: true }).locator('visible=true').click(); await wait(1800)
  let x = await state(); log('забег:', x?.setup.tower, x?.setup.guilds.join(' и '), 'зерно', x?.setup.seed)
  let hour = 0
  for (let guard = 0; guard < 90 && (x = await state()); guard++) {
    for (let i = 0; i < 3 && await click('.hint.on .hint-ok'); i++) await wait(380)
    if (x.phase === 'choice') {
      const c = x.choices[0]!
      if (c.type === 'fork') { await hand(() => click('.door', 0), 900); continue }
      const put = c.type === 'gear' ? null : best(x, every(x).map(({ at }): Choose => (c.type === 'sign' ? { type: 'choose', option: 0, sector: at.sector } : { type: 'choose', option: 0, at })), -1e9)
      if (c.type === 'gear' && x.shaft.length >= rules(x).gearSlots) { await hand(() => page.getByText('Отказаться от награды').click(), 700); continue }
      await click(c.type === 'master' ? '.master .brass' : 'button.gift'); await wait(500)
      if (put) await hand(async () => { await point(put.at ?? { ring: 1, sector: put.sector! }); await page.mouse.down(); await page.mouse.up() }, 600)
      continue
    }
    if (x.hour !== hour) { hour = x.hour; log(`час ${hour}: плата ${x.plan.payment}${x.plan.rules.length ? ', ' + x.plan.rules.join() : ''} | зданий ${every(x).filter((c) => c.b).length}, витков ${x.coils}, шестерён ${x.shaft.length} | прогноз ${await text('.forecast')}`) }
    // Стройка: лучшее из трёх на лучшее место.
    const build = best(x, x.offers.flatMap((o, offer) => (o ? every(x!).map(({ at }) => ({ type: 'build' as const, offer, at })) : [])), -1e9)
    if (build) { await click('.watch', build.offer); await wait(180); await hand(async () => { await point(build.at); await page.mouse.down(); await page.mouse.up() }) }
    x = (await state())!
    const n = x.rings[0]!.length, from = x.turned ?? 0, turn = x.arch ? best(x, Array.from({ length: n }, (_, to) => ({ type: 'spin' as const, to })), 0) : null, far = turn ? (turn.to - from + n) % n : 0
    if (turn && await hand(async () => { for (let i = 0; i < Math.min(far, n - far); i++) { await page.keyboard.press(far <= n / 2 ? 'KeyE' : 'KeyQ'); await wait(140) } }, 950)) done.поворотов++
    x = (await state())!
    const gear = x.shaft.length < rules(x).gearSlots ? x.stand.findIndex((g) => !g.sold && g.price <= x!.coils) : -1
    if (gear >= 0) { if (await hand(() => click('.ware', x!.stand.slice(0, gear).filter((g) => !g.sold).length))) done.шестерён++ }
    x = (await state())!
    // Рычаг пружины: пока он на экране, монет на плату не хватает.
    while (await page.locator('.crank.on').count()) { if (!(await hand(() => click('.crank.on'), 250))) break; done.витков_в_звон++; x = (await state())! }
    const hire = rules(x).masterCost && rules(x).masterCost <= x.coils && x.turn < 3 ? best(x, every(x).flatMap(({ b, at }) => (b ? [{ type: 'hire' as const, at }] : [])), 1) : null
    if (hire) { await page.keyboard.press('KeyV'); await wait(200); if (await hand(async () => { await point(hire.at); await page.mouse.down(); await page.mouse.up() })) done.мастеров++ }
    done.ходов++
    await hand(async () => { await click('.key'); await wait(450); await page.keyboard.press('Space') }, 1500)
  }
  await wait(1800); await page.screenshot({ path: '.shots/qa-link-end.png' }); log('итог:', (await text('.result')).slice(0, 420))
  await page.getByText('Главное меню часовщика').click(); await wait(1500); await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(1200); log('после перезагрузки:', (await text('.thing-name')).slice(0, 160))
} catch (e) { log('СБОЙ', String(e).slice(0, 400)); await page.screenshot({ path: '.shots/qa-link-end.png' }) }
log(JSON.stringify(done)); log('ошибки:', [...new Set(s.errors)].filter((e) => !e.startsWith('Не загрузилось')).join(' ; ') || 'нет')
await s.finish()
