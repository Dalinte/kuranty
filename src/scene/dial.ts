import * as THREE from 'three'
import type { Dial, Game, View } from '../app/contract.ts'
import { onSettings, settings } from '../app/settings.ts'
import { terms } from '../content/words.ts'
import type { GameEvent, RunState } from '../core/types.ts'
import { bonusTip, signTip } from '../ui/info.ts'
import { hideTip, showTip, type Place, type Tip } from '../ui/tip.ts'
import { Arch } from './arch.ts'
import { loadAtlas } from './atlas.ts'
import { Load } from './basket.ts'
import { createCamera } from './camera.ts'
import { City } from './city.ts'
import { buildClock } from './clock.ts'
import { Crowd } from './crowd.ts'
import { Dish } from './dish.ts'
import { Fx } from './fx.ts'
import { bearing, buildGround, lampSpots } from './ground.ts'
import { Hand } from './hand.ts'
import { Mouse } from './input.ts'
import { angleOf, LANE, layoutOf, polar, RAIL, turnSpot } from './layout.ts'
import { createLight } from './light.ts'
import { discard, Models, type Part } from './models.ts'
import { night } from './night.ts'
import { Play, type Cast } from './play.ts'
import { Podium } from './podium.ts'
import { Probe } from './probe.ts'
import { Signs } from './signs.ts'
import type { Stage } from './stage.ts'

