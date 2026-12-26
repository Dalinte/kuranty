// Звуки рук: часы, камень, кольцо, ключ. Каждый собран из щелчка, тела и короткого звона, как настоящий предмет.
import type { UiSound } from '../app/contract.ts'
import type { Sound } from './engine.ts'
import { coin, pour } from './play.ts'
import type { VoiceId } from './voices.ts'

export function createHands(sound: Sound): (what: UiSound, late?: number) => void {
  let turn = 0, hovered = -1
  /** Мелкий разброс: два одинаковых щелчка подряд не звучат одинаково. */
  const near = (x: number, by = 0.06) => x * (1 + (Math.random() - 0.5) * 2 * by)
  const click = (at: number, freq: number, gain: number, decay = 0.03, q = 5) => sound.noise({ at, freq: near(freq), q, gain, decay })
  const thud = (at: number, freq: number, gain: number, decay = 0.14) => sound.glide({ at, freq: near(freq), to: freq * 0.45, type: 'sine', gain, attack: 0.003, decay })
  const ping = (at: number, freq: number, gain: number, decay = 0.3) => sound.glide({ at, freq: near(freq, 0.01), type: 'sine', gain, attack: 0.001, decay })
  /** Ступени лада одна за другой. */
  const run = (at: number, voice: VoiceId, steps: readonly number[], gap: number, gain: number, length?: number) =>
    steps.forEach((step, k) => sound.tone({ voice, step, at: at + k * gap, gain, bus: 'sfx', pan: (k / steps.length - 0.4) * 0.4, ...(length && { length }) }))
  /** Металл о металл: три тона не в ладу, быстро глохнут. */
  const metal = (at: number, freq: number, gain: number, decay: number) => { ping(at, freq, gain, decay); ping(at, freq * 1.58, gain * 0.6, decay * 0.7); ping(at, freq * 2.41, gain * 0.35, decay * 0.45) }

  const sounds: Record<UiSound, (t: number) => void> = {
    hover: (t) => { if (t - hovered > 0.07) { hovered = t; click(t, 3400, 0.05, 0.015) } },
    // Крышка карманных часов щёлкнула и открылась.
    pick: (t) => { click(t, 3100, 0.3); click(t + 0.045, 4300, 0.18, 0.02); ping(t + 0.045, 2637, 0.035, 0.25) },
    drop: (t) => { click(t, 2300, 0.2); thud(t, 170, 0.12, 0.07) },
    // Дом встал на камень: удар, скрежет и крошка.
    place: (t) => {
      thud(t, 150, 0.5, 0.16); sound.noise({ at: t, freq: 820, q: 0.8, gain: 0.42, decay: 0.05 })
      sound.noise({ at: t + 0.035, freq: 2600, q: 0.7, gain: 0.07, decay: 0.14 })
    },
    levelUp: (t) => { thud(t, 150, 0.32, 0.12); click(t, 900, 0.25, 0.04, 1); run(t + 0.05, 'celesta', [5, 7, 8, 10], 0.065, 0.24) },
    demolish: (t) => {
      sound.noise({ at: t, type: 'lowpass', freq: 1500, to: 160, q: 0.4, gain: 0.5, decay: 0.55 })
      thud(t, 105, 0.45, 0.3)
      for (let k = 0; k < 5; k++) click(t + 0.04 + Math.random() * 0.32, 500 + Math.random() * 900, 0.24 - k * 0.03, 0.05, 2)
    },
    // Трещотка кольца: каждый второй зуб ниже.
    ringClick: (t) => { const low = turn++ % 2; click(t, low ? 1700 : 2100, 0.42, 0.03, 4); thud(t, low ? 190 : 215, 0.16, 0.05); ping(t, low ? 1180 : 1320, 0.03, 0.08) },
    ringStuck: (t) => { click(t, 620, 0.45, 0.06, 2); thud(t, 130, 0.3, 0.1); metal(t, 410, 0.06, 0.12) },
    refresh: (t) => { for (let k = 0; k < 3; k++) click(t + k * 0.065, 2500 + k * 500, 0.26 - k * 0.04); sound.noise({ at: t, freq: 700, to: 2600, q: 0.8, gain: 0.08, attack: 0.05, decay: 0.2 }) },
    // Шестерня села на ось и прокрутилась на три зуба.
    gear: (t) => { click(t, 1300, 0.36, 0.04, 2); metal(t, 880, 0.09, 0.45); for (let k = 0; k < 3; k++) click(t + 0.1 + k * 0.055, 2400 + k * 260, 0.18 - k * 0.03) },
    gearDrop: (t) => { click(t, 1000, 0.28, 0.04, 2); metal(t, 660, 0.06, 0.25) },
    coils: (t) => { for (let k = 0; k < 4; k++) click(t + k * 0.04, 1500 + k * 420, 0.13); sound.glide({ at: t, freq: 247, to: 494, gain: 0.07, attack: 0.02, decay: 0.24 }) },
    // Ключ: четыре зуба пружины с нарастанием. Коротко, стрелка уже пошла.
    key: (t) => {
      for (let k = 0; k < 4; k++) { click(t + k * 0.052, 1350 + k * 330, 0.26 + k * 0.05, 0.035, 4); thud(t + k * 0.052, 150 + k * 22, 0.14, 0.05) }
      sound.glide({ at: t, freq: 110, to: 220, gain: 0.08, attack: 0.05, decay: 0.26 })
    },
    refuse: (t) => { run(t, 'wood', [-5, -7], 0.1, 0.36, 0.09); thud(t, 120, 0.16, 0.08); thud(t + 0.1, 100, 0.16, 0.08) },
    page: (t) => sound.noise({ at: t, freq: near(2500), to: 1000, q: 0.7, gain: 0.16, attack: 0.03, decay: 0.17 }),
    open: (t) => { click(t, 2700, 0.2); run(t + 0.02, 'harp', [5, 8], 0.06, 0.16, 0.5) },
    close: (t) => { click(t, 2100, 0.2); run(t + 0.02, 'harp', [8, 5], 0.06, 0.13, 0.35) },
    // Рубиновое колесо встало в механизм башни: зацепилось, провернулось, засияло.
    wheel: (t) => {
      click(t, 900, 0.4, 0.06, 1.5); thud(t, 98, 0.4, 0.22); metal(t, 587, 0.07, 0.6)
      for (let k = 0; k < 6; k++) click(t + 0.16 + k * 0.075, 1700 + k * 160, 0.2, 0.03, 4)
      run(t + 0.2, 'box', [5, 7, 8, 10, 12, 13, 15], 0.075, 0.24)
      sound.tone({ voice: 'bell', step: 0, at: t + 0.2, gain: 0.26, bus: 'sfx' })
    },
    // Створка следующего часа: дерево, скрип петли, засов.
    door: (t) => {
      sound.glide({ at: t, freq: 190, to: 290, type: 'sawtooth', gain: 0.018, attack: 0.06, decay: 0.28 })
      sound.noise({ at: t, freq: 380, to: 220, q: 1.2, gain: 0.3, attack: 0.05, decay: 0.3 })
      thud(t + 0.3, 92, 0.45, 0.2); click(t + 0.3, 700, 0.34, 0.05, 1.5); click(t + 0.36, 1900, 0.16)
    },
    // Башня забрала плату: монеты ушли вниз, крышка закрылась.
    paid: (t) => {
      pour(sound, t, 13, 0.1)
      thud(t + 0.62, 88, 0.4, 0.24); click(t + 0.62, 760, 0.26, 0.05, 1.5)
      for (const step of [0, 2, 3, 5]) sound.tone({ voice: 'celesta', step, at: t + 0.62, gain: 0.17, bus: 'sfx' })
    },
    reward: (t) => { run(t, 'celesta', [3, 5, 7, 8, 10], 0.06, 0.24); coin(sound, t + 0.3, 0.05) },
    // Пружина вышла: ход всё реже, мелодия спускается и не приходит домой.
    lost: (t) => {
      let at = t
      for (let k = 0; k < 7; k++) { click(at, k % 2 ? 1500 : 2000, 0.26 - k * 0.022, 0.035); at += 0.13 * 1.3 ** k }
      run(t + 0.1, 'reed', [4, 3, 2, 1], 0.42, 0.26, 0.46)
      sound.glide({ at: t + 0.2, freq: 150, to: 62, type: 'triangle', gain: 0.09, attack: 0.2, decay: 1.9 })
      sound.tone({ voice: 'bell', step: -6, at: t + 1.9, gain: 0.4, bus: 'sfx' })
    },
    // Победа: перезвон по созвучию ре мажора, башня отвечает снизу.
    won: (t) => {
      run(t, 'bell', [0, 2, 3, 5], 0.17, 0.3)
      run(t + 0.68, 'bell', [3, 5, 7, 8], 0.17, 0.28)
      run(t + 1.36, 'box', [5, 7, 8, 10, 12, 13, 15], 0.085, 0.24)
      for (const step of [0, 2, 3, 5, 10]) sound.tone({ voice: 'celesta', step, at: t + 1.99, gain: 0.2, bus: 'sfx' })
      for (const k of [0, 1.36, 1.99]) sound.tone({ voice: 'tower', step: -5, at: t + k, gain: 0.4, bus: 'sfx' })
      sound.tone({ voice: 'bass', step: -10, at: t + 1.99, gain: 0.4, bus: 'sfx' })
    },
  }
  return (what, late = 0) => { if (sound.ctx) sounds[what]?.(sound.now + 0.005 + late) }
}
