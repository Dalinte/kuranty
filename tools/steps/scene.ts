// Сцена на большом городе: записанное состояние кладётся в сохранение, дальше настоящая игра.
//   WHO=scene npm run shot -- --query "?play" --steps tools/steps/scene.ts
// PART=rest,play,try,ring,chain,sign,master,medal,idle,fps что снимать, aim проверяет попадание мышью. FIX=early,late,kitchen,station,astro,ghosts состояния, все за один запуск. AT=0.4,1.2 моменты показа в секундах. BARE=1 без приборов, FOG=1 туман, COILS=1 запас витков, GUILDS=a,b гильдии.
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { signsAt, town, type Plot } from '../../tests/kit.ts'

const { FIX = 'late', PART = 'play', AT = '0.45,1.45,2.1,3.65,5.45,7.65', BARE, TAG = '' } = process.env, parts = PART.split(',')
interface Spot { x: number; y: number }
/** Башни, которых нет среди записанных оборотов. */
const cities: Record<string, () => unknown> = {
  kitchen: () => town([['field', 1, 2, 1, 3], ['mill', 1, 3], ['bakery', 1, 4, 2], ['market', 1, 6], ['belfry', 2, 3], ['house', 2, 5], ['oven', 2, 7, 3]], { tower: 'kitchen' }, { turn: 2, revolution: 5, hour: 2, coins: 22, coils: 6, signs: signsAt(8, { 2: 'golden', 5: 'booming' }) }),
  station: () => town([...['field', 'mill', 'bakery', 'market', 'chapel', 'tavern', 'house', 'oven', 'barn', 'fair', 'metronome', 'anchor', 'pendulum', 'post'].map((id, i): Plot => [id, 1, i * 1.6 + 1 | 0, 1 + (i % 3) as 1 | 2 | 3]), ...['belfry', 'jingles', 'foundry', 'greatbell', 'wallclock', 'hourglass', 'warehouse', 'theatre', 'square', 'pier', 'keymaker', 'watchtower'].map((id, i): Plot => [id, 2, i * 2 + 1, 1 + (i % 3) as 1 | 2 | 3])], { tower: 'station', hand: 'minute', guilds: ['ringers', 'clockmakers'] }, { turn: 2, revolution: 14, hour: 5, coins: 640, coils: 7, signs: signsAt(24, { 2: 'double', 5: 'rusty', 9: 'lucky', 12: 'mirrored', 15: 'winding', 18: 'desert', 21: 'blooming', 23: 'lavish' }) }),
  ghosts: () => town([['crypt', 1, 1, 2], ['herbalist', 1, 3], ['still', 1, 5, 2], ['market', 1, 7], ['knell', 1, 9, 3], ['ghost', 1, 11, 2], ['ruin', 2, 2, 2], ['laboratory', 2, 4], ['pharmacy', 2, 6, 3], ['medium', 2, 8, 2], ['ghostball', 2, 10], ['academy', 2, 12, 2], ['gallery', 3, 1, 2], ['homunculus', 3, 3], ['opus', 3, 5, 3], ['mistgarden', 3, 7, 1, 6], ['philosopher', 3, 9, 2], ['ghost', 3, 11]], { hand: 'reverse', guilds: ['alchemists', 'ghosts'] }, { turn: 2, revolution: 12, hour: 5, coins: 430, coils: 7, signs: signsAt(12, { 3: 'trade', 6: 'magnet', 9: 'tailwind', 12: 'busy' }) }),
  astro: () => town([['moonhouse', 1, 1, 2], ['market', 1, 3], ['burrow', 1, 5, 2], ['fullmoon', 1, 8, 2], ['midnight', 1, 10, 3], ['observatory', 2, 2, 2], ['ferry', 2, 4], ['tavern', 2, 7, 2], ['moonhouse', 2, 9, 3], ['chapel', 2, 11], ['house', 3, 1, 2], ['burrow', 3, 3], ['bakery', 3, 5], ['observatory', 3, 8, 3], ['fullmoon', 3, 10], ['house', 3, 12]], { tower: 'astro', hand: 'moon', guilds: ['lunatics', 'smugglers'] }, { turn: 2, revolution: 11, hour: 4, coins: 210, coils: 6, signs: signsAt(12, { 2: 'golden', 7: 'mirrored', 10: 'booming' }) }),
}
export default async (page: Page, shot: (name: string) => Promise<void>) => { for (const fix of FIX.split(',')) await scene(page, shot, fix) }

