// Снимает часы для верстака прямо из игры: башни, стрелки и первые здания гильдий, каждое отдельно, на прозрачном фоне.
//   WHO=ui npm run shot -- --size 1500x1300 --steps art/images/clocks.ts     потом python3 art/images/cut.py clocks
// ONLY=home снимает одни дома, ONLY=arm одни стрелки.
// Прозрачность получается из двух кадров, на чёрном и на белом: где они равны, там предмет. Третий кадр даёт цвет со светом игры.
import { mkdirSync, writeFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { guilds } from '../../src/content/guilds.ts'
import { hands } from '../../src/content/hands.ts'
import { towers } from '../../src/content/towers.ts'

const OUT = process.env.OUT ?? '.shots/clocks'
/** Камера верстака. Те же числа стоят в src/ui/bench.ts: по ним рубины и знаки ложатся на обод. */
const BENCH = { tilt: 60, dist: 30, y: -0.55, z: 0.3 }, ABOVE = { tilt: 90, dist: 31, y: 0, z: 0 }

const tools = `(() => {
  const g = window.game, s = g.stage, cam = s.camera, bloom = s.finish, bg = s.scene.background
  const world = s.scene.children.find((o) => o.isGroup && o.children.length >= 3 && o.children[0].children.length > 6), [clock, board, fx] = world.children
  s.speed = 0; bloom.edge = 0
  clock.children[0].visible = clock.children[1].visible = false
  window.bench = {
    run(tower, hand, house) {
      g.game.newRun({ tower, hand, guilds: ['bakers', 'ringers'], step: 0, seed: 'bench' })
      const v = g.game.view, rings = v.run.rings.map((r) => r.map(() => null))
      if (house) rings[1][5] = { uid: 1, id: house, level: 1, growth: 0 }
      g.dial.sync({ ...v, run: { ...v.run, rings, signs: v.run.signs.map(() => null) } })
      for (let i = 0; i < 24; i++) s.step(0.06)
    },
    aim(c) {
      const t = c.tilt * Math.PI / 180, flat = c.tilt === 90
      cam.clearViewOffset(); cam.up.set(0, flat ? 0 : 1, flat ? -1 : 0)
      cam.position.set(0, c.y + Math.sin(t) * c.dist, c.z + (flat ? 0 : Math.cos(t) * c.dist)); cam.lookAt(0, c.y, c.z); cam.updateMatrixWorld()
    },
    shoot(what) {
      const [city, probe, tower, hand, beam, ground] = board.children, all = what === 'clock'
      clock.visible = fx.visible = probe.visible = tower.visible = ground.visible = all
      city.visible = all || what === 'house'
      // Дом добавлен на своё кольцо последним, всё перед ним это земля.
      if (what === 'house') city.children.forEach((ring, r) => ring.children.forEach((x, i) => { x.visible = r === 1 && i === ring.children.length - 1 }))
      hand.visible = what === 'hand' || what === 'arrow'; beam.visible = false
      // На часах стрелка смотрит на десять: там нет ни башни, ни первых домов.
      const a = what === 'hand' ? -Math.PI / 3 : 0
      hand.rotation.y = Math.PI - a; hand.children[0].children[1].rotation.y = a - Math.PI
      // В футляре стрелка лежит без корзины.
      hand.children[0].children[1].visible = what === 'hand'
      const out = {}, frame = (name, color, finish) => { s.finish = finish; bg.set(color); s.renderer.shadowMap.needsUpdate = true; s.renderNow(); out[name] = s.canvas.toDataURL('image/png') }
      frame('k', '#000000', null); frame('w', '#ffffff', null); frame('c', '#1c100a', bloom)
      return out
    },
  }
})()`

export default async (page: Page) => {
  mkdirSync(OUT, { recursive: true })
  const ready = () => page.waitForFunction('window.game', undefined, { timeout: 30000 })
  await ready()
  // Первый забег учебный и всегда на кухне, поэтому берём бывалого игрока.
  await page.evaluate(`localStorage.setItem('kuranty.profile', JSON.stringify({ v: 1, data: { ...window.game.game.view.profile, runs: 7, wins: { kitchen: 1 }, systems: ['heart', 'silver', 'gears', 'forks', 'signs', 'special', 'steps'], hints: ['open-heart'] } }))`)
  await page.reload(); await ready(); await page.waitForTimeout(500)
  await page.evaluate(tools)
  const save = async (name: string, what: string, camera: object) => {
    await page.evaluate(`window.bench.aim(${JSON.stringify(camera)})`)
    const shots = await page.evaluate(`window.bench.shoot('${what}')`) as Record<string, string>
    for (const [k, url] of Object.entries(shots)) writeFileSync(`${OUT}/${name}.${k}.png`, Buffer.from(url.split(',')[1]!, 'base64'))
    console.log(name)
  }
  const only = process.env.ONLY, need = (what: string) => !only || only === what
  if (need('clock')) for (const t of towers) { await page.evaluate(`window.bench.run('${t.id}', 'hour')`); await save(`clock-${t.id}`, 'clock', BENCH); await save(`dial-${t.id}`, 'clock', ABOVE) }
  if (need('arm')) for (const h of hands) { await page.evaluate(`window.bench.run('townhall', '${h.id}')`); await save(`arm-${h.id}`, 'hand', BENCH); await save(`arrow-${h.id}`, 'arrow', ABOVE) }
  if (need('home')) for (const id of [...guilds.map((g) => g.starter), 'market']) { await page.evaluate(`window.bench.run('townhall', 'hour', '${id}')`); await save(`home-${id}`, 'house', BENCH) }
}
