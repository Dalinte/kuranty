// Сцена на большом городе: записанное состояние кладётся в сохранение, дальше настоящая игра.
//   WHO=scene npm run shot -- --query "?play" --steps tools/steps/scene.ts
// PART=rest,play,try,ring,chain что снимать. FIX=early,late,kitchen,station состояния, все за один запуск. AT=0.4,1.2 моменты показа в секундах. BARE=1 без приборов, FOG=1 туман.
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { signsAt, town, type Plot } from '../../tests/kit.ts'

const { FIX = 'late', PART = 'play', AT = '0.45,1.45,2.1,3.65,5.45,7.65', BARE, TAG = '' } = process.env, parts = PART.split(',')
interface Spot { x: number; y: number }
/** Башни, которых нет среди записанных оборотов. */
const cities: Record<string, () => unknown> = {
  kitchen: () => town([['field', 1, 2, 1, 3], ['mill', 1, 3], ['bakery', 1, 4, 2], ['market', 1, 6], ['belfry', 2, 3], ['house', 2, 5], ['oven', 2, 7, 3]], { tower: 'kitchen' }, { turn: 2, revolution: 5, hour: 2, coins: 22, coils: 6, signs: signsAt(8, { 2: 'golden', 5: 'booming' }) }),
  station: () => town([...['field', 'mill', 'bakery', 'market', 'chapel', 'tavern', 'house', 'oven', 'barn', 'fair', 'metronome', 'anchor', 'pendulum', 'post'].map((id, i): Plot => [id, 1, i * 1.6 + 1 | 0, 1 + (i % 3) as 1 | 2 | 3]), ...['belfry', 'jingles', 'foundry', 'greatbell', 'wallclock', 'hourglass', 'warehouse', 'theatre', 'square', 'pier', 'keymaker', 'watchtower'].map((id, i): Plot => [id, 2, i * 2 + 1, 1 + (i % 3) as 1 | 2 | 3])], { tower: 'station', hand: 'minute', guilds: ['ringers', 'clockmakers'] }, { turn: 2, revolution: 14, hour: 5, coins: 640, coils: 7, signs: signsAt(24, { 2: 'double', 5: 'rusty', 9: 'lucky', 12: 'mirrored', 15: 'winding', 18: 'desert', 21: 'blooming', 23: 'lavish' }) }),
  // Вторая волна: WAVE2=1 перед командой.
  astro: () => town([['moonhouse', 1, 1, 2], ['market', 1, 3], ['burrow', 1, 5, 2], ['fullmoon', 1, 8, 2], ['midnight', 1, 10, 3], ['observatory', 2, 2, 2], ['ferry', 2, 4], ['tavern', 2, 7, 2], ['moonhouse', 2, 9, 3], ['chapel', 2, 11], ['house', 3, 1, 2], ['burrow', 3, 3], ['bakery', 3, 5], ['observatory', 3, 8, 3], ['fullmoon', 3, 10], ['house', 3, 12]], { tower: 'astro', hand: 'moon', guilds: ['lunatics', 'smugglers'] }, { turn: 2, revolution: 11, hour: 4, coins: 210, coils: 6, signs: signsAt(12, { 2: 'golden', 7: 'mirrored', 10: 'booming' }) }),
}
export default async (page: Page, shot: (name: string) => Promise<void>) => { for (const fix of FIX.split(',')) await scene(page, shot, fix) }

