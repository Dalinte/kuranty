// Настройки игрока. Меняются через set(), подписчики узнают сразу, значение переживает перезагрузку.
/** speed: 1 обычная, 2 быстрая. labels: числа над зданиями. */
export interface Settings { music: number; sfx: number; speed: 1 | 2; calm: boolean; hints: boolean; labels: boolean }

/** Имя своё: на одном адресе живут несколько игр, и общие настройки выключали бы обучение сразу во всех. */
const KEY = 'kuranty.settings'
const defaults: Settings = { music: 0.5, sfx: 0.8, speed: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, hints: true, labels: true }
const listeners = new Set<(s: Settings) => void>()

function read(): Settings {
  // До чисел над домами скорости были другими: прежняя ×1 это нынешняя быстрая. После обновления все начинают с обычной.
  try { const old = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return { ...defaults, ...old, speed: old.labels !== undefined && old.speed === 2 ? 2 : 1 } } catch { return { ...defaults } }
}
export const settings: Settings = read()
export const paceName = { 1: 'Обычно', 2: 'Быстро' } as const
/** Во сколько раз время показа идёт быстрее настоящего. На обычной скорости видно, что каждое здание кладёт в корзину. */
export const tempo = () => (settings.speed === 2 ? 1 : 0.75)

export function set(patch: Partial<Settings>) {
  Object.assign(settings, patch)
  try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch { /* хранилище закрыто: настройки живут до перезагрузки */ }
  for (const l of listeners) l(settings)
}
/** Вызывается сразу с текущими значениями и потом при каждом изменении. */
export function onSettings(l: (s: Settings) => void) { listeners.add(l); l(settings) }
