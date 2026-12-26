import * as THREE from 'three'
import type { Dial, Game, View } from '../app/contract.ts'
import { signTip } from '../ui/info.ts'
import type { GameEvent, RunState } from '../core/types.ts'
import { hideTip, showTip, type Place } from '../ui/tip.ts'
import { settings } from '../app/settings.ts'
import { loadAtlas } from './atlas.ts'
import { Load } from './basket.ts'
import { City } from './city.ts'
import { Fx } from './fx.ts'
import { createCamera } from './camera.ts'
import { buildClock } from './clock.ts'
import { buildGround, lampSpots } from './ground.ts'
import { Hand } from './hand.ts'
import { Hands } from './input.ts'
import { angleOf, layoutOf, polar, RAIL } from './layout.ts'
import { createLight } from './light.ts'
import { Models, type Part } from './models.ts'
import { night } from './night.ts'
import { Play, type Cast } from './play.ts'
import { Probe } from './probe.ts'
import { Signs } from './signs.ts'
import type { Stage } from './stage.ts'

/** Циферблат с городом. Собирает части по договору: земля, дома, стрелка с корзиной, показ журнала, мышь. */
export async function createDial(stage: Stage, game: Game): Promise<Dial> {
  const models = new Models(), world = new THREE.Group(), fx = new Fx(stage), light = createLight(stage), clock = buildClock(), camera = createCamera(stage)
  await Promise.all([
    models.load(Object.keys(import.meta.glob('/public/models/*.glb', { query: '?url' })).map((p) => p.replace('/public/', './'))),
    loadAtlas(() => fx.redraw()),
  ])
  stage.scene.add(world)
  let cast: Cast | null = null, play: Play | null = null, probe: Probe | null = null, key = '', seed = '', gardens = false

  // ── кадр: идёт, пока что-нибудь движется ──
  let awake = false, time = 0, mood = 0, tick = 0
  /** Дома поменялись без движения: тень надо пересчитать один раз. */
  let moved = true
  light.set(0)
  function frame(dt: number) {
    const { city, hand, load, signs, tower } = cast!, { playing, run } = game.view
    time += dt
    play!.tick(dt); fx.update(dt)
    const moving = [city.update(dt, time), hand.update(dt)].some(Boolean) || fx.busy || playing
    // Механизм: на показе идёт ровно, в покое поворачивается тактами.
    tick = Math.max(0, tick - dt * 2.4)
    const turn = playing ? dt * 0.55 : dt * tick * tick * 1.5
    if (turn) { clock.works.turn(turn); city.idle(turn); for (const n of tower.node.children) if (n.userData.part) n.rotation[(n.userData.part as Part).axis] += turn * (n.userData.part as Part).amount }
    const want = playing ? 1 : run?.phase === 'lost' ? 1.3 : probe!.dim * 0.85
    mood += (want - mood) * (1 - Math.exp(-dt * 6))
    if (Math.abs(mood - want) < 0.004) mood = want
    const busy = [moving, load.update(dt), signs.update(dt), probe!.update(dt), camera.update(dt), tick > 0, mood !== want].some(Boolean)
    light.set(mood)
    if (moving || moved) { light.shadows(); moved = false }
    fx.redraw()
    awake = busy
    return busy
  }
  function wake() { if (!awake && cast) { awake = true; stage.animate(frame) } }
  // В покое часы тикают раз в две секунды, между тактами кадры не рисуются.
  setInterval(() => {
    if (!cast || document.hidden || !world.visible || game.view.playing || settings.calm) return
    tick = 1
    const homes = [...cast.city.houses.values()], h = homes[Math.floor(Math.random() * homes.length)]
    if (h) { cast.city.light(h, 0, 0.35); play!.puff(h) }
    wake()
  }, 2000)
  addEventListener('pointermove', (e) => { if (cast && !stage.canvas.hasPointerCapture(e.pointerId)) { camera.follow(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5); wake() } }, { passive: true })

  /** Собрать циферблат под башню и стрелку забега. */
  function build(run: RunState, split: boolean) {
    night.value = split ? 1 : 0
    const id = run.setup.tower, l = layoutOf(id), city = new City(l, models), hand = new Hand(l, models, run.setup.hand), name = 'tower-' + id, node = models.make(models.has(name) ? name : 'tower-townhall'), size = l.inner * 0.8
    world.clear()
    node.scale.setScalar(size); node.position.y = 0.06
    cast = { l, city, hand, load: new Load(hand), fx, signs: new Signs(l, city), tower: { node, size, height: new THREE.Box3().setFromObject(node).max.y } }
    play = new Play(cast, camera.kick)
    probe = new Probe(l, city, fx, models)
    fx.still.length = 0
    const lamps = lampSpots(l), up = new THREE.Vector3()
    fx.still.push(
      // Свет окон и фонарей на земле: дешёвые круги вместо десятков ламп.
      () => {
        for (const p of lamps) {
          // Днём фонари погашены.
          const on = night.value ? (p.x < 0.01 ? 1.25 : 0) : 1
          if (on) { fx.ring(up.copy(p).multiplyScalar(0.96), 0.52, { color: '#ffb45c', fill: 0.42, band: 0, alpha: 0.5 * on }); fx.icon('glow', up.copy(p).setY(0.56), { size: 64 * on, color: '#ffbe6a', light: 1, alpha: 0.8 }) }
        }
        city.warm(fx)
        cast!.signs.draw(fx, mood)
      },
      () => { if (gardens && !probe!.dim) city.growths(fx) },
      () => probe!.draw(),
      () => cast!.load.draw(fx),
    )
    world.add(clock.root, city.root, probe.root, node, hand.root, hand.beam, buildGround(l, split, models.shape('lamp')), fx.group)
  }

  new Hands(stage, game, () => cast?.city ?? null, {
    wake,
    // Медальон знака на ободе рассказывает о себе сам: под ним нет участка.
    medal(sector) {
      const id = sector === null ? null : cast?.signs.at(sector) ?? null
      if (!id) { hideTip(world); return false }
      const p = dial.place({ sector: sector! })
      if (p) showTip(signTip(id), { x: p.x - 24, y: p.y - 24, w: 48, h: 48 }, world)
      return true
    },
  })

  game.on((view, change) => {
    if (cast && (change === 'hover' || change === 'tool' || change === 'state' || change === 'playing' || change === 'chain')) { probe!.sync(view); wake() }
  })

  /** Привести всё к состоянию сразу. */
  function sync(view: View) {
    const run = view.run
    world.visible = !!run
    fx.stop()
    if (!run) return
    // Лунатики и лунная стрелка живут временем суток: циферблат делится на день и ночь.
    const { tower: name, hand: arrow, guilds } = run.setup, split = arrow === 'moon' || guilds.includes('lunatics'), want = [name, arrow, split].join()
    if (want !== key) { key = want; build(run, split) }
    const { city, hand, load, tower, signs } = cast!
    if (seed !== run.setup.seed) { seed = run.setup.seed; city.clear() }
    city.sync(run); city.lamps = run.phase === 'lost' ? 0.12 : run.phase === 'won' ? 3.6 : 2; city.settle()
    hand.rest(); load.set(run.kept); tower.node.scale.setScalar(tower.size)
    signs.set(run.signs); gardens = run.setup.guilds.includes('gardeners')
    probe!.sync(view)
    moved = true
    wake()
  }

  const dial: Dial = {
    sync,
    event(e: GameEvent, skipped) { if (cast && !skipped) { play!.event(e); moved = true; wake() } },
    place(what): Place | null {
      if (!cast) return null
      const p = new THREE.Vector3(), { city, l, hand, tower } = cast
      if ('cell' in what) { const h = city.at(what.cell); if (h) city.over(h, 0.9, p); else city.point(what.cell, 0.3, p) }
      else if ('building' in what) { const h = city.houses.get(what.building); if (!h) return null; city.over(h, 0.95, p) }
      else if ('sector' in what) { const q = polar(RAIL, angleOf(l, what.sector)); p.set(q.x, 0.1, q.z) }
      else if ('ring' in what) { const q = polar(l.inner + (what.ring + 0.5) * l.depth, Math.PI * 0.75); p.set(q.x, 0.1, q.z) }
      else if ('hand' in what) hand.basket(p)
      else p.set(0, tower.height, 0)
      const s = stage.project(p)
      return s.visible ? { x: s.x, y: s.y } : null
    },
    visible(on) { world.visible = on && !!game.view.run; stage.invalidate() },
  }
  return dial
}
