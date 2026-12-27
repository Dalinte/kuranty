// Звук игры по договору src/app/contract.ts: мелодия оборота, звуки рук и тихий фон.
import type { Game, Music } from '../app/contract.ts'
import { onSettings, tempo } from '../app/settings.ts'
import type { GameEvent } from '../core/types.ts'
import { createAir } from './air.ts'
import { Sound } from './engine.ts'
import { createHands } from './hands.ts'
import { playNote, playTap } from './play.ts'
import { compose, ownStep, parts, type Score, type ScoreNote, type ScoreTap } from './score.ts'
import type { VoiceId } from './voices.ts'

/** Ноты назначаются хотя бы на столько секунд вперёд: долгий кадр сцены не рвёт ритм. */
const AHEAD = 0.08
/** Часы звука идут сами. Разошлись с картинкой больше чем на SLACK секунд: подтягиваются, меняя темп на полтора процента, этого не слышно. */
const SLACK = 0.04, PULL = 0.015
/** Октавы, в которых живёт каждый голос. */
const RANGE: Partial<Record<VoiceId, number[]>> = { harp: [0, 5, 10], wood: [0, 5, 10], celesta: [5, 10], box: [5, 10, 15], bell: [0, 5, 10], reed: [-5, 0, 5], bass: [-10, -5], tower: [-5] }

export function createMusic(game: Game): Music {
  const sound = new Sound(), hand = createHands(sound)
  onSettings((s) => { sound.volume('music', s.music); sound.volume('sfx', s.sfx) })

  const nameOf = (uid: number) => game.view.run?.rings.flat().find((b) => b?.uid === uid)?.id ?? ''
  const air = createAir(sound, () => game.view.forecast?.steps.filter((s) => s.by === 'hand').map((s) => ownStep(nameOf(s.uid)).step) ?? [])
  // Голоса считаем понемногу, пока игрок строит первый город: показ начнётся без заминки.
  const stock = Object.entries(RANGE).flatMap(([voice, steps]) => steps.map((step) => ({ voice: voice as VoiceId, step })))
  setInterval(() => {
    if (document.hidden || !sound.ctx) return
    air.plan(sound.now + 1.5)
    sound.warm(stock.splice(0, 2))
  }, 500)

  // ── показ ──
  let shown = new Set<GameEvent>(), moments: number[] = [], score: Score | null = null, queue: (ScoreNote | ScoreTap)[] = []
  /** Начало журнала по часам звука и скорость, на которой оно посчитано. */
  let zero = 0, speed = 0, last = 0, struck = false

  const clock = (t: number) => zero + t / speed
  function follow(t: number) {
    const late = sound.now - t / tempo() - zero
    if (speed !== tempo() || Math.abs(late) > 0.25) {
      // Начало, новая скорость или возврат с паузы: часы ставятся заново.
      speed = tempo()
      zero += late + 0.04
    } else if (Math.abs(late) > SLACK) zero += Math.sign(late) * ((t - last) / speed) * PULL
    last = t
  }
  function send(n: ScoreNote | ScoreTap) {
    if ('voice' in n) playNote(sound, n, clock(n.t), speed)
    else playTap(sound, n, clock(n.t), speed)
  }

  // ── стройка ──
  /** Собственная нота здания: её слышно, когда часы берут в руку и когда дом встаёт на место. */
  function sing(id: string, gain: number, late: number, up = 0) {
    const { step, kind } = ownStep(id)
    sound.tone({ voice: parts[kind].voice, step: step + up, at: sound.now + late, gain, length: 1.4, bus: 'sfx' })
  }
  let held = '', best = 0
  game.on(({ tool, run, playing }) => {
    const id = tool && 'id' in tool && tool.type !== 'sign' ? tool.id : ''
    if (id && id !== held) sing(id, 0.13, 0.07)
    held = id
    // На показе состояние уже новое, поэтому прошлый рекорд запоминаем заранее.
    if (!playing) best = run?.stats.bestRevolution ?? 0
  })
  /** Щелчки и стук самого игрока уже сыграл ui(). */
  function outside(e: GameEvent) {
    if (e.type === 'built') sing(e.building.id, 0.34, 0.06)
    if (e.type === 'leveled') { sing(nameOf(e.uid), 0.32, 0.06); sing(nameOf(e.uid), 0.24, 0.15, 5) }
    aside(e, sound.now + 0.02)
  }
  /** Что звучит одинаково на показе и в стройке. */
  function aside(e: GameEvent, at: number) {
    switch (e.type) {
      case 'coils': if (e.amount > 0) hand('coils', at); break
      case 'offers': if (!e.refreshed) hand('offers', at + 0.12); break
      case 'rotated': if (!('player' in e.source)) hand('ringClick', at); break
      // Бонус звенит, когда долетел до сектора или повис на арке.
      case 'spun': hand('bonus', at + 0.5 / tempo()); break
      case 'bonuses': hand('bonus', at + 0.3); break
      case 'hidden': if (e.hidden) hand('cuckoo', at); break
      case 'paid': if (!e.early) hand('paid', at); break
      case 'short': sound.tone({ voice: 'tower', step: -6, at, gain: 0.4 }); break
    }
  }

  return {
    sync() {},
    prepare(log, view) {
      sound.hush()
      shown = new Set(log.events)
      moments = [...new Set(log.events.map((e) => e.t))]
      score = view.run && log.beat ? compose(log, view.run, view.rules?.runsMax, best) : null
      queue = score ? [...score.notes, ...score.taps].sort((a, b) => a.t - b.t) : []
      speed = 0
      struck = false
      if (score) sound.warm(score.notes)
    },
    event(e, skipped) {
      if (!shown.has(e)) { outside(e); return }
      if (skipped) {
        // Показ пропускают: всё начатое гаснет, звучит один аккорд полудня.
        if (!struck && score) { struck = true; sound.hush(); for (const n of score.notes) if (n.t === score.noon) playNote(sound, n, sound.now + 0.02, 1) }
        queue = []
        return
      }
      if (e.type === 'noon') struck = true
      follow(e.t)
      const until = Math.max(moments.find((t) => t > e.t + 1e-6) ?? Infinity, e.t + AHEAD * speed)
      while (queue[0] && queue[0].t <= until + 1e-6) send(queue.shift()!)
      aside(e, clock(e.t))
    },
    ui: (what) => hand(what),
    mood: air.mood,
  }
}
