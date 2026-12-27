import { pace } from '../content/index.ts'
import type { GameEvent, Log } from './types.ts'

type NoTime<T> = T extends unknown ? Omit<T, 't'> : never
export type Moment = NoTime<GameEvent>

/** Восьмые доли: в них пишется журнал, секунды появляются в конце, когда известна длина оборота. */
export const eighths = (beats: number) => Math.round(beats * 8)
const react = eighths(pace.react), together = 3

export class Tape {
  events: GameEvent[] = []
  now = 0
  /** Обычный или неспешный показ: сколько долей достаётся каждому срабатыванию. */
  readonly touch: number
  readonly launch: number
  readonly target: number
  constructor(slow = false) { ({ touch: this.touch, launch: this.launch, target: this.target } = slow ? pace.slow : pace) }
  /** Сдвиг откликов от причины и сколько места до следующего срабатывания. */
  private late = 0
  private room = together * react

  push(e: Moment) { this.events.push({ t: this.now + this.late, ...e } as GameEvent) }
  /** Следующие события это отклик: он чуть позже причины, после третьего сдвига все звучат вместе. */
  echo() { this.late = Math.min(this.late + react, this.room) }
  /** Начать срабатывание, которое длится length восьмых. */
  slot(length: number) { this.room = Math.min(together * react, length - 1) }
  wait(length: number) { this.now += length; this.late = 0; this.room = together * react }
  /** Дать прозвучать откликам, если они были, и вернуться на ровную половину доли. */
  settle() { if (this.late) this.wait(eighths(0.5)) }

  finish(beat: number, silent = false): Log {
    const unit = beat / 8
    this.settle()
    for (const e of this.events) {
      e.t *= unit
      if (e.type === 'hand') e.duration *= unit
    }
    return { events: this.events, duration: this.now * unit, beat: silent ? 0 : beat }
  }
}

/** Длина доли, при которой оборот из стольких восьмых укладывается в нужное время. */
export const beatFor = (length: number, target = pace.target) => Math.min(pace.beat.slowest, Math.max(pace.beat.fastest, target / (length / 8)))
/** У стройки ритма нет, события просто идут друг за другом. */
export const calm = 0.24
