// Совет «куда ставить» (where в src/content) словами и картинкой, а здесь он же проверкой: насколько участок под него подходит.
import { placeOf } from '../core/arch.ts'
import { buildingDef } from '../core/defs.ts'
import type { BuildingId, Cell, RunState } from '../core/types.ts'

/** Чем число больше, тем лучше участок отвечает совету, 0: не отвечает совсем. null: у здания совета нет. */
export function fitsOf(s: RunState, id: BuildingId): ((at: Cell) => number) | null {
  const { where } = buildingDef(id)
  if (!where) return null
  const { by, row, text } = where, K = s.rings.length, N = s.rings[0]!.length
  /** Место на пути стрелки: город мог быть повёрнут. */
  const way = (c: Cell) => placeOf(s, c.sector), order = (c: Cell) => way(c) * K + c.ring
  const is = (b: BuildingId, want: string) => b === want || buildingDef(b).kind === want
  const city = s.rings.flatMap((r, ring) => r.flatMap((b, sector) => (b ? [{ id: b.id, at: { ring, sector } }] : []))), all = (want: string) => city.filter((c) => is(c.id, want))
  const pre = row.slice(0, row.indexOf('self')), post = row.slice(row.indexOf('self') + 1), side = [...pre, ...post]
  const around = ({ ring, sector }: Cell) => [{ ring, sector: (sector + 1) % N }, { ring, sector: (sector + N - 1) % N }, { ring: ring + 1, sector }, { ring: ring - 1, sector }].filter((c) => s.rings[c.ring])
  return (at) => {
    // «Раньше всех колоколов» и «в конце круга» понимаем буквально, а «перед рынком» значит перед любым из них. Кого в городе нет, того и не ждём.
    const strict = text.includes('всех'), seated = (list: readonly string[], ok: (c: Cell) => boolean) => list.every((w) => !all(w).length || (strict ? all(w).every((c) => ok(c.at)) : all(w).some((c) => ok(c.at))))
    if (by === 'way') return Number(seated(pre, (c) => order(c) < order(at)) && seated(post, (c) => order(c) > order(at)) && (!/конце круга/.test(text) || city.every((c) => order(c.at) < order(at))))
    if (by === 'near') return around(at).filter((c) => { const b = s.rings[c.ring]![c.sector]; return side.some((w) => (w === 'empty' ? !b : !!b && is(b.id, w))) }).length
    if (by === 'across') return Number(side.some((w) => all(w).some((c) => c.at.ring === at.ring && (c.at.sector + N / 2) % N === at.sector)) && seated(['market'], (c) => order(c) > order(at)))
    return by === 'any' || (by === 'day') === way(at) < N / 2 ? 1 : 0
  }
}
