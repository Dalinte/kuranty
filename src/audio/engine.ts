// Звук без файлов: всё синтезируется. Громкость музыки и звуков раздельная.
import { render, type VoiceId } from './voices.ts'

export type Bus = 'music' | 'sfx'

/** Нота готового голоса. at: секунды по часам звука, без него играет сейчас. */
export interface Tone {
  voice: VoiceId
  /** Ступень пентатоники от ре первой октавы. */
  step: number
  at?: number
  gain?: number
  /** Через сколько секунд приглушить. Без него нота гаснет сама. */
  length?: number
  pan?: number
  /** Глухой удар: срезать всё выше стольких герц. */
  dull?: number
  bus?: Bus | AudioNode
}

/** Простой тон, которому нужно скользить: пружина, скрип, кукушка. */
export interface Glide { freq: number; to?: number; type?: OscillatorType; gain?: number; attack?: number; decay?: number; at?: number; pan?: number; bus?: Bus | AudioNode }

/** Короткий шум: стук, шорох, бумага. to: куда уходит частота фильтра. */
export interface Noise { freq?: number; to?: number; q?: number; gain?: number; attack?: number; decay?: number; at?: number; type?: BiquadFilterType; pan?: number; bus?: Bus | AudioNode }

export const PENTATONIC = [0, 2, 4, 7, 9] as const
const ROOT = 293.66

/** Ступень лада в полутоны и в частоту. Ступень может быть любым целым. */
export function semitones(scale: readonly number[], n: number): number {
  const oct = Math.floor(n / scale.length)
  return oct * 12 + scale[n - oct * scale.length]!
}
export const degree = (root: number, scale: readonly number[], n: number) => root * 2 ** (semitones(scale, n) / 12)
/** Частота ступени общего лада города. */
export const pitch = (step: number) => degree(ROOT, PENTATONIC, step)

/** Подобрано проверкой: на обычных ползунках оборот звучит около −21 LUFS, лимитер почти не работает. */
const MASTER = 1.5
const WET: Record<Bus, number> = { music: 0.24, sfx: 0.1 }
/** Больше стольких нот сразу не звучит: старые гаснут первыми. */
const VOICES = 14
/** Посчитанные ноты, одни на все контексты. */
const bank = new Map<string, AudioBuffer>()

export class Sound {
  ctx: BaseAudioContext | null = null
  private readonly levels: Record<Bus, number> = { music: 0.5, sfx: 0.8 }
  private bus!: Record<Bus, GainNode>
  private hiss!: AudioBuffer
  private live: { end: number; gain: GainNode }[] = []
  private readonly waiting: (() => void)[] = []