async function scene(page: Page, shot: (name: string) => Promise<void>, fix: string) {
  const before = (cities[fix]?.() ?? JSON.parse(readFileSync(`tests/fixtures/${fix}.json`, 'utf8')).before) as Record<string, unknown>
  // Для примерки нужны колокол, который запускает соседей, и серебряное здание со своим временем.
  before.built = 0; before.coils = 6
  if (process.env.FOG) before.plan = { ...(before.plan as object), rules: ['fog'] }
  before.offers = [{ id: 'belfry', sector: null }, { id: 'field', sector: null }, { id: 'theatre', sector: 4 }]
  await page.evaluate((data) => { localStorage.setItem('kuranty.run', JSON.stringify({ v: 1, data })); localStorage.setItem('settings', JSON.stringify({ hints: false })) }, before)
  await page.reload({ waitUntil: 'load' })
  await page.waitForFunction('window.game', undefined, { timeout: 20000 })
  await page.evaluate('window.game.game.view.run || window.game.game.resume()')
  await page.waitForTimeout(900)
  const run = <T>(code: string) => page.evaluate(code) as Promise<T>
  const snap = (name: string) => shot(`scene-${fix}${TAG}-${name}`)
  const spot = (ring: number, sector: number) => run<Spot>(`window.game.dial.place({ cell: { ring: ${ring}, sector: ${sector} } })`)
  if (BARE) await run(`document.querySelector('#ui').style.display = 'none'`)

  if (parts.includes('rest')) await snap('rest')
  if (parts.includes('try')) {
    // Колокол туда, где он меняет больше всего.
    const best = await run<{ ring: number; sector: number }>(`(() => { const g = window.game.game; g.pick(0); let best = null, top = -1; for (const c of g.view.allowed) { g.hoverCell(c); const p = g.view.preview, n = Object.keys(p.gains).length + p.launches.length * 5; if (n > top) { top = n; best = c } } return best })()`)
    const at = await spot(best.ring, best.sector)
    await page.mouse.move(at.x, at.y + 8)
    await page.waitForTimeout(500)
    await snap('try-bell')
    await run('window.game.game.showChain(true)'); await page.waitForTimeout(400); await snap('try-chain'); await run('window.game.game.showChain(false)')
    await run('window.game.game.pick(2)')
    const free = await run<{ ring: number; sector: number }>('window.game.game.view.allowed[0]'), silver = await spot(free.ring, free.sector)
    await page.mouse.move(silver.x, silver.y + 8); await page.waitForTimeout(400); await snap('try-silver')
    await run('window.game.game.demolishMode()')
    const old = await spot(0, 2); await page.mouse.move(old.x, old.y + 10); await page.waitForTimeout(400); await snap('try-demolish')
    await run('window.game.game.drop()')
  }
  if (parts.includes('ring')) {
    const a = await spot(1, 11), b = await spot(1, 1)
    await page.mouse.move(a.x, a.y + 14); await page.waitForTimeout(350); await snap('ring-hover')
    await page.mouse.down(); await page.mouse.move(b.x + 10, b.y + 30, { steps: 12 }); await page.waitForTimeout(250); await snap('ring-drag')
    await page.mouse.up(); await page.waitForTimeout(500); await snap('ring-done')
    console.log('после поворота:', await run('JSON.stringify({ coils: window.game.game.view.run.coils, ring: window.game.game.view.run.rings[1].map((b) => b && b.id) })'))
    await run('window.game.game.undo()'); await page.waitForTimeout(400)
  }
  if (parts.includes('chain')) { await run('window.game.game.showChain(true)'); await page.waitForTimeout(500); await snap('chain'); await run('window.game.game.showChain(false)'); await page.waitForTimeout(300) }
  if (parts.includes('fps')) {
    // Настоящая скорость показа: кадры между вызовами, самый длинный и доля медленных.
    console.log('кадры:', await run(`new Promise((done) => { const g = window.game.game, list = []; let last = performance.now(); g.launch(); const f = (t) => { list.push(t - last); last = t; if (g.view.playing) requestAnimationFrame(f); else { const s = list.slice(2).sort((a, b) => a - b), at = (k) => s[Math.floor(s.length * k)].toFixed(1); done(JSON.stringify({ frames: s.length, median: at(0.5), p95: at(0.95), worst: at(0.999), calls: window.game.stage.renderer.info.render.calls, triangles: window.game.stage.renderer.info.render.triangles })) } }; requestAnimationFrame(f) })`))
  }
  if (parts.includes('play')) {
    // Показ останавливается в нужный миг: так снимок не зависит от скорости машины.
    await run('(() => { window.game.stage.speed = 0; window.game.game.launch() })()')
    let now = 0
    for (const t of AT.split(',').map(Number)) {
      for (; now < t - 0.001; now += 1 / 60) await run('window.game.stage.step(1 / 60)')
      await snap(`play-${t}`)
    }
  }
}
