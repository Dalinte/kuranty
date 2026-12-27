// Числа над домами, улучшение и корзина на собранных вручную городах.
//   WHO=scene SHOW=nine,zero,try,up,eyed,tab,off,basket,late,react,fps npm run shot -- --size 1366x768 --steps tools/steps/dial.ts
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { town, type Plot } from '../../tests/kit.ts'
import type { RunState } from '../../src/core/types.ts'
import { kit } from './qa-kit.ts'
import { film } from './story.ts'

const { SHOW = 'nine,zero,try,up,eyed,tab,off,basket,late', TAG = '' } = process.env
const offers = (...ids: string[]) => ids.map((id) => ({ id, sector: null })), plain = { tower: 'kitchen' } as const, fresh = { built: 0, coils: 6 }
/** Сорок домов на вокзале: всё, что умеет подписывать табличка. */
const crowd = (): Plot[] => {
  const ids = ['field', 'mill', 'bakery', 'market', 'chapel', 'tavern', 'house', 'oven', 'barn', 'fair', 'metronome', 'anchor', 'post', 'weighhouse', 'square', 'belfry', 'fountain', 'bakeshop', 'canteen', 'apprentice']
  return Array.from({ length: 40 }, (_, i): Plot => [ids[(i * 7) % ids.length]!, 1 + (i % 2), 1 + Math.floor(i / 2), (1 + (i % 3)) as 1 | 2 | 3])
}
const cities: Record<string, () => RunState> = {
  nine: () => town([['field', 1, 2, 3], ['market', 1, 6], ['chapel', 1, 1], ['house', 2, 4], ['house', 2, 5]], plain, { ...fresh, offers: offers('market', 'house', 'mill') }),
  zero: () => town([['field', 1, 1], ['bakery', 1, 2], ['mill', 1, 4], ['market', 1, 6]], plain, { ...fresh, offers: offers('house', 'chapel', 'field') }),
  up: () => town([['field', 1, 1], ['mill', 1, 3], ['bakery', 1, 4], ['market', 1, 6], ['market', 2, 7, 2], ['house', 2, 2], ['chapel', 2, 5]], plain, { ...fresh, offers: offers('market', 'field', 'post') }),
  /** Весовая и трактир откликаются на чужую работу, почта запускает соседа, рынок не успевает. */
  react: () => town([['field', 1, 1, 3], ['weighhouse', 2, 8], ['mill', 1, 2, 2], ['bakery', 1, 3], ['tavern', 1, 4], ['post', 2, 6], ['market', 1, 6], ['chapel', 1, 7]], plain, { ...fresh, built: 1, offers: offers('house', 'field', 'mill') }),
  late: () => town(crowd(), { tower: 'station', guilds: ['bakers', 'clockmakers'] }, { ...fresh, hour: 11, offers: offers('mill', 'chapel', 'theatre') }),
}
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const show = SHOW.split(','), k = kit(page), profile = readFileSync('tools/steps/tour.ts', 'utf8').match(/JSON\.stringify\((\{ v: 1, data: \{[\s\S]*?\} \} \})\)/)![1]!
  const open = async (name: string) => {
    await page.evaluate(`(() => { localStorage.clear(); localStorage.setItem('kuranty.2.profile', JSON.stringify(${profile})); localStorage.setItem('kuranty.settings', JSON.stringify({ hints: false, speed: 1 })) })()`)
    await page.evaluate((x: RunState) => localStorage.setItem('kuranty.2.run', JSON.stringify({ v: 1, data: x })), cities[name]!())
    await page.reload(); await k.ready(); await k.wait(900)
    await page.evaluate(`window.game.game.resume(); document.querySelectorAll('.screen').forEach((e) => e.remove())`); await k.wait(1700)
    await page.mouse.move(20, 400); await k.wait(200)
  }
  const over = async (ring: number, sector: number) => { const p = await k.place(ring, sector); await page.mouse.move(p.x, p.y, { steps: 4 }); await k.wait(650) }
  const snap = (name: string) => shot(`dial${TAG}-${name}`)
  await k.ready()
  if (show.includes('nine') || show.includes('basket')) {
    await open('nine')
    if (show.includes('nine')) await snap('nine')
    if (show.includes('basket')) { const p = await k.get<{ x: number; y: number }>('G.dial.place({ hand: true })'); await page.mouse.move(p.x, p.y + 6, { steps: 3 }); await k.wait(400); await snap('basket') }
  }
  if (show.includes('zero')) { await open('zero'); await snap('zero') }
  if (['try', 'up', 'eyed', 'tab', 'off'].some((x) => show.includes(x))) {
    await open('up')
    if (show.includes('eyed')) { await k.get('g.eye("field")'); await k.wait(600); await snap('eyed'); await k.get('g.eye(null)') }
    if (show.includes('up')) { await k.get('g.pick(0)'); await k.wait(600); await snap('up'); await over(0, 5); await snap('up-try'); await k.get('g.drop()') }
    if (show.includes('try')) { await k.get('g.pick(2)'); await over(0, 1); await snap('try'); await k.get('g.drop()') }
    await page.mouse.move(20, 400)
    if (show.includes('tab')) { await k.get('g.showChain(true)'); await k.wait(700); await snap('tab'); await k.get('g.showChain(false)') }
    if (show.includes('off')) { await page.evaluate('window.game.settings.labels = false'); await k.get('g.showChain(true)'); await k.get('g.showChain(false)'); await k.wait(600); await snap('off'); await k.get('g.pick(2)'); await over(0, 1); await snap('off-try') }
  }
  if (show.includes('react')) { await open('react'); await snap('react'); await film(page, shot, `dial${TAG}-react`, 0.35) }
  if (show.includes('late') || show.includes('fps')) {
    await open('late')
    if (show.includes('late')) { await snap('late'); await over(1, 7); await snap('late-hover'); await page.mouse.move(20, 400); await k.get('g.showChain(true)'); await k.wait(700); await snap('late-tab'); await k.get('g.showChain(false)'); await k.get('g.pick(0)'); await over(0, 21); await snap('late-try'); await k.get('g.drop()') }
  }
  if (show.includes('fps')) {
    // Цена кадра вместе с видеокартой: сцена шагает сама, а чтение точки ждёт, пока кадр дорисован. Замеры чередуются, берём медиану.
    const cost = await page.evaluate(`(async () => {
      const { stage, game, settings } = window.game, gl = stage.renderer.getContext(), px = new Uint8Array(4), mid = (v) => v.sort((a, b) => a - b)[v.length >> 1].toFixed(2)
      const run = (n, wait) => { const t = performance.now(); for (let i = 0; i < n; i++) { stage.step(1 / 60); if (wait) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) } return (performance.now() - t) / n }
      const out = { on: [], off: [], cpuOn: [], cpuOff: [] }
      for (let i = 0; i < 8; i++) for (const on of i % 2 ? [true, false] : [false, true]) {
        settings.labels = on; game.pick(1); stage.speed = 0; run(20, true)
        out[on ? 'on' : 'off'].push(run(40, true)); out[on ? 'cpuOn' : 'cpuOff'].push(run(20, false)); gl.finish(); stage.speed = 1; game.drop()
      }
      return 'с числами ' + mid(out.on) + ', без чисел ' + mid(out.off) + '; из них процессор ' + mid(out.cpuOn) + ' и ' + mid(out.cpuOff)
    })()`) as string
    k.say('кадр на сорока домах, мс:', cost)
  }
  if (k.errors.length) throw new Error(k.errors.join('; '))
}
