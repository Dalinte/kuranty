import type { Forecast, RunState } from '../core/types.ts'
import { goods } from './goods.ts'

// Совет на экране поражения: одна причина, по которой не хватило монет, и что с ней делать.

/** Сколько стоит товар, который остался непроданным. */
const lost = (f: Forecast) => goods.reduce((sum, g) => sum + (f.wasted[g.id] ?? 0) * g.price, 0) * f.chime

/** f: прогноз последнего города. Причины идут от самой дорогой к общей. */
export function advice(run: RunState, f: Forecast): string {
  const city = run.rings.flat().filter((b) => b !== null), placed = city.reduce((sum, b) => sum + b.level, 0) + run.demolished
  if (lost(f) > Math.max(4, f.coins * 0.25)) return 'Товар остался непроданным. Поставь рынок или лавку дальше по кругу, чем тех, кто кладёт товар в корзину.'
  if (placed < run.revolution * 0.8) return 'Город вырос слишком медленно. Ставь здание каждый ход: пропущенную стройку потом не догнать.'
  if (run.hour > 1 && f.chime < 1.6) return 'Звона почти не было. Поставь часовню или колокол раньше лавок: звон умножает все монеты, которые придут после него.'
  if (run.hour > 1 && !city.some((b) => b.level > 1)) return 'Ни одно здание не улучшено. Поставь такое же поверх старого, и оно станет сильнее.'
  // Называем только то, что игрок уже открыл.
  const { systems } = run.setup.open, ways = [systems.includes('gears') ? 'шестерни' : '', systems.includes('spin') ? 'повороты колец' : ''].filter(Boolean)
  if (run.coils >= 6) return `Витки остались в запасе. Трать их на ${[...(ways.length ? [ways.join(', ')] : []), 'новые часы'].join(' и ')}.`
  return 'Сравнивай участки перед стройкой: порядок зданий решает больше, чем их число.'
}
