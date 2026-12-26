import type { GameEvent, Log } from '../core/types.ts'
import { Timeline } from '../scene/motion.ts'
import type { Stage } from '../scene/stage.ts'
import type { Performer } from './contract.ts'

/** Раздаёт события журнала сцене, интерфейсу и звуку. Ошибка в одной части не останавливает оборот. */
export function createShow(stage: Stage, parts: () => readonly Performer[]) {
  const line = new Timeline<GameEvent>(stage)
  const emit = (e: GameEvent, skipped = false) => {
    for (const p of parts()) try { p.event(e, skipped) } catch (error) { console.error(error) }
  }
  return {
    emit,
    play: (log: Log) => line.play(log.events, log.duration, emit),
    skip: () => line.skip(),
  }
}