  /** given: готовый контекст для проверки. В игре контекст создаётся после первого действия игрока. */
  constructor(given?: BaseAudioContext) {
    if (given) { this.build(given); return }
    const wake = () => {
      removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true)
      if (!this.ctx) this.build(new AudioContext())
    }
    addEventListener('pointerdown', wake, true)
    addEventListener('keydown', wake, true)
    document.addEventListener('visibilitychange', () => {
      const ctx = this.ctx as AudioContext | null
      void (document.hidden ? ctx?.suspend() : ctx?.resume())
    })
  }

  /** Выполнить, когда звук разрешён. */
  ready(then: () => void) { if (this.ctx) then(); else this.waiting.push(then) }

  get now() { return this.ctx?.currentTime ?? 0 }

  private build(ctx: BaseAudioContext) {
    this.ctx = ctx
    const limit = ctx.createDynamicsCompressor()
    limit.threshold.value = -8; limit.knee.value = 6; limit.ratio.value = 16; limit.attack.value = 0.002; limit.release.value = 0.16
    const master = ctx.createGain()
    master.gain.value = MASTER
    master.connect(limit).connect(ctx.destination)

    // Комната: хвост в полторы секунды, верх гаснет раньше низа, как в зале с бархатом.
    const room = ctx.createConvolver(), length = Math.floor(ctx.sampleRate * 1.7), echo = ctx.createBuffer(2, length, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = echo.getChannelData(c)
      let low = 0, seed = 11 + c * 100
      for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate
        seed = (seed * 16807) % 2147483647
        low += (seed / 1073741823.5 - 1 - low) * (0.05 + 0.6 * Math.exp(-t * 3.2))
        d[i] = low * Math.exp(-t * 3.6) * Math.min(1, t / 0.012)
      }
    }
    room.buffer = echo
    room.connect(master)
    const strip = (k: Bus) => {
      const g = ctx.createGain(), wet = ctx.createGain()
      g.gain.value = this.levels[k]; wet.gain.value = WET[k]
      g.connect(master)
      g.connect(wet).connect(room)
      return g
    }
    this.bus = { music: strip('music'), sfx: strip('sfx') }

    this.hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = this.hiss.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    for (const f of this.waiting.splice(0)) f()
  }

  volume(k: Bus, value: number) {
    this.levels[k] = value
    if (this.ctx) this.bus[k].gain.setTargetAtTime(value, this.ctx.currentTime, 0.05)
  }

  /** Отдельная ручка громкости внутри музыки: слой фона. */
  layer(): GainNode {
    const g = this.ctx!.createGain()
    g.connect(this.bus.music)
    return g
  }

  private to(bus: Bus | AudioNode | undefined, fallback: Bus): AudioNode { return typeof bus === 'object' ? bus : this.bus[bus ?? fallback] }

  /** Ноты считаются на опорных ре, соседние берутся ближайшей сменой скорости: на слух разницы нет, а памяти в пять раз меньше. */
  private sample(voice: VoiceId, step: number): { buffer: AudioBuffer; rate: number } {
    const base = Math.round((semitones(PENTATONIC, step) + 0.5) / 12) * 5, key = voice + base + '/' + this.ctx!.sampleRate
    let buffer = bank.get(key)
    if (!buffer) {
      const data = render(voice, pitch(base), this.ctx!.sampleRate)
      buffer = this.ctx!.createBuffer(1, data.length, this.ctx!.sampleRate)
      buffer.copyToChannel(data, 0)
      bank.set(key, buffer)
    }
    return { buffer, rate: pitch(step) / pitch(base) }
  }
  /** Посчитать ноты заранее, чтобы показ начался без заминки. */
  warm(notes: Iterable<{ voice: VoiceId; step: number }>) { if (this.ctx) for (const n of notes) this.sample(n.voice, n.step) }

  tone(o: Tone) {
    const ctx = this.ctx
    if (!ctx) return
    const at = Math.max(o.at ?? 0, ctx.currentTime), { buffer, rate } = this.sample(o.voice, o.step), level = o.gain ?? 0.5
    const src = ctx.createBufferSource(), gain = ctx.createGain(), pan = ctx.createStereoPanner()
    src.buffer = buffer
    src.playbackRate.value = rate
    gain.gain.value = level
    pan.pan.value = o.pan ?? 0
    let tail: AudioNode = src
    if (o.dull) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.dull; f.Q.value = 0.3; tail = src.connect(f) }
    tail.connect(gain).connect(pan).connect(this.to(o.bus, 'music'))
    const natural = at + buffer.duration / rate, end = o.length === undefined ? natural : Math.min(natural, at + o.length)
    src.start(at)
    if (end < natural) { gain.gain.setTargetAtTime(0, end, 0.035); src.stop(Math.min(natural, end + 0.3)) }
    this.live = this.live.filter((v) => v.end > at)
    if (this.live.length >= VOICES) this.live.shift()!.gain.gain.setTargetAtTime(0, at, 0.02)
    this.live.push({ end, gain })
  }

  /** Приглушить всё, что ещё звучит или ждёт своей очереди. */
  hush() {
    const now = this.now
    for (const v of this.live.splice(0)) v.gain.gain.setTargetAtTime(0, now, 0.04)
  }

  glide(o: Glide) {
    const ctx = this.ctx
    if (!ctx) return
    const at = Math.max(o.at ?? 0, ctx.currentTime), attack = o.attack ?? 0.006, decay = o.decay ?? 0.3
    const src = ctx.createOscillator(), gain = ctx.createGain(), pan = ctx.createStereoPanner()
    src.type = o.type ?? 'triangle'
    src.frequency.setValueAtTime(o.freq, at)
    if (o.to) src.frequency.exponentialRampToValueAtTime(o.to, at + attack + decay)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(o.gain ?? 0.2, at + attack)
    gain.gain.setTargetAtTime(0, at + attack, decay / 4)
    pan.pan.value = o.pan ?? 0
    src.connect(gain).connect(pan).connect(this.to(o.bus, 'sfx'))
    src.start(at); src.stop(at + attack + decay * 1.6)
  }

  noise(o: Noise = {}) {
    const ctx = this.ctx
    if (!ctx) return
    const at = Math.max(o.at ?? 0, ctx.currentTime), attack = o.attack ?? 0.001, decay = o.decay ?? 0.12
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gain = ctx.createGain(), pan = ctx.createStereoPanner()
    src.buffer = this.hiss
    src.loop = true
    f.type = o.type ?? 'bandpass'; f.Q.value = o.q ?? 1
    f.frequency.setValueAtTime(o.freq ?? 1200, at)
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, at + attack + decay)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(o.gain ?? 0.3, at + attack)
    gain.gain.setTargetAtTime(0, at + attack, decay / 4)
    pan.pan.value = o.pan ?? 0
    src.connect(f).connect(gain).connect(pan).connect(this.to(o.bus, 'sfx'))
    src.start(at, Math.random() * 1.9); src.stop(at + attack + decay * 1.6)
  }
}
