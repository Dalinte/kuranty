// Настройки игрока. Меняются через set(), подписчики узнают сразу, значение переживает перезагрузку.
/** speed: 1 обычная, 2 быстрая. labels: числа над зданиями. calm: игрок просил свою систему убрать лишнее движение, переключателя в игре нет. */
export interface Settings { music: number; sfx: number; speed: 1 | 2; hints: boolean; labels: boolean; readonly calm: boolean }
type Own = Omit<Settings, 'calm'>

/** Имя своё: на одном адресе живут несколько игр, и общие настройки выключали бы обучение сразу во всех. */
const KEY = 'kuranty.settings'
const defaults: Own = { music: 0.5, sfx: 0.8, speed: 1, hints: true, labels: true }
const listeners = new Set<(s: Settings) => void>()

function read(): Own {
  try {
    // «Меньше движения» раньше включали в самой игре: прежний выбор забываем, решает система.
    const { calm: _, ...old } = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    // До чисел над домами скорости были другими: прежняя ×1 это нынешняя быстрая. После обновления все начинают с обычной.
    return { ...defaults, ...old, speed: old.labels !== undefined && old.speed === 2 ? 2 : 1 }
  } catch { return { ...defaults } }
}
const still = matchMedia('(prefers-reduced-motion: reduce)')
/** calm не перечисляется, поэтому в хранилище не попадает. */
export const settings = Object.defineProperty(read(), 'calm', { get: () => still.matches }) as Settings
export const paceName = { 1: 'Обычно', 2: 'Быстро' } as const
/** Во сколько раз время показа идёт быстрее настоящего. На обычной скорости видно, что каждое здание кладёт в корзину. */
export const tempo = () => (settings.speed === 2 ? 1 : 0.75)

export function set(patch: Partial<Own>) {
  Object.assign(settings, patch)
  try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch { /* хранилище закрыто: настройки живут до перезагрузки */ }
  tell()
}
const tell = () => { for (const l of listeners) l(settings) }
still.addEventListener('change', tell)
/** Вызывается сразу с текущими значениями и потом при каждом изменении. */
export function onSettings(l: (s: Settings) => void) { listeners.add(l); l(settings) }
