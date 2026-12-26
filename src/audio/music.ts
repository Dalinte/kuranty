// Звук игры по договору src/app/contract.ts: мелодия оборота, звуки рук и тихий фон.
import type { Game, Music } from '../app/contract.ts'
import { onSettings, settings } from '../app/settings.ts'
import type { GameEvent } from '../core/types.ts'
import { createAir } from './air.ts'
import { Sound } from './engine.ts'
import { createHands } from './hands.ts'
import { playNote, playTap } from './play.ts'
import { compose, ownStep, parts, type ScoreNote, type ScoreTap } from './score.ts'

/** Кадр опаздывает до 17 мс, поэтому всё играет чуть позже события: так каждая нота успевает лечь точно на сетку. */
const LATE = 0.035

export function createMusic(game: Game): Music {
  const sound = new Sound(), hand = createHands(sound)
  onSettings((s) => { sound.volume('music', s.music); sound.volume('sfx', s.sfx) })

  const air = createAir(sound, () => {
    const { run, forecast } = game.view, town = new Map(run?.rings.flat().map((b) => [b?.uid, b?.id]))
    return forecast?.steps.filter((s) => s.by === 'hand').map((s) => ownStep(town.get(s.uid) ?? '').step) ?? []
  })
  setInterval(() => { if (!document.hidden) air.plan(sound.now + 1.5) }, 500)

  /** Что играть на каждое событие показа. Событий стройки здесь нет. */
  let cues = new Map<GameEvent, { notes: ScoreNote[]; taps: ScoreTap[] }>()
  /** Время начала журнала по часам звука. */
  let zero = 0, speed = 0, struck = false

  /** Момент события по часам звука. Кадры приходят неровно, поэтому считаем от начала журнала, а не от кадра. */
  function moment(t: number): number {
    const now = sound.now, want = zero + t / speed
    if (speed === settings.speed && want >= now && want < now + LATE * 2) return want
    speed = settings.speed
    zero = now + LATE - t / speed
    return now + LATE
  }

  /** События вне показа: дом поёт свою ноту, когда встаёт на место. Щелчки и стук уже сыграл ui(). */
  function outside(e: GameEvent) {
    const at = sound.now + 0.06
    if (e.type === 'built' || e.type === 'leveled') {
      const id = e.type === 'built' ? e.building.id : game.view.run?.rings[e.at.ring]?.[e.at.sector]?.id
      if (!id) return
      const { step, kind } = ownStep(id), { voice } = parts[kind]
      sound.tone({ voice, step, at, gain: 0.34, length: 1.4, bus: 'sfx' })
      if (e.type === 'leveled') sound.tone({ voice, step: step + 5, at: at + 0.09, gain: 0.26, length: 1.4, bus: 'sfx' })
    }
    if (e.type === 'rotated' && !('player' in e.source)) hand('ringClick')
  }

  return {
    sync() {},
    prepare(log, view) {
      cues = new Map(log.events.map((e) => [e, { notes: [], taps: [] }]))
      speed = 0
      struck = false
      sound.hush()
      if (!view.run || !log.beat) return
      const { notes, taps } = compose(log, view.run)
      for (const n of notes) cues.get(n.cue)!.notes.push(n)
      for (const p of taps) cues.get(p.cue)!.taps.push(p)
      sound.warm(notes)
    },
    event(e, skipped) {
      const cue = cues.get(e)
      if (!cue) { outside(e); return }
      if (skipped) {
        if (struck) return
        struck = true
        sound.hush()
        for (const [noon, { notes }] of cues) if (noon.type === 'noon') for (const n of notes) if (n.t === noon.t) playNote(sound, n, sound.now + 0.02, 1)
        return
      }
      if (e.type === 'noon') struck = true
      const at = cue.notes.length || cue.taps.length ? moment(e.t) : 0
      for (const n of cue.notes) playNote(sound, n, at + (n.t - e.t) / speed, speed)
      for (const p of cue.taps) playTap(sound, p, at + (p.t - e.t) / speed, speed)
      if (e.type === 'paid' && !e.early) hand('paid')
      if (e.type === 'coils' && e.amount > 0) hand('coils')
      if (e.type === 'short') sound.tone({ voice: 'tower', step: -6, gain: 0.4 })
    },
    ui: (what) => hand(what),
    mood: air.mood,
  }
}
