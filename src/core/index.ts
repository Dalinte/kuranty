import { City } from './city.ts'
import { type Draft, draft } from './defs.ts'
import { adopt } from './legacy.ts'
import { rules } from './rules.ts'
import { apply, perform, rewind, start } from './run.ts'
import { passing, Tape } from './tape.ts'
import type { Command, Core, Forecast, Log, Preview, RunState, Yield } from './types.ts'

const look = (s: RunState | Draft) => new City(s, null).revolve()

/** Что в прогнозе от поворота, а что от арок: тот же город считаем без бонусов, как стоит и как стоял в начале хода. */
function partsOf(city: City, s: RunState | Draft): Forecast['parts'] {
  if (!s.arch) return { order: 0, arch: 0, gates: [] }
  const { arch } = s, plain = { ...s, arch: { ...arch, gates: [], lit: [] } }, now = look(plain).coins
  // Арки прибавляем по одной: сперва бонусы прошлого хода, потом нынешние.
  let sum = arch.gates.length && arch.lit.length ? look({ ...s, arch: { ...arch, gates: [] } }).coins : now
  const gates = arch.gates.map((_, i) => { const was = sum; sum = i + 1 < arch.gates.length ? look({ ...s, arch: { ...arch, gates: arch.gates.slice(0, i + 1) } }).coins : city.coins; return sum - was })
  return { gates, order: s.rotations ? now - look({ ...plain, turned: s.stood ?? 0, rotations: 0 }).coins : 0, arch: city.coins - now }
}
function report(city: City, s: RunState | Draft): Forecast {
  const byBuilding: Record<number, Yield> = {}
  // Сработавшее впустую тоже здесь, с нулями: над крышей видно, что оно не помогло.
  for (const b of city.list) if (b.runs || b.coins || b.chime || b.made || b.coils) byBuilding[b.uid] = city.yield(b)
  let log: Log | undefined, parts: Forecast['parts'] | undefined
  return {
    hidden: city.rules.noForecast > 0, coins: city.coins, chime: city.chime, steps: city.steps, byBuilding, wasted: city.wasted,
    get parts() { return (parts ??= partsOf(city, s)) },
    // Журнал нужен редко, а стоит дороже самого расчёта, поэтому пишется при первом обращении.
    get log() {
      if (!log) { const tape = new Tape(passing(city.steps.length)); new City(s, tape).revolve(); log = tape.finish(tape.beat(tape.now)) }
      return log
    },
  }
}
export const forecast = (s: RunState): Forecast => report(look(s), s)

/** Примеряют десятки участков подряд к одному состоянию: исходный оборот считаем один раз. */
const before = new WeakMap<RunState, City>()
function preview(s: RunState, commands: readonly Command[]): Preview {
  const d = draft(s)
  let uid: number | null = null
  for (const c of commands) {
    // Оборот и плата меняют ход, сравнивать с ними нечего.
    if (c.type === 'launch' || c.type === 'payEarly' || c.type === 'surrender') return { ok: false, why: 'notNow' }
    const done = perform(d, c, null, true)
    if (typeof done === 'string') return { ok: false, why: done }
    uid = done ?? uid
  }
  let old = before.get(s)
  if (!old) before.set(s, (old = look(s)))
  const now = look(d), gains: Record<number, number> = {}
  for (const b of now.list) if (b.uid !== uid) gains[b.uid] = b.coins
  for (const b of old.list) if (b.uid !== uid) gains[b.uid] = (gains[b.uid] ?? 0) - b.coins
  for (const id in gains) if (!gains[id]) delete gains[id]
  return {
    ok: true, forecast: report(now, d), diff: now.coins - old.coins, coils: s.coils - d.coils, uid,
    launches: now.list.find((b) => b.uid === uid)?.targets.map((b) => b.uid) ?? [], gains,
  }
}

export const core: Core = { start, apply, forecast, preview, rules, rewind, adopt }
export { adopt, apply, preview, rewind, rules, start }
export { signLayouts } from './draw.ts'
