// Голоса города. Каждый это таблица обертонов: нота считается один раз в память, дальше играет готовой.
// Все обертоны ложатся в мажорную пентатонику, поэтому долгие колокола не спорят с мелодией.

/** Кратность основного тона, громкость, за сколько секунд гаснет на 60 дБ на ре первой октавы. */
type Overtone = readonly [ratio: number, gain: number, fade: number]
interface Timbre {
  tones: readonly Overtone[]
  attack: number
  /** Стук молоточка: громкость и длина в секундах. */
  knock?: readonly [gain: number, seconds: number]
  /** Расстройка пары одинаковых тонов: живое биение у колоколов и подклада. */
  beat?: number
  /** Самый долгий хвост в секундах. */
  tail: number
}

export type VoiceId = 'harp' | 'wood' | 'celesta' | 'bell' | 'box' | 'reed' | 'bass' | 'tower' | 'pad'

const timbres: Record<VoiceId, Timbre> = {
  /** Сад: щипок арфы. */
  harp: { attack: 0.002, tail: 2, knock: [0.05, 0.01], tones: [[1, 1, 2.2], [2, 0.5, 1.5], [3, 0.26, 1], [4, 0.15, 0.7], [5, 0.08, 0.5], [6, 0.04, 0.35]] },
  /** Цех: деревянный ксилофон, брусок настроен на октаву с квинтой. */
  wood: { attack: 0.001, tail: 0.7, knock: [0.4, 0.018], tones: [[1, 1, 0.6], [3, 0.24, 0.2], [6.2, 0.1, 0.06]] },
  /** Лавка: челеста. */
  celesta: { attack: 0.002, tail: 1.8, knock: [0.05, 0.006], tones: [[1, 1, 1.7], [2, 0.1, 0.9], [4, 0.24, 0.5], [6, 0.05, 0.2]] },
  /** Колокол: гул октавой ниже, удар и звон над ним. */
  bell: { attack: 0.002, tail: 3.2, beat: 0.0011, knock: [0.06, 0.012], tones: [[0.5, 0.22, 3.4], [1, 1, 2.6], [2, 0.55, 1.8], [3, 0.3, 1.2], [4, 0.22, 0.8], [5.4, 0.07, 0.4]] },
  /** Механизм: язычок музыкальной шкатулки. */
  box: { attack: 0.001, tail: 1.6, knock: [0.09, 0.005], tones: [[1, 1, 1.5], [2, 0.14, 0.8], [3, 0.07, 0.5], [6.27, 0.13, 0.12]] },
  /** Дом: мягкий кларнет, почти одни нечётные обертоны. */
  reed: { attack: 0.03, tail: 1.6, tones: [[1, 1, 2.6], [2, 0.05, 2], [3, 0.34, 2], [4, 0.03, 1.5], [5, 0.13, 1.4], [7, 0.05, 1]] },
  bass: { attack: 0.012, tail: 3, tones: [[1, 1, 3.4], [2, 0.5, 2.4], [3, 0.24, 1.6], [4, 0.1, 1], [5, 0.05, 0.7]] },
  /** Башенный колокол в полдень. */
  tower: { attack: 0.003, tail: 5, beat: 0.0008, knock: [0.1, 0.03], tones: [[0.5, 0.45, 6], [1, 1, 4.6], [1.5, 0.12, 2.6], [2, 0.6, 3.2], [3, 0.36, 2], [4, 0.24, 1.3], [5.4, 0.1, 0.7], [6.8, 0.05, 0.4]] },
  /** Подклад тихих аккордов: медленно входит и медленно уходит. */
  pad: { attack: 1.6, tail: 9, beat: 0.0007, tones: [[1, 1, 14], [2, 0.26, 11], [3, 0.09, 8]] },
}

const HOME = 293.66

/** Посчитать ноту. Средняя громкость первых двух десятых секунды у всех голосов одинакова. */
export function render(id: VoiceId, freq: number, rate: number): Float32Array<ArrayBuffer> {
  const v = timbres[id], speed = Math.sqrt(freq / HOME)
  const out = new Float32Array(Math.ceil(rate * v.tail / Math.max(0.7, speed)))
  for (const [ratio, gain, fade] of v.tones) {
    for (const side of v.beat ? [1 - v.beat, 1 + v.beat] : [1]) {
      const f = freq * ratio * side
      if (f > Math.min(12000, rate * 0.42)) continue
      // Затухающая синусоида без единого вызова Math.sin на отсчёт.
      const w = (2 * Math.PI * f) / rate, r = Math.exp((-6.9 * speed) / (fade * rate)), c = 2 * r * Math.cos(w), d = r * r
      let a = 0, b = gain * r * Math.sin(w)
      for (let i = 0; i < out.length; i++) { out[i]! += a; const next = c * b - d * a; a = b; b = next }
    }
  }
  if (v.knock) {
    const [gain, seconds] = v.knock, n = Math.min(out.length, Math.ceil(rate * seconds * 5))
    let seed = 7, low = 0
    for (let i = 0; i < n; i++) {
      seed = (seed * 16807) % 2147483647
      low += (seed / 1073741823.5 - 1 - low) * 0.35
      out[i]! += low * gain * 3 * Math.exp(-i / (rate * seconds))
    }
  }
  const rise = rate * v.attack, fall = Math.min(out.length, rate * 0.08)
  let sum = 0, peak = 0
  // Подклад меряем по длинному ровному куску, остальных по удару.
  const from = id === 'pad' ? Math.floor(rate * v.attack) : 0, span = Math.floor(rate * (id === 'pad' ? 3 : 0.2))
  for (let i = 0; i < out.length; i++) {
    if (i < rise) out[i]! *= 0.5 - 0.5 * Math.cos((Math.PI * i) / rise)
    const left = out.length - i
    if (left < fall) out[i]! *= left / fall
    if (i >= from && i < from + span) sum += out[i]! ** 2
    peak = Math.max(peak, Math.abs(out[i]!))
  }
  const level = Math.min(0.2 / Math.sqrt(sum / span), 1 / peak)
  for (let i = 0; i < out.length; i++) out[i]! *= level
  return out
}
