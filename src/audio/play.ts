// Исполнение партитуры: ноты и призвуки в точный момент по часам звука.
import type { Sound } from './engine.ts'
import type { ScoreNote, ScoreTap } from './score.ts'

/** На скорости ×4 ноты короче и легче, иначе быстрый показ звучит громче обычного. */
export function playNote(sound: Sound, n: ScoreNote, at: number, speed: number) {
  sound.tone({
    voice: n.voice, step: n.step, at, pan: n.pan, gain: n.gain / speed ** 0.25,
    length: n.role === 'noon' ? n.length : Math.max(0.09, n.length / speed), ...(n.dull && { dull: n.dull }),
  })
}

export function playTap(sound: Sound, { tap, gain, pan }: ScoreTap, at: number, speed: number) {
  const g = gain / speed ** 0.35
  switch (tap) {
    case 'tick': sound.noise({ at, pan, freq: 2600 + gain * 900, q: 5, gain: 0.22 * g, decay: 0.03 }); break
    case 'stay':
      for (const k of [0, 1]) sound.noise({ at: at + (k * 0.09) / speed, pan, freq: 1500 + k * 500, q: 6, gain: 0.34 * g, decay: 0.05 })
      break
    // Стрелка пятится: трещотка идёт вниз.
    case 'back':
      for (let k = 0; k < 4; k++) sound.noise({ at: at + (k * 0.045) / speed, pan, freq: 3000 - k * 480, q: 7, gain: 0.3 * g, decay: 0.035 })
      break
    // Стрелка прыгает: пружина подбрасывает.
    case 'jump': sound.glide({ at, pan, freq: 220, to: 740, type: 'triangle', gain: 0.1 * g, decay: 0.2 }); break
    case 'coin': coin(sound, at, 0.075 * g, pan); break
    case 'dead': sound.noise({ at, pan, freq: 420, q: 2.5, gain: 0.4 * g, decay: 0.07 }); break
    case 'pour': pour(sound, at, Math.round(4 + gain * 10), 0.08 * g); break
  }
}

/** Монета звенит двумя несозвучными тонами, поэтому её не спутать с нотой. */
export function coin(sound: Sound, at: number, gain: number, pan = 0, high = 1) {
  const f = (3900 + Math.random() * 900) * high
  sound.glide({ at, pan, freq: f, type: 'sine', gain, attack: 0.001, decay: 0.16 })
  sound.glide({ at, pan, freq: f * 1.51, type: 'sine', gain: gain * 0.55, attack: 0.001, decay: 0.1 })
}
/** Монеты сыплются в башню: чаще в начале, реже к концу. */
export function pour(sound: Sound, at: number, count: number, gain: number) {
  let t = at
  for (let k = 0; k < count; k++) {
    coin(sound, t, gain * (0.6 + Math.random() * 0.4), Math.random() * 0.6 - 0.3, 1.1 - (k / count) * 0.45)
    t += 0.035 + Math.random() * 0.03 + 0.05 * (k / count) ** 2
  }
}
