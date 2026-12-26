// Обучение первого забега и подсказки к новым системам. Тексты лежат в src/content/guide.ts.
import { lessons, openings } from '../content/guide.ts'
import type { Anchor, LessonDef, System } from '../core/types.ts'
import { Guide } from '../ui/guide.ts'
import type { Place } from '../ui/tip.ts'
import type { Dial, Ui, View } from './contract.ts'
import type { GameHost } from './game.ts'

/** Где стоит подсказка о новой системе. */
const SPOTS: Record<System, Anchor> = { heart: 'heart', silver: 'silver', gears: 'stand', forks: 'doors', signs: 'sign', special: 'road', steps: 'steps' }

export function createTutorial(host: GameHost, ui: Ui, dial: Dial) {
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
  const step = (l: LessonDef) => ({ id: l.id, text: l.text, at: () => at(l.at), until: l.until })

  let turn = 0
  function look(view: View) {
    const run = view.run
    if (!run) { turn = 0; if (view.profile.systems.includes('heart')) open('heart'); return }
    if (view.playing) return
    if (run.setup.script && run.revolution !== turn && run.phase === 'build') {
      turn = run.revolution
      guide.add(...lessons.filter((l) => l.turn === turn).map(step))
    }
    const systems = run.setup.open.systems
    if (run.phase === 'build') {
      if (systems.includes('gears')) open('gears')
      if (run.signs.some(Boolean)) open('signs')
      if (run.offers.some((o) => o && o.sector !== null)) open('silver')
      if (run.road.some((h) => h?.rules.length)) open('special')
    }
    if (view.choice?.type === 'fork') open('forks')
  }
  function open(system: System) {
    const o = openings.find((x) => x.system === system)
    if (o) guide.add({ id: 'open-' + system, text: o.hint, at: () => at(SPOTS[system]) })
  }

  game.on((view, change) => {
    if (change === 'tool' && view.tool?.type === 'build') guide.did('picked')
    if (change === 'playing' && view.playing) guide.did('launched')
    if (change === 'run' || change === 'state' || change === 'playing') look(view)
  })
  return {
    guide,
    /** События журнала закрывают шаги, которые ждут действия. */
    heard(type: string, byPlayer: boolean) {
      if ((type === 'built' || type === 'leveled') && byPlayer) guide.did('placed')
      if (type === 'rotated' && byPlayer) guide.did('rotated')
      if (type === 'noon' || type === 'paid') guide.did(type)
    },
  }
}
