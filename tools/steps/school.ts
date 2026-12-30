// Учебный забег живой мышью: читает записки, ставит здания, ошибается, если попросить (WRONG=1), и дошёл ли до победы.
//   WHO=lead npm run shot -- --steps tools/steps/school.ts        UPTO=6: остановиться после шестого хода
import type { Page } from 'playwright-core'
type Put = [offer: number, ring: number, sector: number]
const RIGHT: Put[] = [[0, 0, 0], [0, 0, 2], [0, 0, 3], [0, 0, 0], [0, 0, 5], [0, 1, 6], [0, 1, 7], [0, 0, 6], [0, 0, 7], [0, 1, 0], [0, 0, 1], [1, 1, 5]]
/** Пекарня раньше мельницы, потом тот же раунд ещё раз как надо. */
const WRONG: Put[] = [[0, 0, 0], [0, 0, 2], [0, 0, 1], ...RIGHT.slice(0, 3)]

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const get = <T>(code: string) => page.evaluate(`(() => { const g = window.game.game, v = g.view; return ${code} })()`) as Promise<T>
  const note = () => page.evaluate(`document.querySelector('.hint.on')?.textContent ?? ''`) as Promise<string>
  const name = process.env.NAME ?? 'school', upto = Number(process.env.UPTO ?? 12), wait = (ms: number) => page.waitForTimeout(ms)
  const spot = async (ring: number, sector: number) => (await page.evaluate(`window.game.dial.place({ cell: { ring: ${ring}, sector: ${sector} } })`)) as { x: number; y: number }
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
  await page.evaluate(`localStorage.clear(); localStorage.setItem('kuranty.settings', '{"speed":${Number(process.env.SPEED ?? 2)},"labels":true}')`); await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(700)
  await page.click('.thing.at-clock'); await wait(1500)
  const seen: string[] = []
  const read = async () => { const t = await note(); if (t && seen.at(-1) !== t) { seen.push(t); console.log(`    «${t.replace(/Понятно$/, '')}»`) } }
  await shot(`${name}-01`)
  for (const [i, [offer, ring, sector]] of (process.env.WRONG ? WRONG : RIGHT).slice(0, upto).entries()) {
    console.log(`ход ${i + 1}: ${await get<string>(`v.lesson.title + ' ' + v.lesson.goal.items.map((x) => x.id + (x.done ? '✓' : '·')).join(' ')`)}, на подносе ${await get<string>(`v.run.offers.map((o) => o && o.id).join(', ')`)}, новые: ${await get<string>(`[...v.fresh].join(', ') || 'нет'`)}`)
    await read()
    if (i === 1) await shot(`${name}-02-goal`)
    await page.locator('.watch:not(.pocket)').nth(offer).click(); await wait(450); await read()
    const p = await spot(ring, sector); await page.mouse.move(p.x, p.y, { steps: 6 }); await wait(250)
    if (i < 3 || i === 4 || i === 6 || i === 9 || i === 10) await shot(`${name}-${String(i + 1).padStart(2, '0')}-try`)
    await page.mouse.click(p.x, p.y); await wait(900); await read()
    if (i < 3) await shot(`${name}-${String(i + 1).padStart(2, '0')}-built`)
    const hope = await get<number>('v.forecast.coins')
    await page.keyboard.press('Space'); await wait(700); await read()
    if (i === 0) await shot(`${name}-01-play`)
    // Второй пробел пропускает показ: первый ход смотрим целиком.
    if (i) { await wait(300); await page.keyboard.press('Space') }
    await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 40000 }); await wait(900)
    if (await get('!!v.failed')) { console.log('    карточка:', await get('v.failed.again')); await wait(500); await shot(`${name}-failed`); await page.getByRole('button', { name: /с первого хода/ }).click(); await wait(2600); await read() }
    console.log(`    ход принёс ${hope}, в сундуке ${await get<number>('v.run.coins')} из ${await get<number>('v.run.plan.payment')}, раунд ${await get<number>('v.run.hour')}, ${await get<string>('v.run.phase')}`)
  }
  await shot(`${name}-end`)
  // Победа ведёт дальше: одна кнопка, и сразу следующий уровень.
  if (await get(`v.run && v.run.phase === 'won'`)) {
    await wait(1200); await shot(`${name}-won`); await page.getByRole('button', { name: 'Дальше' }).click(); await wait(2600)
    console.log('дальше:', await get(`v.run ? v.run.setup.tower + ', придёт ' + (v.run.setup.open.later ?? []).map((l) => l.hour + ' ' + l.system).join(', ') : 'забег не начался'`)); await shot(`${name}-next`)
  }
  console.log('провал:', await get('v.failed && v.failed.again'), ' победа:', await get(`v.run && v.run.phase === 'won'`), ' открылось:', await get('v.profile.systems.join()'))
}
