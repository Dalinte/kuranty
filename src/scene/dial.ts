import * as THREE from 'three'
import type { Dial, Game, View } from '../app/contract.ts'
import { settings } from '../app/settings.ts'
import type { Cell, GameEvent, TowerId } from '../core/types.ts'
import type { Place } from '../ui/tip.ts'
import { City } from './city.ts'
import { brass, buildGround, plotGeometry } from './ground.ts'
import { Hands } from './input.ts'
import { angleOf, layoutOf, polar, type Layout } from './layout.ts'
import { ghost, Models } from './models.ts'
import { ease, tween } from './motion.ts'
import type { Stage } from './stage.ts'

/** Циферблат с городом. Основание: земля, дома, мышь, поворот кольца, стрелка. Показ оборота дополняет исполнитель сцены. */
export async function createDial(stage: Stage, game: Game): Promise<Dial> {
  const models = new Models()
  await models.load(Object.keys(import.meta.glob('/public/models/*.glb', { query: '?url' })).map((p) => p.replace('/public/', './')))
  const world = new THREE.Group(), hand = new THREE.Group(), marks = new THREE.Group()
  stage.scene.add(world)
  let l: Layout | null = null, city: City | null = null, tower: TowerId | null = null, phantom: { id: string; node: THREE.Object3D } | null = null

  // ── камера: циферблат стоит в середине, снизу остаётся место подносу ──
  const target = new THREE.Vector3(0, 0, 0.75), tilt = THREE.MathUtils.degToRad(50)
  stage.onResize((w, h) => {
    const byHeight = 23.2, byWidth = (13.2 / ((w / h) * 0.6)) / (2 * Math.tan(THREE.MathUtils.degToRad(stage.camera.fov / 2))), dist = Math.max(byHeight, byWidth)
    stage.camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist).add(target)
    stage.camera.lookAt(target)
    stage.camera.setViewOffset(w, h, 0, h * 0.045, w, h)
    stage.invalidate()
  })

  // ── подсветка участков ──
  const glow = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })
  const allowed = glow('#ffd873', 0.28), over = glow('#fff1b8', 0.55), wrong = glow('#c21f4b', 0.45)
  let shapes: THREE.BufferGeometry[] = []
  function mark(c: Cell, material: THREE.Material) {
    const m = new THREE.Mesh(shapes[c.ring]!, material)
    m.position.y = 0.075; m.rotation.y = -(angleOf(l!, c.sector) + (city!.rings[c.ring]!.offset))
    marks.add(m)
  }
  function highlight(view: View) {
    marks.clear()
    phantom?.node.removeFromParent()
    if (!l || !city || view.playing) { stage.invalidate(); return }
    const tool = view.tool
    if (tool && tool.type !== 'ring') for (const c of view.allowed) mark(c, allowed)
    if (view.hover && tool && tool.type !== 'ring') mark(view.hover, view.preview?.ok ? over : wrong)
    if (view.hover && view.preview?.ok && (tool?.type === 'build' || tool?.type === 'blueprint') && !city.at(view.hover)) {
      if (phantom?.id !== tool.id) phantom = { id: tool.id, node: ghost(models.make(tool.id), '#ffe6a3', 0.7) }
      const probe = city.point(view.hover)
      phantom.node.position.copy(probe)
      phantom.node.scale.setScalar(1.15)
      world.add(phantom.node)
    }
    stage.invalidate()
  }

  async function build(id: TowerId) {
    tower = id
    l = layoutOf(id)
    world.clear()
    city = new City(l, models)
    shapes = Array.from({ length: l.rings }, (_, r) => plotGeometry(l!, r))
    hand.clear()
    if (models.has('hand-hour')) { const h = models.make('hand-' + (game.view.run?.setup.hand ?? 'hour')); h.scale.setScalar(l.outer * 0.97); hand.add(h) }
    else { const h = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, l.outer * 0.97).translate(0, 0, l.outer * 0.48), brass); h.castShadow = true; hand.add(h) }
    hand.position.y = 1.35
    aim(0)
    if (models.has('tower-' + id)) { const t = models.make('tower-' + id); t.scale.setScalar(l.inner * 0.95); world.add(t) }
    const now = city, ground = buildGround(l)
    world.add(now.root, marks, hand)
    world.add(await ground)
    stage.invalidate()
  }
  /** Стрелка смотрит вдоль +Z, а двенадцать лежит на -Z. */
  let handAngle = 0
  function aim(a: number) { handAngle = a; hand.rotation.y = Math.PI - a }

  const hands = new Hands(stage, game, () => city)
  hands.settle = (ring) => { const from = city!.rings[ring]!.offset; void tween(stage, 0.18, (k) => city!.turn(ring, from * (1 - k)), ease.out) }

  game.on((view, change) => {
    if (change === 'hover' || change === 'tool' || change === 'state' || change === 'playing') highlight(view)
  })

  const dial: Dial = {
    sync(view) {
      const run = view.run
      world.visible = !!run
      if (!run) return
      if (run.setup.tower !== tower) void build(run.setup.tower).then(() => { city!.sync(game.view.run!); highlight(game.view) })
      city!.sync(run)
      aim(0)
      highlight(view)
    },
    event(e: GameEvent, skipped) {
      if (!city || skipped) return
      const quick = settings.calm ? 0.01 : 1
      switch (e.type) {
        case 'built': { const h = city.put(e.building, e.at); void tween(stage, 0.34 * quick, (k) => { h.body.scale.setScalar(k) }, ease.back); break }
        case 'leveled': { const h = city.houses.get(e.uid); if (h) { h.level = e.level; city.place(h, e.at); void tween(stage, 0.3 * quick, (k) => h.body.scale.setScalar(0.7 + 0.3 * k), ease.back) } break }
        case 'demolished': city.remove(e.uid); break
        case 'rotated': { city.shift(e.ring, e.by); const from = city.rings[e.ring]!.offset, ring = e.ring, c = city; void tween(stage, 0.22 * quick, (k) => c.turn(ring, from * (1 - k)), ease.out); break }
        case 'hand': {
          const from = handAngle, to = angleOf(l!, e.to) + (e.how === 'rim' || e.how === 'over' ? Math.PI * 2 * Math.floor(from / (Math.PI * 2)) : 0)
          void tween(stage, Math.max(0.01, e.duration), (k) => aim(from + (to - from) * k), ease.inOut)
          break
        }
        case 'activate': { const h = city.houses.get(e.uid); if (h) void tween(stage, 0.3 * quick, (k) => { const j = Math.sin(k * Math.PI); h.body.position.y = j * (e.by === 'hand' ? 0.32 : 0.2); h.body.scale.set(1 - j * 0.08, 1 + j * 0.14, 1 - j * 0.08) }, ease.linear); break }
        case 'noon': aim(0); break
      }
    },
    place(what): Place | null {
      if (!city || !l) return null
      const p = new THREE.Vector3()
      if ('cell' in what) city.point(what.cell, (city.at(what.cell)?.height ?? 0.3) * 0.8, p)
      else if ('building' in what) { const h = city.houses.get(what.building); if (!h) return null; city.point(h, h.height * h.root.scale.x * 0.9, p) }
      else if ('sector' in what) { const q = polar(5.35, angleOf(l, what.sector)); p.set(q.x, 0.1, q.z) }
      else if ('ring' in what) { const q = polar(l.inner + (what.ring + 0.5) * l.depth, Math.PI * 0.75); p.set(q.x, 0.1, q.z) }
      else if ('hand' in what) { const q = polar(l.outer * 0.9, handAngle); p.set(q.x, 1.5, q.z) }
      else p.set(0, 2, 0)
      const s = stage.project(p)
      return s.visible ? { x: s.x, y: s.y } : null
    },
    visible(on) { world.visible = on && !!game.view.run; stage.invalidate() },
  }
  return dial
}
