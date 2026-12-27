import { pace } from '../content/index.ts'
import type { GameEvent, Log } from './types.ts'

type NoTime<T> = T extends unknown ? Omit<T, 't'> : never
export type Moment = NoTime<GameEvent>

/** Восьмые доли: в них пишется журнал, секунды появляются в конце, когда известна длина оборота. */
export const eighths = (beats: number) => Math.round(beats * 8)
const together = 3

export class Tape {
  events: GameEvent[] = []
  now = 0
  /** Обычный или неспешный показ: сколько долей достаётся каждому срабатыванию. */
  readonly touch: number
  readonly launch: number
  private readonly slow: boolean
  private readonly react: number
  constructor(slow = false) { ({ touch: this.touch, launch: this.launch } = slow ? pace.slow : pace); this.slow = slow; this.react = eighths((slow ? pace.slow : pace).react); this.room = together * this.react }
  /** Сдвиг откликов от причины и сколько места до следующего срабатывания. */
  private late = 0
  private room: number
  /** Неспешный показ: когда товар доехал до лавки и когда здание закончило своё дело. */
  private sold = 0
  private done = 0

  push(e: Moment) {
    // Сначала видно, что лавка забрала, потом сколько за это дали.
    if (e.type === 'coins' && this.events.at(-1)?.type === 'sell') this.late = Math.max(this.late, this.sold)
    this.events.push({ t: this.now + this.late, ...e } as GameEvent)
  }
  /** Следующие события это отклик: он чуть позже причины, после третьего сдвига все звучат вместе. */
  echo() { this.late = this.late < this.done ? this.done : Math.min(this.late + this.react, this.room) }
  /** Начать срабатывание, которое длится length восьмых. */
  slot(length: number) {
    if (!this.slow) { this.room = Math.min(together * this.react, length - 1); return }
    this.sold = Math.round(length * pace.slow.sold); this.done = Math.round(length * pace.slow.done)
    this.room = this.done + (together - 1) * this.react
  }
  /** Неспешный показ ждёт, пока прочтут последний отклик. */
  wait(length: number) { this.now += this.slow && this.late ? Math.max(length, this.late + eighths(pace.slow.rest)) : length; this.late = this.sold = this.done = 0; this.room = together * this.react }
  /** Дать прозвучать откликам, если они были, и вернуться на ровную половину доли. */
  settle() { if (this.late) this.wait(eighths(0.5)) }

  /** Сколько раз на неспешном показе сработали здания. */
  get told() { return this.slow ? this.events.filter((e) => e.type === 'activate').length : undefined }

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

/** Длина доли, при которой оборот из стольких восьмых укладывается в нужное время. told: неспешный показ и сколько раз в нём сработали здания, на каждое нужно своё время. */
export function beatFor(length: number, told?: number) {
  const { slow, beat } = pace, [target, fastest] = told === undefined ? [pace.target, beat.fastest] : [Math.min(slow.most, Math.max(slow.target, told * slow.each)), slow.fastest]
  return Math.min(beat.slowest, Math.max(fastest, target / (length / 8)))
}
/** У стройки ритма нет, события просто идут друг за другом. */
export const calm = 0.24
