// Обучение первого забега и подсказки к новым системам. Тексты лежат в src/content/guide.ts.
import { crankHint, earlyHint, ghostHint, lessons, masterHint, openings, towerHint, towers, wheels } from '../content/index.ts'
import { canBuy } from '../core/profile.ts'
import type { Anchor, LessonDef, RunState, System } from '../core/types.ts'
import { Guide } from '../ui/guide.ts'
import type { Place } from '../ui/tip.ts'
import type { Dial, Ui, UiSound, View } from './contract.ts'
import type { GameHost } from './game.ts'

/** Где стоит подсказка о новой системе. */
const SPOTS: Record<System, Anchor> = { heart: 'heart', silver: 'silver', gears: 'stand', forks: 'doors', signs: 'sign', special: 'road', steps: 'steps' }

/** Рычаг досрочной платы в учебном забеге появляется с этого хода: раньше игроку хватает нового. */
const EARLY = 6

export function createTutorial(host: GameHost, ui: Ui, dial: Dial, sound: (s: UiSound) => void) {
  const { game } = host
  const guide = new Guide([...game.view.profile.hints], (seen) => host.hints(seen))

  function at(name: Anchor): Place | null {
    const { run, playing, allowed } = game.view
    if (name !== 'hand' && name !== 'cell' && name !== 'ring' && name !== 'sign') return ui.anchor(name)
    // Записка о городе ждёт, если город закрыт экраном или показ ещё не дошёл до стройки. Записка о стрелке, наоборот, живёт во время показа.
    if (!run || !ui.anchor('coins') || (name === 'hand' ? !playing : playing || run.phase !== 'build')) return null
    switch (name) {
      case 'hand': return dial.place({ hand: true })
      case 'ring': return dial.place({ ring: 0 })
      case 'sign': { const sector = run.signs.findIndex(Boolean); return sector < 0 ? null : dial.place({ sector }) }
      case 'cell': {
        // Мельница первого хода: участок между полем и рынком. Дальше середина разрешённых мест.
        const cell = run.revolution === 1 ? { ring: 0, sector: 3 } : allowed[Math.floor(allowed.length / 2)]
        return cell ? dial.place({ cell }) : null
      }
    }
  }
  /** На экране только то, о чём уже рассказано. Прибор въезжает, когда до его записки дошла очередь. */
  let veiled = new Set<Anchor>()
  function veil(run: RunState | null = game.view.run) {
    const hidden = new Set<Anchor>()
    if (run?.setup.script && guide.enabled) {
      for (const l of lessons) if (l.arrives && !guide.has(l.id) && (l.turn > turn || guide.waits(l.id))) hidden.add(l.at)
      if (run.revolution < EARLY) hidden.add('early')
    }
    // Прибор въезжает со щелчком шестерни: игрок повернётся к нему раньше, чем прочтёт записку. Кольца стоят на месте, им щёлкать нечем.
    if (run?.setup.script && guide.enabled && [...veiled].some((p) => p !== 'ring' && !hidden.has(p))) sound('gear')
    veiled = hidden
    host.lock(hidden)
    ui.veil(hidden)
  }
  const step = (l: LessonDef) => ({ id: l.id, text: l.text, at: () => at(l.at), until: l.until })

  const turnOf = new Map(lessons.map((l) => [l.id, l.turn]))
  let turn = 0
  function look(view: View) {
    const run = view.run
    if (view.playing) return
    // За столом часовщика и после конца забега рассказы о городе не нужны. Вернётся игрок в забег, вернутся и они.
    if (!run || run.phase === 'won' || run.phase === 'lost') {
      if (!run) turn = 0
      guide.forget()
      if (!run && view.profile.systems.includes('heart')) {
        // Ступени лежат на верстаке: записка дождётся, пока игрок откроет сбор забега.
        if (view.profile.systems.includes('steps')) open('steps')
        const next = wheels.find((w) => w.opens.towers?.length && canBuy(view.profile, w.id) === 'yes'), id = next?.opens.towers![0]
        if (id) guide.add({ id: 'tower-' + id, text: towerHint(towers.find((t) => t.id === id)!.name), at: () => at('heart'), until: 'heart', button: true })
        // Сначала что такое сердце башни, потом что в нём купить: последний рассказ ложится сверху.
        open('heart', 'heart')
      }
      return
    }
    if (run.phase === 'build') {
      if (run.setup.script && run.revolution !== turn) {
        turn = run.revolution
        // Рассказ живёт свой ход и следующий, потом уступает место новым.
        guide.forget((id) => (turnOf.get(id) ?? turn) < turn - 1)
        guide.add(...lessons.filter((l) => l.turn === turn).map(step))
      }
      const systems = run.setup.open.systems
      const fee = view.rules?.masterCost ?? 0
      if (view.canPayEarly && run.revolution >= EARLY) guide.add({ id: 'early', text: earlyHint, at: () => at('early') })
      if (ui.anchor('crank') && !view.forecast?.hidden) guide.add({ id: 'crank', text: crankHint, at: () => at('crank') })
      if (fee && run.coils >= fee) guide.add({ id: 'master', text: masterHint, at: () => at('master') })
      if (run.setup.guilds.includes('ghosts') && run.revolution > 2) guide.add({ id: 'ghosts', text: ghostHint, at: () => at('demolish') })
      if (systems.includes('gears')) open('gears')
      if (run.signs.some(Boolean)) open('signs')
      if (run.offers.some((o) => o && o.sector !== null)) open('silver')
      if (run.road.some((h) => h?.rules.length)) open('special')
    }
    if (view.choice?.type === 'fork') open('forks')
    veil(run)
  }
  /** until: действие, которое закрывает записку вместо кнопки. */
  function open(system: System, until?: string) {
    const o = openings.find((x) => x.system === system)
    if (o) guide.add({ id: 'open-' + system, text: o.hint, at: () => at(SPOTS[system]), until, button: true })
  }

  // Рубины объяснять уже не нужно тому, кто сам открыл сердце башни.
  addEventListener('mood', (e) => { if ((e as CustomEvent<string>).detail === 'heart') guide.did('heart') })
  guide.onChange = () => veil()
  game.on((view, change) => {
    if (change === 'tool' && view.tool?.type === 'build') guide.did('picked')
    if (change === 'playing' && view.playing) guide.did('launched')
    if (change === 'run' || change === 'state' || change === 'playing') look(view)
  })
  return {
    guide, veil,
    /** События журнала закрывают шаги, которые ждут действия. */
    heard(type: string, byPlayer: boolean) {
      if ((type === 'built' || type === 'leveled') && byPlayer) guide.did('placed')
      if (type === 'rotated' && byPlayer) guide.did('rotated')
      if (type === 'noon' || type === 'paid') guide.did(type)
    },
  }
}
