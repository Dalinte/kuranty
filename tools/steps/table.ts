// Сукно вокруг часов: вещи часовщика в окнах разной ширины и его тень. SHADE=1 снимает проход тени и считает кадры, CALM=1 проверяет, что в «Меньше движения» её нет.
//   WHO=scene SIZES=1920x1080 npm run shot -- --steps tools/steps/table.ts
import type { Page } from 'playwright-core'
import { load } from './state.ts'

/** Сколько вершин вещей видно в окне и сколько из них попало под каждый прибор. */
const UNDER = `(() => {
  const { stage } = window.game, V = stage.camera.position.constructor, under = {}; let seen = 0
  const boxes = [...document.querySelectorAll('.hud > :not(.corner), .hud > .corner > *')].map((e) => [e.className, e.getBoundingClientRect()]).filter(([, b]) => b.width)
  for (const m of stage.scene.getObjectByName('table').children) if (m.visible) for (let i = 0, p = m.geometry.attributes.position; i < p.count; i += 2) {
    const { x, y } = stage.project(new V(p.getX(i), p.getY(i), p.getZ(i)))
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue
    seen++
    for (const [name, b] of boxes) if (x > b.left && x < b.right && y > b.top && y < b.bottom) under[name] = (under[name] ?? 0) + 1
  }
  return 'точек видно ' + seen + ', под приборами ' + JSON.stringify(under)
})()`
/** Во сколько вызовов отрисовки обходятся вещи. */
const CALLS = `(() => {
  const { stage } = window.game, { info } = stage.renderer, table = stage.scene.getObjectByName('table'), count = () => { info.reset(); stage.renderNow(); return info.render.calls }
  info.autoReset = false
  table.visible = false; const bare = count(); table.visible = true; const all = count(); info.autoReset = true
  return 'вызовов отрисовки ' + all + ', без вещей ' + bare
})()`
const ALL = '1280x960,1440x900,1366x768,1920x1080,2560x1440,1920x950,1366x650,2560x1300,2560x1080,3440x1440,2560x950,3840x1080'

const { SIZES = '1920x1080,1366x768,2560x1080,2560x1440,1280x960', SHADE, CALM, CITY = 'late' } = process.env
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  // Первая загрузка должна кончиться: иначе новый забег затрёт подложенное сохранение.
  await page.waitForFunction('window.game && window.game.game.view.run', undefined, { timeout: 30000 })
  // Такт часов идёт раз в три секунды, тень выходит на двадцатый. Чтобы не ждать минуту, сценарий отсчитывает такты сам.
  await page.addInitScript('{ const real = window.setInterval; window.setInterval = (f, ms, ...rest) => { if (ms === 3000) window.beat = f; return real(f, ms, ...rest) } }')
  const { k } = await load(page, CITY, (s) => s.phase === 'build')
  await page.evaluate(`document.querySelectorAll('.hint').forEach((h) => h.remove())`)
  const shots = SIZES.split(',')
  for (const size of new Set([...ALL.split(','), ...shots])) {
    const [width, height] = size.split('x').map(Number) as [number, number], pose = shots.includes(size)
    await page.setViewportSize({ width, height }); await page.mouse.move(width / 2, height / 2 - 60); await page.waitForTimeout(pose ? 700 : 250)
    k.say(size, await page.evaluate(UNDER))
    if (pose) { k.say(size, await page.evaluate(CALLS)); await shot(`table-${size}`) }
  }
  if (!SHADE && !CALM) return
  await page.setViewportSize({ width: 1920, height: 1080 })
  await page.evaluate(`(() => { const s = window.game.stage, draw = s.renderNow.bind(s); window.drawn = 0; s.renderNow = () => { window.drawn++; draw() } })()`)
  const count = async (what: string, ms: number) => { const a = await k.get<number>('window.drawn'); await page.waitForTimeout(ms); k.say(what, (((await k.get<number>('window.drawn')) - a) / ms * 1000).toFixed(1), 'кадров в секунду') }
  const walk = () => page.evaluate('for (let i = 0; i < 20; i++) window.beat()')
  await page.waitForTimeout(1500)
  if (SHADE) {
    await count('покой без тени:', 9000)
    await walk()
    for (let i = 0; i < 6; i++) { await count(`тень, ${i * 2} с:`, 1900); await shot(`table-shade-${i}`) }
    await page.waitForTimeout(3000)
  }
  if (CALM) {
    await page.evaluate('window.game.settings.calm = true')
    await walk(); await page.waitForTimeout(6000); await shot('table-calm')
    await count('«Меньше движения»:', 3000)
  }
}
