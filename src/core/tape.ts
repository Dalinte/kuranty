import { pace } from '../content/index.ts'
import type { GameEvent, Log } from './types.ts'

type NoTime<T> = T extends unknown ? Omit<T, 't'> : never
export type Moment = NoTime<GameEvent>

/** Восьмые доли: в них пишется журнал, секунды появляются в конце, когда известна длина оборота. */
export const eighths = (beats: number) => Math.round(beats * 8)
const together = 3

/** О чём рассказать на показе. made: что игрок поставил или улучшил, helped: кому от этого прибавилось. fired: сколько зданий сработает за ход. */
export interface News { made: ReadonlySet<number>; helped: ReadonlySet<number>; fired: number }
/** lesson: рассказывает каждое здание. Иначе только новости, а если их нет, то никто. */
export type Show = 'lesson' | News
/** Новостей нет: стрелка проезжает всех. */
export const passing = (fired: number): News => ({ made: new Set(), helped: new Set(), fired })

export class Tape {
  events: GameEvent[] = []
  now = 0
  private readonly show: Show
  /** Сколько восьмых у знакомого здания, когда рассказывают только новости. */
  private readonly quick: number
  private readonly heard = new Set<number>()
  constructor(show: Show = passing(0)) {
    const { all, each } = pace.city.quick
    this.show = show
    this.quick = show !== 'lesson' ? Math.max(1, Math.min(eighths(each), Math.floor(eighths(all) / Math.max(1, show.fired)))) : 0
    this.base = this.react = eighths((show === 'lesson' ? pace.slow : pace).react)
    this.room = together * this.base
  }
  /** Сдвиг откликов вне рассказа. */
  private readonly base: number
  private react: number
  /** Сдвиг откликов от причины и сколько места до следующего срабатывания. */
  private late = 0
  private room: number
  /** Рассказ: когда товар доехал до лавки и когда здание закончило своё дело. */
  private sold = 0
  private done = 0
  /** Сколько раз за показ здания рассказывали о себе. */
  told = 0

  /** Новость рассказывают один раз, когда до неё дошла стрелка, и каждый раз, когда её запустило новое здание. */
  private tells(uid: number, by: 'hand' | 'launch', source?: number): boolean {
    const { show } = this
    if (show === 'lesson') return true
    if (!show.made.has(uid) && !show.helped.has(uid)) return false
    if (by === 'launch') return source !== undefined && show.made.has(source)
    return !this.heard.has(uid) && !!this.heard.add(uid)
  }
  /** Начать срабатывание. Возвращает, сколько восьмых оно длится. rushing: запуски давно идут подряд. */
  take(uid: number, by: 'hand' | 'launch', source: number | undefined, rushing: boolean): number {
    const tells = this.tells(uid, by, source), { slow } = pace
    const length = tells ? eighths(slow[by === 'hand' ? 'touch' : 'launch']) / (rushing && !this.quick ? 2 : 1) : this.quick
    if (tells) {
      this.react = eighths(slow.react)
      this.told++
      this.sold = Math.round(length * slow.sold); this.done = Math.round(length * slow.done)
      this.room = this.done + (together - 1) * this.react
    } else this.room = Math.max(0, Math.min(together * this.react, length - 1))
    return length
  }
  /** Шаг стрелки в соседний сектор. news: там стоит новость, к ней подходят не спеша. */
  step(sectors: number, news: boolean): number { return eighths(this.quick && !news ? pace.city.step : pace.step) / (sectors > 12 ? 2 : 1) }
  awaits(uid: number) { return this.show !== 'lesson' && !this.heard.has(uid) && (this.show.made.has(uid) || this.show.helped.has(uid)) }

  push(e: Moment) {
    // Сначала видно, что лавка забрала, потом сколько за это дали.
    if (e.type === 'coins' && this.events.at(-1)?.type === 'sell') this.late = Math.max(this.late, this.sold)
    this.events.push({ t: this.now + this.late, ...e } as GameEvent)
  }
  /** Следующие события это отклик: он чуть позже причины, после третьего сдвига все звучат вместе. */
  echo() { this.late = this.late < this.done ? this.done : Math.min(this.late + this.react, this.room) }
  /** Рассказ ждёт, пока прочтут последний отклик. */
  wait(length: number) {
    this.now += this.late && (this.done || this.show === 'lesson') ? Math.max(length, this.late + eighths(pace.slow.rest)) : length
    this.late = this.sold = this.done = 0; this.react = this.base; this.room = together * this.react
  }
  /** Дать прозвучать откликам, если они были, и вернуться на ровную половину доли. */
  settle() { if (this.late) this.wait(this.quick ? Math.max(2, this.late) : eighths(0.5)) }

  /** Башня пробила, сумма названа: прибавки ещё горят над зданиями. Рассказ урока и так неспешный. */
  hold() { if (this.show !== 'lesson') this.wait(eighths(pace.city.hold)) }

  /** Длина доли, при которой оборот из стольких восьмых укладывается в нужное время. Рассказу нужно своё время на каждое здание. */
  beat(length: number): number {
    const { lesson, city } = pace, { told } = this, [target, { slowest, fastest }] = this.show === 'lesson' ? [Math.min(lesson.most, Math.max(lesson.target, told * lesson.each)), lesson] : [city.rest + told * city.each, city]
    return Math.min(slowest, Math.max(fastest, target / (length / 8)))
  }

  finish(beat: number, silent = false): Log {
    const unit = beat / 8
    this.settle()
    for (const e of this.events) {
      e.t *= unit
      if (e.type === 'hand') e.duration *= unit
      if (e.type === 'activate') e.span *= unit
    }
    return { events: this.events, duration: this.now * unit, beat: silent ? 0 : beat }
  }
}

/** У стройки ритма нет, события просто идут друг за другом. */
export const calm = 0.24