async function scene(page: Page, shot: (name: string) => Promise<void>, fix: string) {
  const before = (cities[fix]?.() ?? JSON.parse(readFileSync(`tests/fixtures/${fix}.json`, 'utf8')).before) as Record<string, unknown>
  // Для примерки нужны колокол, который запускает соседей, и серебряное здание со своим временем.
  before.built = 0; before.coils = Number(process.env.COILS ?? 6)
  if (process.env.GUILDS) before.setup = { ...(before.setup as object), guilds: process.env.GUILDS.split(',') }
  const choice = parts.includes('sign') ? { type: 'sign', options: ['golden', 'lucky', 'mirrored'] } : parts.includes('master') ? { type: 'master' } : null
  if (choice) Object.assign(before, { phase: 'choice', choices: [choice] })
  if (process.env.FOG) before.plan = { ...(before.plan as object), rules: ['fog'] }
  // Вторые часы повторяют здание города ниже третьего уровня: на них проверяется улучшение.
  const twin = (before.rings as ({ id: string; level: number } | null)[][]).flat().find((b) => b && b.level < 3 && b.id !== 'ghost')!.id
  before.offers = [{ id: 'belfry', sector: null }, { id: twin, sector: null }, { id: 'theatre', sector: 4 }]
  // Игра должна сперва загрузиться, иначе новый забег затрёт подложенное сохранение.
  await page.waitForFunction('window.game && window.game.game.view', undefined, { timeout: 30000 })
  await page.evaluate((data) => { localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data })); localStorage.setItem('settings', JSON.stringify({ hints: false })) }, before)
  await page.reload({ waitUntil: 'load' })
  await page.waitForFunction('window.game', undefined, { timeout: 20000 })
  await page.evaluate('window.game.game.view.run || window.game.game.resume()')
  await page.waitForTimeout(1500)
  const uids = JSON.stringify((before.rings as ({ uid: number } | null)[][]).flat().filter(Boolean).length), real = await page.evaluate('String(window.game.game.view.run.rings.flat().filter(Boolean).length)')
  if (uids !== real) throw new Error(`Загрузился другой город: зданий ${real}, а должно быть ${uids}`)
  const run = <T>(code: string) => page.evaluate(code) as Promise<T>
  const snap = (name: string) => shot(`scene-${fix}${TAG}-${name}`)
  const spot = (ring: number, sector: number) => run<Spot>(`window.game.dial.place({ cell: { ring: ${ring}, sector: ${sector} } })`)
  if (BARE) await run(`document.querySelector('#ui').style.display = 'none'`)

  if (parts.includes('rest')) await snap('rest')
  if (choice) {
    // Награда уже выбрана, осталось показать место в городе.
    await run('window.game.game.choose(0)'); await page.waitForTimeout(300)
    const at = await spot(1, choice.type === 'sign' ? 4 : 2); await page.mouse.move(at.x, at.y + 10); await page.waitForTimeout(450); await snap(choice.type)
  }
  if (parts.includes('medal')) {
    const sector = await run<number>('window.game.game.view.run.signs.findIndex(Boolean)'), at = await run<Spot>(`window.game.dial.place({ sector: ${sector} })`)
    await page.mouse.move(at.x, at.y); await page.waitForTimeout(300); await snap('medal')
  }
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
  if (parts.includes('aim')) {
    // Мышь идёт в середину каждого участка и в крышу каждого дома: туда ли смотрит игра.
    const frame = () => page.evaluate('new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))')
    const walk = async (what: string, cells: { ring: number; sector: number }[]) => {
      const bad: string[] = []
      for (const c of cells) {
        const at = await spot(c.ring, c.sector)
        await page.mouse.move(at.x, at.y); await frame()
        const h = await run<{ ring: number; sector: number } | null>('window.game.game.view.hover')
        if (h?.ring !== c.ring || h.sector !== c.sector) bad.push(`${c.ring}:${c.sector}→${h ? h.ring + ':' + h.sector : 'пусто'}`)
      }
      console.log(`${fix}, ${what}: точек ${cells.length}, мимо ${bad.length} ${bad.join(' ')}`)
    }
    const cells = (filter: string) => run<{ ring: number; sector: number }[]>(`(() => { const v = window.game.game.view; return v.run.rings.flatMap((r, ring) => r.map((b, sector) => ({ ring, sector, b }))).filter(({ ring, sector, b }) => ${filter}).map(({ ring, sector }) => ({ ring, sector })) })()`), may = 'v.allowed.some((a) => a.ring === ring && a.sector === sector)'
    await page.mouse.move(4, 500); await run('window.game.game.pick(1)')
    await walk('постройка на пустые участки', await cells(`!b && ${may}`)); await walk('постройка на такое же здание', await cells(`b && ${may}`)); await run('window.game.game.drop()')
    await run('window.game.game.demolishMode()'); await walk('снос', await cells('b')); await run('window.game.game.drop()')
    await walk('свободная рука на домах', await cells('b')); await walk('свободная рука на пустых участках', await cells('!b'))
  }
  if (parts.includes('idle')) {
    await page.waitForTimeout(1500)
    console.log('в покое:', await run(`new Promise((done) => { const s = window.game.stage, draw = s.renderNow.bind(s); let n = 0; s.renderNow = () => { n++; draw() }; setTimeout(() => { s.renderNow = draw; done((n / 8).toFixed(1) + ' кадров в секунду') }, 8000) })`))
  }
  if (parts.includes('fps')) {
    // Настоящая скорость показа: промежутки между кадрами и сколько из них считает сама сцена.
    console.log('кадры:', await run(`new Promise((done) => {
      const g = window.game.game, s = window.game.stage, list = [], cpu = [], step = s.step.bind(s)
      s.step = (dt) => { const t = performance.now(); step(dt); cpu.push(performance.now() - t) }
      let last = performance.now()
      const at = (l, k) => [...l].sort((a, b) => a - b)[Math.floor(l.length * k)].toFixed(1)
      const f = (t) => { list.push(t - last); last = t; if (g.view.playing) requestAnimationFrame(f); else { s.step = step; done('всего ' + list.length + ', медиана ' + at(list, 0.5) + ' мс, 95% до ' + at(list, 0.95) + ' мс; скрипт сцены медиана ' + at(cpu, 0.5) + ' мс, 95% до ' + at(cpu, 0.95) + ' мс') } }
      g.launch(); requestAnimationFrame(f)
    })`))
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
