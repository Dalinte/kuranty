import * as THREE from 'three'
import type { Dial, Game, View } from '../app/contract.ts'
import type { Cell, GameEvent, RunState } from '../core/types.ts'
import type { Place } from '../ui/tip.ts'
import { loadAtlas } from './atlas.ts'
import { Load } from './basket.ts'
import { City } from './city.ts'
import { Fx } from './fx.ts'
import { buildGround, plotGeometry } from './ground.ts'
import { Hand } from './hand.ts'
import { Hands } from './input.ts'
import { angleOf, layoutOf, polar, RAIL } from './layout.ts'
import { ghost, Models } from './models.ts'
import { ease, tween } from './motion.ts'
import { Play, type Cast } from './play.ts'
import type { Stage } from './stage.ts'

/** Циферблат с городом. Собирает части по договору: земля, дома, стрелка с корзиной, показ журнала, мышь. */
export async function createDial(stage: Stage, game: Game): Promise<Dial> {
  const models = new Models(), world = new THREE.Group(), marks = new THREE.Group(), fx = new Fx(stage)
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
    stage.camera.setViewOffset(w, h, 0, h * 0.045, w, h)
    stage.camera.updateMatrixWorld()
    stage.invalidate()
  })

  // ── кадр: идёт, пока что-нибудь движется ──
  let awake = false, time = 0
  function frame(dt: number) {
    time += dt
    play!.tick(dt); fx.update(dt)
    const busy = [cast!.city.update(dt, time), cast!.hand.update(dt), cast!.load.update(dt), fx.busy, game.view.playing].some(Boolean)
    fx.redraw()
    awake = busy
    return busy
  }
  function wake() { if (!awake && cast) { awake = true; stage.animate(frame) } }

  // ── подсветка участков ──
  const glow = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })
  const allowed = glow('#ffd873', 0.28), over = glow('#fff1b8', 0.55), wrong = glow('#c21f4b', 0.45)
  let shapes: THREE.BufferGeometry[] = []
  function mark(c: Cell, material: THREE.Material) {
    const m = new THREE.Mesh(shapes[c.ring]!, material)
    m.position.y = 0.075; m.rotation.y = -(angleOf(cast!.l, c.sector) + (cast!.city.rings[c.ring]!.offset))
    marks.add(m)
  }
  function highlight(view: View) {
    marks.clear()
    phantom?.node.removeFromParent()
    if (!cast || view.playing) { stage.invalidate(); return }
    const tool = view.tool, { city } = cast
    if (tool && tool.type !== 'ring') for (const c of view.allowed) mark(c, allowed)
    if (view.hover && tool && tool.type !== 'ring') mark(view.hover, view.preview?.ok ? over : wrong)
    if (view.hover && view.preview?.ok && (tool?.type === 'build' || tool?.type === 'blueprint') && !city.at(view.hover)) {
      if (phantom?.id !== tool.id) phantom = { id: tool.id, node: ghost(models.make(tool.id), '#ffe6a3', 0.7) }
      phantom.node.position.copy(city.point(view.hover))
      phantom.node.scale.setScalar(1.15)
      world.add(phantom.node)
    }
    stage.invalidate()
  }

  /** Собрать циферблат под башню и стрелку забега. */
  function build(run: RunState) {
    const id = run.setup.tower, l = layoutOf(id), city = new City(l, models), hand = new Hand(l, models, run.setup.hand), node = models.make('tower-' + id), size = l.inner * 0.8
    world.clear()
    shapes = Array.from({ length: l.rings }, (_, r) => plotGeometry(l, r))
    node.scale.setScalar(size); node.position.y = 0.06
    cast = { l, city, hand, load: new Load(hand), fx, tower: { node, size, height: new THREE.Box3().setFromObject(node).max.y } }
    play = new Play(cast)
    fx.still.length = 0
    fx.still.push(() => cast!.load.draw(fx))
    world.add(city.root, node, marks, hand.root, hand.beam, buildGround(l), fx.group)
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
    city.sync(run); city.lamps = 1; city.settle()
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