/** Циферблат с городом. Собирает части по договору: земля, дома, стрелка с корзиной, показ журнала, мышь. */
export async function createDial(stage: Stage, game: Game): Promise<Dial> {
  const models = new Models(), world = new THREE.Group(), board = new THREE.Group(), fx = new Fx(stage), light = createLight(stage), clock = buildClock(), camera = createCamera(stage), podium = new Podium(), crowd = new Crowd()
  const { table } = clock
  stage.onResize((w, h) => { podium.reseat(); table.fit(w / h) })
  await Promise.all([
    models.load(Object.keys(import.meta.glob('/public/models/*.glb', { query: '?url' })).map((p) => p.replace('/public/', './'))),
    loadAtlas(() => fx.redraw()),
  ])
  // Корпус и бархат одни на всю игру, а board собирается заново под каждую башню.
  world.add(clock.root, board, crowd.mesh, fx.group)
  stage.scene.add(world)
  // Места всех узлов и камера к этому времени уже посчитаны.
  stage.scene.onBeforeRender = (renderer, scene, camera) => { if (cast && world.visible) { clock.backdrop.draw(renderer, scene, camera); crowd.gather(cast.city.houses.values(), cast.tower.node) } }
  // Тень и дома готовы первыми, видеокарта может за них браться.
  crowd.mesh.onAfterRender = () => stage.hasten()
  stage.canvas.addEventListener('webglcontextrestored', () => { clock.backdrop.forget(); stage.invalidate() })
  let cast: Cast | null = null, play: Play | null = null, probe: Probe | null = null, key = '', seed = '', gardens = false, veiled = false

  // ── кадр: идёт, пока что-нибудь движется ──
  let awake = false, time = 0, mood = 0, tick = 0, spun = 0
  /** Дома поменялись без движения: тень надо пересчитать один раз. */
  let moved = true
  /** Сколько секунд ещё нужны все кадры. Потом, пока игрок ничего не делает, хватает каждого второго. */
  let brisk = 0, late = 0, lost = 0, count = 0, shade = 0
  /** Город едет. Когда встанет, таблички выберут места заново. */
  let turning = false
  /** Движется одна тень часовщика: она мягкая и медленная, ей хватает двенадцати кадров в секунду. */
  let lonely = false
  light.set(0)
  function frame(dt: number): boolean | 'still' {
    const { city, hand, load, signs, tower, dish, arch } = cast!, { playing, run, tool, chain } = game.view
    brisk -= dt; late += dt; lost += Math.max(0, stage.lost)
    if (!playing && !tool && !chain && brisk <= 0 && ++count % (lonely ? 5 : 2)) return 'still'
    dt = late; late = 0
    time += dt
    play!.tick(dt); fx.update(dt)
    const rolls = dish.update(dt + lost)
    lost = 0
    if (turning && !rolls) { probe!.sync(game.view, quiet()); podium.reseat() }
    turning = rolls
    // Механизм: на показе идёт ровно, в покое поворачивается тактами.
    tick = Math.max(0, tick - dt * 2.4); city.breath = tick
    const moving = [city.update(dt, time), hand.update(dt)].some(Boolean) || rolls || dish.held || fx.busy || playing
    const turn = playing ? dt * 0.55 : dt * tick * tick * 1.5
    if (turn) { if (!settings.calm) dial.turned?.((spun += turn)); clock.works.turn(turn); city.idle(turn); for (const n of tower.node.children) if (n.userData.part) n.rotation[(n.userData.part as Part).axis] += turn * (n.userData.part as Part).amount }
    // Когда лучшие здания названы, город вокруг них темнеет ещё немного.
    const want = playing ? (podium.shown ? 1.25 : 1) : run?.phase === 'lost' ? 1.3 : probe!.mood
    mood += (want - mood) * (1 - Math.exp(-dt * 6))
    if (Math.abs(mood - want) < 0.004) mood = want
    const own = [moving, load.update(dt), signs.update(dt), arch.update(dt), probe!.update(dt), podium.update(dt), camera.update(dt), tick > 0, mood !== want].some(Boolean), walks = table.update(dt / (stage.speed || 1)), busy = own || walks
    lonely = walks && !own
    light.set(mood, table.dusk)
    // Мягкой тени хватает каждого второго кадра: дома на показе прыгают, а тень под ними размыта.
    if (moving) moved = true
    if (moved && !(moving && ++shade % 2)) { light.shadows(); moved = false }
    fx.redraw()
    // Последний сдвиг тоже должен дойти до тени.
    awake = busy || moved
    return awake
  }
  /** Разбудить кадр. seconds: сколько времени движение должно быть плавным. */
  function wake(seconds = 0.8) { brisk = Math.max(brisk, seconds); if (!awake && cast) { awake = true; late = lost = 0; stage.animate(frame) } }
  // В покое часы тикают раз в три секунды, между тактами кадры не рисуются. Дым идёт редко.
  let beats = 0, medals = 0
  setInterval(() => {
    // Медали прошлого хода сами уступают место числам нового. Пока их закрывает награда, время не идёт.
    medals = podium.shown && !game.view.playing && !game.view.choice && !document.hidden ? medals + 1 : 0
    if (medals > 2) settled()
    if (!cast || document.hidden || !world.visible || game.view.playing || settings.calm) return
    tick = 1
    const homes = [...cast.city.houses.values()], h = homes[Math.floor(Math.random() * homes.length)]
    if (h) cast.city.light(h, 0, 0.35)
    if (beats % 20 === 19) table.pass()
    if (++beats % 4 === 0) { const s = homes.filter((x) => play!.smokes(x)); if (s.length) play!.puff(s[beats % s.length]!) }
    wake(0)
  }, 3000)
  addEventListener('pointermove', (e) => { if (cast && !stage.canvas.hasPointerCapture(e.pointerId)) { camera.follow(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5); wake() } }, { passive: true })

  /** Собрать циферблат под башню и стрелку забега. */
  function build(run: RunState, split: boolean) {
    night.value = split ? 1 : 0
    const id = run.setup.tower, l = layoutOf(id), city = new City(l, models), hand = new Hand(l, models, run.setup.hand), signs = new Signs(l, city), name = 'tower-' + id, node = models.make(models.has(name) ? name : 'tower-townhall'), size = l.inner * 0.8
    cast?.city.clear(); discard(board); board.clear()
    node.scale.setScalar(size); node.position.y = 0.06
    const arch = new Arch(l, (sector) => !!signs.at(sector))
    arch.veil(veiled)
    const dish = new Dish(l, () => { bearing.value.set(Math.cos(l.spin), Math.sin(l.spin)); city.spun() })
    bearing.value.set(1, 0)
    cast = { l, dish, arch, city, hand, load: new Load(hand), fx, signs, tower: { node, size, height: new THREE.Box3().setFromObject(node).max.y } }
    probe = new Probe(l, city, fx, models)
    // Медальон арки важнее таблички дома: его место стоит вдвое дороже.
    probe.labels.taken = () => { const all = arch.boxes(fx); return [...all, ...all] }
    probe.labels.medal = (uid) => podium.holds(uid)
    play = new Play(cast, probe.labels, camera.kick)
    fx.still.length = 0
    const lamps = lampSpots(l), up = new THREE.Vector3(), axis = new THREE.Vector3(0, 1, 0)
    fx.still.push(
      // Свет окон и фонарей на земле: дешёвые круги вместо десятков ламп.
      () => {
        for (const p of lamps) {
          // Днём фонари погашены. Фонарь едет вместе с городом и на ночной половине загорается.
          const x = up.copy(p).applyAxisAngle(axis, -l.spin).x, on = night.value ? (x < 0.01 ? 1.25 : 0) : 1
          // Выше приподнятого кольца, иначе под мышью свет гас бы.
          if (on) { fx.ring(up.copy(p).applyAxisAngle(axis, -l.spin).multiplyScalar(0.96), 0.52, { color: '#ffb45c', fill: 0.42, band: 0, alpha: 0.5 * on, y: 0.18 }); fx.icon('glow', up.copy(p).applyAxisAngle(axis, -l.spin).setY(0.56), { size: 64 * on, color: '#ffbe6a', light: 1, alpha: 0.8 }) }
        }
        city.warm(fx)
        cast!.signs.draw(fx, mood)
        table.draw(fx)
      },
      // Пока о росте не рассказано, число на поле было бы загадкой.
      () => { if (!probe!.dim && game.view.run?.setup.open.systems.includes('growth')) city.growths(fx, gardens) },
      () => arch.draw(fx),
      () => probe!.draw(),
      () => { hand.draw(fx); cast!.load.draw(fx) },
      // Под цепочкой и пока награда ищет своё место, таблички не мешают целиться. Потом они вернутся.
      () => { const { tool, choice } = game.view; if (!probe!.dim && !(tool && choice)) podium.draw(fx, city) },
    )
    const { town, rim } = buildGround(l, split, models.shape('lamp'))
    dish.root.add(city.root, town, arch.floor)
    board.add(dish.root, rim, node, hand.root, hand.beam, probe.root, arch.root)
  }

  /** Пиксели макета в пиксели окна. */
  const px = () => stage.canvas.clientHeight / 1080
  /** О чём сейчас рассказывает подсказка: бонус арки, корзина или знак сектора. */
  let told: string | null = null
  new Mouse(stage, game, () => cast, {
    wake,
    // Эти предметы рассказывают о себе сами: под ними нет участка.
    tell(at, sector) {
      let now: string | null = null, tip: (() => Tip) | null = null, q: Place | null = null, half = 24
      const k = px(), boon = at && cast?.arch.under(fx, at.x / k, -at.y / k), p = at && cast && stage.project(cast.hand.basket(new THREE.Vector3(), 0.3))
      if (boon) { now = boon.key; tip = () => bonusTip(boon.id, boon.key.startsWith('gate')); q = { x: boon.x * k, y: -boon.y * k }; half = 37 * k }
      else if (p && Math.hypot(p.x - at.x, p.y - at.y) < stage.canvas.clientHeight * 0.03) { now = 'basket'; tip = () => terms['корзина']!; q = p }
      else { const id = sector === null ? null : cast?.signs.at(sector); if (id) { now = 'sign' + sector; tip = () => signTip(id); q = dial.place({ sector: sector! }) } }
      if (!now) hideTip(world)
      else if (now !== told && q) showTip(tip!(), { x: q.x - half, y: q.y - half, w: half * 2, h: half * 2 }, world)
      told = now
      return now !== null
    },
  })

  /** Игрок взялся за следующий ход: итог прошлого оборота уходит. */
  /** Над домами стоят итоги прошлого хода. Подарок в руке: место ему выбирают по числам, поэтому итоги уступают прогнозу. */
  const quiet = () => podium.shown && !(game.view.tool && game.view.choice)
  const settled = () => { if (podium.shown) { podium.drop(); probe?.sync(game.view); wake() } }
  // Экран, который открыл сам игрок. Награда и развилка открываются без него, итог дождётся их под ними.
  document.addEventListener('focusin', (e) => { if (!game.view.choice && (e.target as Element).closest('[role=dialog]')) settled() })

  /** Суммы хода игрок уже видел на показе. Медали стоят недолго: под ними числа арки, а они нужны для следующего хода. */
  let leaving = 0
  game.on((view, change) => {
    if (change === 'playing') { clearTimeout(leaving); if (!view.playing) leaving = window.setTimeout(() => { if (!game.view.playing && !game.view.choice) settled() }, 1800) }
    // Чертёж, знак и мастер при выборе это ещё награда за прошлый оборот.
    if ((change === 'tool' && view.tool && !view.choice) || view.eyed) settled()
    if (cast && change === 'run' && view.run) { play!.open(); probe!.labels.hold(1); wake() }
    if (cast && (change === 'hover' || change === 'tool' || change === 'state' || change === 'playing' || change === 'chain')) {
      cast.arch.sync(view); probe!.sync(view, quiet())
      if (view.chain) { hideTip(world); told = null }
      wake()
    }
  })

  // Числа над домами включают и выключают в настройках, поверх открытого города.
  onSettings(() => { if (cast && game.view.run) { probe!.sync(game.view, quiet()); wake() } })

  /** Привести всё к состоянию сразу. */
  function sync(view: View) {
    const run = view.run
    world.visible = !!run
    fx.stop()
    if (!run) return
    // Лунатики и лунная стрелка живут временем суток: циферблат делится на день и ночь.
    const { tower: name, hand: arrow, guilds } = run.setup, split = arrow === 'moon' || guilds.includes('lunatics'), want = [name, arrow, split].join()
    const fresh = want !== key
    if (fresh) { key = want; build(run, split) }
    const { city, hand, load, tower, signs, dish, arch } = cast!, other = seed !== run.setup.seed
    if (other) { seed = run.setup.seed; city.clear(); podium.clear() }
    // Отмена поворота: город едет обратно, а не прыгает.
    dish.seat(run.turned ?? 0, fresh || other)
    city.sync(run); city.lamps = run.phase === 'lost' ? 0.12 : run.phase === 'won' ? 3.6 : 2; city.settle()
    hand.rest(); load.set(run.kept); load.open = false; tower.node.scale.setScalar(tower.size)
    signs.set(run.signs); arch.set(run); arch.sync(view); gardens = run.setup.guilds.includes('gardeners')
    probe!.sync(view, quiet()); podium.reseat()
    moved = true
    wake()
  }

  const dial: Dial = {
    sync,
    event(e: GameEvent, skipped) {
      if (!cast) return
      podium.hear(e)
      if (!skipped) probe!.labels.hear(e)
      if (e.type === 'spun') { settled(); cast.dish.seat(e.to); probe!.spun() }
      if (e.type === 'gates') cast.arch.raise(e.gates)
      if (e.type === 'paid') cast.arch.dim()
      if (!skipped) { play!.event(e); moved = true; wake() }
      if (e.type === 'rotated' || e.type === 'spun') podium.reseat()
    },
    shows: (uid) => !!probe?.labels.shows(uid),
    place(what): Place | null {
      if (!cast) return null
      const p = new THREE.Vector3(), { city, l, hand, tower, arch } = cast
      let lift = 0
      if ('gate' in what) { const g = game.view.run?.arch?.gates[what.gate], k = px(); if (!g) return null; const q = arch.spot(fx, g.place); return { x: q.x * k, y: -q.y * k } }
      if ('cell' in what) {
        // С постройкой в руке метка указывает в стену, а не в крышу: крыша накрывает участок позади.
        const h = city.at(what.cell), type = game.view.tool?.type
        if (h) city.over(h, type === 'build' || type === 'blueprint' ? 0.5 : 0.9, p); else city.point(what.cell, 0.3, p)
      }
      else if ('building' in what) { const h = city.houses.get(what.building); if (h) city.over(h, 0.95, p); else if (!probe!.roof(what.building, p)) return null; if (what.number) lift = play!.lift(what.building) }
      else if ('sector' in what) { const q = polar(RAIL, angleOf(l, what.sector)); p.set(q.x, 0.1, q.z) }
      else if ('hand' in what) hand.basket(p)
      else if ('side' in what) p.copy(turnSpot(what.side))
      else p.set(0, tower.height, 0)
      const s = stage.project(p)
      if (!s.visible) return null
      // Под полосой раундов этажей нет: там следующее число встаёт сбоку.
      const k = stage.canvas.clientHeight / 1080, x = s.x - stage.canvas.clientWidth / 2, roofed = lift > 0 && Math.abs(x) < LANE.half * k && s.y - (lift + 50) * k < LANE.low * k
      return roofed ? { x: s.x + (x < 0 ? -2 : 2) * lift * k, y: s.y } : { x: s.x, y: s.y - lift * k }
    },
    pull(turn) {
      if (!cast) return
      if (turn === null) { game.releaseCity(); cast.dish.held = false } else game.dragCity(cast.dish.drag(turn), true)
      wake()
    },
    visible(on) { world.visible = on && !!game.view.run; stage.invalidate() },
    veil(parts) {
      if (veiled === parts.has('arch')) return
      veiled = !veiled
      // Арка выросла: таблички домов уступают место её медальонам.
      if (cast && game.view.run) { cast.arch.veil(veiled); cast.arch.sync(game.view); probe!.sync(game.view, quiet()); wake() }
    },
  }
  return dial
}
