import type { Stage } from './stage.ts'

export const ease = {
  linear: (t: number) => t,
  out: (t: number) => 1 - (1 - t) ** 3,
  in: (t: number) => t ** 3,
  inOut: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  /** Перелёт с возвратом: появление, прыжок после срабатывания. */
  back: (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
}

/** Плавное изменение от 0 до 1 за seconds. Ждать через await. */
export function tween(stage: Stage, seconds: number, step: (k: number) => void, curve = ease.out): Promise<void> {
  return new Promise((done) => {
    let t = 0
    step(0)
    stage.animate((dt) => {
      t += dt
      const k = seconds <= 0 ? 1 : Math.min(1, t / seconds)
      step(curve(k))
      if (k >= 1) { done(); return false }
    })
  })
}

export const wait = (stage: Stage, seconds: number) => tween(stage, seconds, () => {}, ease.linear)

/**
 * Проигрывает журнал событий ядра по времени: у каждого события есть t в секундах.
 * onTime получает текущее время каждый кадр (стрелка, путь кубика), onEvent вызывается в свой момент.
 * skip() мгновенно отдаёт все оставшиеся события.
 */
export class Timeline<E extends { t: number }> {
  private readonly stage: Stage
  private cancel: (() => void) | null = null
  private flush: (() => void) | null = null
  constructor(stage: Stage) { this.stage = stage }

  play(events: readonly E[], duration: number, onEvent: (e: E, skipped: boolean) => void, onTime?: (t: number) => void): Promise<void> {
    this.stop()
    return new Promise((done) => {
      let time = 0, next = 0
      const finish = () => { this.cancel?.(); this.cancel = this.flush = null; onTime?.(duration); done() }
      this.flush = () => { while (next < events.length) onEvent(events[next++]!, true); finish() }
      this.cancel = this.stage.animate((dt) => {
        time += dt
        while (next < events.length && events[next]!.t <= time) onEvent(events[next++]!, false)
        onTime?.(Math.min(time, duration))
        if (time >= duration && next >= events.length) finish()
      })
    })
  }
  get playing() { return this.cancel !== null }
  skip() { this.flush?.() }
  stop() { this.cancel?.(); this.cancel = this.flush = null }
}
