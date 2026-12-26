import * as THREE from 'three'
import type { Dial, Game, View } from '../app/contract.ts'
import type { GameEvent, RunState } from '../core/types.ts'
import type { Place } from '../ui/tip.ts'
import { loadAtlas } from './atlas.ts'
import { Load } from './basket.ts'
import { City } from './city.ts'
import { Fx } from './fx.ts'
import { buildClock } from './clock.ts'
import { buildGround, lampSpots } from './ground.ts'
import { Hand } from './hand.ts'
import { Hands } from './input.ts'
import { angleOf, layoutOf, polar, RAIL } from './layout.ts'
import { createLight } from './light.ts'
import { ghost, Models } from './models.ts'
import { ease, tween } from './motion.ts'
import { Play, type Cast } from './play.ts'
import type { Stage } from './stage.ts'

/** Циферблат с городом. Собирает части по договору: земля, дома, стрелка с корзиной, показ журнала, мышь. */
export async function createDial(stage: Stage, game: Game): Promise<Dial> {
  const models = new Models(), world = new THREE.Group(), fx = new Fx(stage), light = createLight(stage), clock = buildClock()
  await Promise.all([
    models.load(Object.keys(import.meta.glob('/public/models/*.glb', { query: '?url' })).map((p) => p.replace('/public/', './'))),
    loadAtlas(() => fx.redraw()),
  ])
  stage.scene.add(world)
  let cast: Cast | null = null, play: Play | null = null, key = '', phantom: { id: string; node: THREE.Object3D } | null = null

  // ── камера: циферблат стоит в середине, снизу остаётся место подносу ──
  const target = new THREE.Vector3(0, 0, 0.75), tilt = THREE.MathUtils.degToRad(50)
  stage.onResize((w, h) => {
    const byHeight = 23.2, byWidth = (13.2 / ((w / h) * 0.6)) / (2 * Math.tan(THREE.MathUtils.degToRad(stage.camera.fov / 2))), dist = Math.max(byHeight, byWidth)
    stage.camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist).add(target)
    stage.camera.lookAt(target)
    stage.camera.setViewOffset(w, h, 0, h * 0.077, w, h)
    stage.camera.updateMatrixWorld()
    stage.invalidate()
  })

  // ── кадр: идёт, пока что-нибудь движется ──
  let awake = false, time = 0, mood = 0
  light.set(0)
  function frame(dt: number) {
    time += dt
    play!.tick(dt); fx.update(dt)
    let busy = [cast!.city.update(dt, time), cast!.hand.update(dt), cast!.load.update(dt), fx.busy, game.view.playing].some(Boolean)
    mood += ((game.view.playing ? 1 : 0) - mood) * (1 - Math.exp(-dt * 5))
    if (Math.abs(mood - (game.view.playing ? 1 : 0)) < 0.004) mood = game.view.playing ? 1 : 0; else busy = true
    light.set(mood); light.shadows()
    fx.redraw()
    awake = busy
    return busy
  }
  function wake() { if (!awake && cast) { awake = true; stage.animate(frame) } }

  // ── подсветка участков ──
  function highlight(view: View) {
    phantom?.node.removeFromParent()
    if (!cast) return
    const tool = view.tool, { city } = cast
    city.unmark()
    if (!view.playing && tool && tool.type !== 'ring') {
      for (const c of view.allowed) city.mark(c, '#ffcf70', 0.32)
      if (view.hover) city.mark(view.hover, view.preview?.ok ? '#ffe7a8' : '#ff3d63', 0.9)
      if (view.hover && view.preview?.ok && (tool.type === 'build' || tool.type === 'blueprint') && !city.at(view.hover)) {
        if (phantom?.id !== tool.id) phantom = { id: tool.id, node: ghost(models.make(tool.id), '#ffe6a3', 0.7) }
        phantom.node.position.copy(city.point(view.hover))
        phantom.node.scale.setScalar(1.15)
        world.add(phantom.node)
      }
    }
    wake()
  }

  /** Собрать циферблат под башню и стрелку забега. */
  function build(run: RunState) {
    const id = run.setup.tower, l = layoutOf(id), city = new City(l, models), hand = new Hand(l, models, run.setup.hand), name = 'tower-' + id, node = models.make(models.has(name) ? name : 'tower-townhall'), size = l.inner * 0.8
    world.clear()
    node.scale.setScalar(size); node.position.y = 0.06
    cast = { l, city, hand, load: new Load(hand), fx, tower: { node, size, height: new THREE.Box3().setFromObject(node).max.y } }
    play = new Play(cast)
    fx.still.length = 0
    const lamps = lampSpots(l), up = new THREE.Vector3()
    fx.still.push(
      // Свет окон и фонарей на земле: дешёвые круги вместо десятков ламп.
      () => {
        for (const p of lamps) { fx.ring(up.copy(p).multiplyScalar(0.96), 0.52, { color: '#ffb45c', fill: 0.42, band: 0.001, alpha: 0.5 }); fx.icon('glow', up.copy(p).setY(0.56), { size: 64, color: '#ffbe6a', light: 1, alpha: 0.8 }) }
        city.warm(fx)
      },
      () => cast!.load.draw(fx),
    )
    world.add(clock.root, city.root, node, hand.root, hand.beam, buildGround(l, models.shape('lamp')), fx.group)
  }

  const hands = new Hands(stage, game, () => cast?.city ?? null)
  hands.settle = (ring) => { const { city } = cast!, from = city.rings[ring]!.offset; void tween(stage, 0.18, (k) => city.turn(ring, from * (1 - k)), ease.out) }

  game.on((view, change) => {
    if (change === 'hover' || change === 'tool' || change === 'state' || change === 'playing') highlight(view)
    if (view.playing) wake()
  })

  /** Привести всё к состоянию сразу. */
  function sync(view: View) {
    const run = view.run
    world.visible = !!run
    fx.stop()
    if (!run) return
    const want = run.setup.tower + run.setup.hand
    if (want !== key) { key = want; build(run) }
    const { city, hand, load, tower } = cast!
    city.sync(run); city.lamps = 1.5; city.settle()
    hand.rest(); load.set(run.kept); tower.node.scale.setScalar(tower.size)
    highlight(view)
    wake()
  }

  return {
    sync,
    event(e: GameEvent, skipped) { if (cast && !skipped) { play!.event(e); wake() } },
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
}
