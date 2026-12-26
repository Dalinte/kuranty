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

  /** Собственная нота здания: её слышно, когда часы берут в руку и когда дом встаёт на место. */
  function sing(id: string, gain: number, late: number, up = 0) {
    const { step, kind } = ownStep(id)
    sound.tone({ voice: parts[kind].voice, step: step + up, at: sound.now + late, gain, length: 1.4, bus: 'sfx' })
  }
  let held = ''
  game.on(({ tool }) => {
    const id = tool && 'id' in tool && tool.type !== 'sign' ? tool.id : ''
    if (id && id !== held) sing(id, 0.13, 0.07)
    held = id
  })

  /** События, которые звучат одинаково на показе и в стройке. Щелчки самого игрока уже сыграл ui(). */
  function aside(e: GameEvent, at: number) {
    switch (e.type) {
      case 'coils': if (e.amount > 0) hand('coils', at); break
      case 'offers': if (!e.refreshed) hand('offers', at + 0.12); break
      case 'rotated': if (!('player' in e.source)) hand('ringClick', at); break
      case 'hidden': if (e.hidden) hand('cuckoo', at); break
      case 'paid': if (!e.early) hand('paid', at); break
      case 'short': sound.tone({ voice: 'tower', step: -6, at, gain: 0.4 }); break
    }
  }
  /** Стройка: дом встал на камень или получил уровень. */
  function outside(e: GameEvent) {
    if (e.type === 'built') sing(e.building.id, 0.34, 0.06)
    if (e.type === 'leveled') {
      const id = game.view.run?.rings[e.at.ring]?.[e.at.sector]?.id
      if (id) { sing(id, 0.32, 0.06); sing(id, 0.24, 0.15, 5) }
    }
    aside(e, sound.now + 0.02)
  }

  return {
    sync() {},
    prepare(log, view) {
      cues = new Map(log.events.map((e) => [e, { notes: [], taps: [] }]))
      speed = 0
      struck = false
      sound.hush()
      if (!view.run || !log.beat) return
      const { notes, taps } = compose(log, view.run, view.rules?.runsMax)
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
      const at = moment(e.t)
      for (const n of cue.notes) playNote(sound, n, at + (n.t - e.t) / speed, speed)
      for (const p of cue.taps) playTap(sound, p, at + (p.t - e.t) / speed, speed)
      aside(e, at)
    },
    ui: (what) => hand(what),
    mood: air.mood,
  }
}
