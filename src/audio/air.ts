// Тихий фон. Четыре слоя: камин, ход часов, тёплые аккорды, гул механизма. Место решает, какие из них слышны.
// Всё случается через случайные промежутки, поэтому петли не слышно и за полчаса фон не надоедает.
import type { Music } from '../app/contract.ts'
import type { Sound } from './engine.ts'
import { QUARTERS } from './hands.ts'

export type Where = Parameters<Music['mood']>[0]
type Layer = 'fire' | 'clock' | 'chords' | 'gears'
/** Громкость слоёв по местам. Под мелодией показа остаётся только далёкий камин. */
const LEVELS: Record<Where, Record<Layer, number>> = {
  menu: { fire: 1, clock: 1, chords: 0.75, gears: 0 },
  build: { fire: 0.5, clock: 0.4, chords: 1, gears: 0 },
  play: { fire: 0.14, clock: 0, chords: 0, gears: 0 },
  heart: { fire: 0, clock: 0, chords: 0.6, gears: 1 },
  silent: { fire: 0.35, clock: 0, chords: 0, gears: 0 },
}
/** Фон на десять с лишним децибел тише мелодии. */
const QUIET = 0.26
/** Аккорды на ступенях лада снизу вверх, широко: ре мажор, си минор, ре с фа-диезом внизу, ля и ми с квартами. */
const CHORDS = [[-5, -2, 2, 5], [-6, -3, 0, 3], [-8, -2, 0, 4], [-7, -4, 0, 3], [-9, -6, 0, 3]] as const
const between = (a: number, b: number) => a + Math.random() * (b - a)

export interface Air {
  mood(where: Where): void
  /** Расписать фон до этого момента по часам звука. */
  plan(until: number): void
}

/** melody: ступени зданий города по порядку. Из них шкатулка иногда напевает несколько нот. */
export function createAir(sound: Sound, melody: () => readonly number[]): Air {
  let where: Where = 'silent', since = 0, last = -1, beat = 0, layers: Record<Layer, GainNode> | null = null, drone: { stop(): void } | null = null
  /** Когда следующий раз прозвучит каждый голос фона. */
  const next = { crackle: 0, tick: 0, chord: 0, small: 0, middle: 0, big: 0, far: 0 }
  const on = (k: Layer) => LEVELS[where][k] > 0

  const parts: Record<keyof typeof next, { layer: Layer; play(at: number): number }> = {
    // Полено потрескивает кучками: длинная пауза, потом несколько щелчков подряд.
    crackle: { layer: 'fire', play(at) {
      const many = Math.random() < 0.22 ? 3 + Math.floor(Math.random() * 5) : 1
      for (let k = 0, t = at; k < many; k++, t += between(0.012, 0.09)) sound.noise({ at: t, bus: layers!.fire, type: 'bandpass', freq: between(900, 4200), q: 1.4, gain: 0.3 * Math.random() ** 2 + 0.03, attack: 0.0005, decay: between(0.008, 0.035), pan: between(-0.35, 0.35) })
      if (many > 5) sound.glide({ at, bus: layers!.fire, freq: 310, to: 90, type: 'sine', gain: 0.07, attack: 0.002, decay: 0.07 })
      return between(0.09, 1.5)
    } },
    // Спуск часов даёт не один щелчок, а два: зуб отпустил и зуб поймал.
    tick: { layer: 'clock', play(at) {
      const tock = beat++ % 2, f = tock ? 1650 : 2050, g = between(0.85, 1.1)
      sound.noise({ at, bus: layers!.clock, freq: f, q: 7, gain: 0.3 * g, attack: 0.0005, decay: 0.022, pan: -0.25 })
      sound.noise({ at: at + 0.021, bus: layers!.clock, freq: f * 0.72, q: 6, gain: 0.18 * g, attack: 0.0005, decay: 0.03, pan: -0.25 })
      sound.glide({ at, bus: layers!.clock, freq: tock ? 205 : 236, type: 'sine', gain: 0.04 * g, attack: 0.002, decay: 0.09, pan: -0.25 })
      return 1
    } },
    chord: { layer: 'chords', play(at) {
      let pick = last
      while (pick === last) pick = Math.floor(Math.random() * CHORDS.length)
      last = pick
      const chord = CHORDS[pick]!, gap = between(0.35, 0.7)
      chord.forEach((step, k) => sound.tone({ voice: 'pad', step, at: at + k * gap, gain: 0.16 - k * 0.022, pan: (k - 1.5) * 0.25, bus: layers!.chords }))
      // Через раз шкатулка тихо напевает: в городе несколько нот самого города, в меню фразу башенного перезвона.
      if (Math.random() < 0.6) {
        const own = melody(), from = Math.floor(Math.random() * Math.max(1, own.length - 3)), pace = between(0.45, 0.65)
        const tune = own.length > 2 ? own.slice(from, from + 3 + Math.floor(Math.random() * 3)) : QUARTERS[Math.floor(Math.random() * QUARTERS.length)]!
        tune.forEach((step, k) => sound.tone({ voice: 'box', step: step + (step < 3 ? 5 : 0), at: at + 3.2 + k * pace, gain: 0.05, length: 1.2, pan: 0.3, bus: layers!.chords }))
      }
      return between(15, 27)
    } },
    // Три колеса с разным числом зубьев: вместе они повторяются только через несколько минут.
    small: { layer: 'gears', play(at) { sound.noise({ at, bus: layers!.gears, freq: 2900, q: 8, gain: 0.09, attack: 0.0005, decay: 0.018, pan: 0.35 }); return 0.44 } },
    middle: { layer: 'gears', play(at) { sound.noise({ at, bus: layers!.gears, freq: 1150, q: 5, gain: 0.16, attack: 0.001, decay: 0.04, pan: -0.3 }); sound.glide({ at, bus: layers!.gears, freq: 330, type: 'sine', gain: 0.012, decay: 0.12, pan: -0.3 }); return 1.37 } },
    big: { layer: 'gears', play(at) {
      sound.glide({ at, bus: layers!.gears, freq: 92, to: 58, type: 'sine', gain: 0.16, attack: 0.012, decay: 0.4 })
      sound.noise({ at: at + 0.02, bus: layers!.gears, freq: 420, q: 1.2, gain: 0.07, attack: 0.004, decay: 0.09 })
      return 3.9
    } },
    far: { layer: 'gears', play(at) { sound.tone({ voice: 'bell', step: [-5, -2, 0, 2][Math.floor(Math.random() * 4)]!, at, gain: 0.08, pan: between(-0.5, 0.5), bus: layers!.gears }); return between(9, 19) } },
  }

  /** Ровный шум огня и низкий гул башни звучат всё время, пока слой слышен. */
  function build() {
    const ctx = sound.ctx!
    layers = { fire: sound.layer(), clock: sound.layer(), chords: sound.layer(), gears: sound.layer() }
    for (const g of Object.values(layers)) g.gain.value = 0
    const size = ctx.sampleRate * 9, glow = ctx.createBuffer(1, size, ctx.sampleRate), d = glow.getChannelData(0)
    let low = 0, soft = 0
    for (let i = 0; i < size; i++) { low += (Math.random() * 2 - 1 - low) * 0.03; soft += (low - soft) * 0.09; d[i] = soft * 3 }
    // Конец вливается в начало, шва нет.
    const seam = Math.floor(ctx.sampleRate * 0.6)
    for (let i = 0; i < seam; i++) d[i] = d[i]! * (i / seam) + d[size - seam + i]! * (1 - i / seam)
    for (const [rate, gain] of [[0.83, 0.13], [1.21, 0.09]] as const) {
      const src = ctx.createBufferSource(), g = ctx.createGain(), sway = ctx.createOscillator(), depth = ctx.createGain()
      src.buffer = glow; src.loop = true; src.loopEnd = (size - seam) / ctx.sampleRate; src.playbackRate.value = rate
      g.gain.value = gain; sway.frequency.value = 0.09 * rate; depth.gain.value = gain * 0.35
      sway.connect(depth).connect(g.gain)
      src.connect(g).connect(layers.fire)
      src.start(); sway.start()
    }
  }
  function hum() {
    const ctx = sound.ctx!, all: OscillatorNode[] = [], out = ctx.createGain(), soft = ctx.createBiquadFilter()
    soft.type = 'lowpass'; soft.frequency.value = 260
    out.gain.value = 0.055
    soft.connect(out).connect(layers!.gears)
    for (const [freq, gain, type] of [[73.42, 1, 'triangle'], [73.75, 0.8, 'triangle'], [110.2, 0.45, 'sawtooth'], [146.6, 0.25, 'sawtooth']] as const) {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type = type; o.frequency.value = freq; g.gain.value = gain
      o.connect(g).connect(soft); o.start(); all.push(o)
    }
    return { stop() { for (const o of all) o.stop(ctx.currentTime + 4) } }
  }

  function settle() {
    if (!sound.ctx) return
    if (!layers) build()
    const now = sound.now
    since = now
    for (const k of Object.keys(layers!) as Layer[]) layers![k].gain.setTargetAtTime(LEVELS[where][k] * QUIET, now, where === 'play' ? 0.25 : 0.7)
    // Аккорд не наступает на пятки прошлому месту: первый приходит через пару секунд.
    next.chord = Math.max(next.chord, now + (where === 'menu' ? 1 : between(2.5, 6)))
    if (on('gears') && !drone) drone = hum()
    if (!on('gears') && drone) { drone.stop(); drone = null }
  }

  return {
    mood(to) {
      if (to === where) return
      where = to
      settle()
    },
    plan(until) {
      if (!layers) { if (!sound.ctx) return; settle() }
      const now = sound.now
      for (const k of Object.keys(parts) as (keyof typeof next)[]) {
        const part = parts[k]
        if (!on(part.layer)) continue
        if (next[k] < now) next[k] = now + 0.05
        while (next[k] < until) next[k] += part.play(next[k])
      }
      // Тиканье слышно, когда игрок пришёл, и отходит на второй план, пока он думает.
      if (on('clock') && now - since > 25) layers!.clock.gain.setTargetAtTime(LEVELS[where].clock * QUIET * 0.35, now, 9)
    },
  }
}
