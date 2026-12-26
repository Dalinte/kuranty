// Для проверки: тот же звук, но сразу в память и картинкой. В игру не попадает, грузит его только check.ts.
import { createAir, type Where } from './air.ts'
import { Sound } from './engine.ts'
import { createHands, type HandSound } from './hands.ts'
import { playNote, playTap } from './play.ts'
import { semi, type Score } from './score.ts'

const RATE = 44100
/** span: длина одного замера в секундах. title: нарисовать спектрограмму и отдать запись. */
export interface Job { score?: Score; hand?: HandSound; air?: Where; seconds: number; speed?: number; music?: number; sfx?: number; span?: number; title?: string }
/** Громкость в LUFS, пик в дБ, jump: самый резкий скачок между отсчётами, по нему видны щелчки. */
export interface Heard { rows: { peak: number; loud: number }[]; peak: number; loud: number; top: number; jump: number; wav?: string; png?: string }

export async function play(job: Job): Promise<Heard> {
  const ctx = new OfflineAudioContext(2, Math.ceil(job.seconds * RATE), RATE), sound = new Sound(ctx), speed = job.speed ?? 1
  sound.volume('music', job.music ?? 0.5)
  sound.volume('sfx', job.sfx ?? 0.8)
  for (const n of job.score?.notes ?? []) playNote(sound, n, n.t / speed + 0.1, speed)
  for (const p of job.score?.taps ?? []) playTap(sound, p, p.t / speed + 0.1, speed)
  if (job.air) {
    // Как в игре: фон расписывается понемногу, на полторы секунды вперёд.
    const air = createAir(sound, () => [0, 2, 4, 5, 7])
    air.mood(job.air)
    air.plan(1.5)
    for (let t = 0.5; t < job.seconds; t += 0.5) void ctx.suspend(t).then(() => { air.plan(t + 1.5); return ctx.resume() })
  }
  if (job.hand) createHands(sound)(job.hand, 0.05)
  const got = await ctx.startRendering(), l = got.getChannelData(0), r = got.getChannelData(1)
  return { ...measure(l, r, job.span ?? 1), ...(job.title && { wav: wave(l, r), png: draw(l, job.score ?? null, job.title) }) }
}

/** Громкость по слуху: фильтр K из BS.1770, низ почти не считается, верх чуть громче. */
function heard(x: Float32Array): Float32Array {
  const pass = (src: Float32Array, b0: number, b1: number, b2: number, a1: number, a2: number) => {
    const out = new Float32Array(src.length)
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0
    for (let i = 0; i < src.length; i++) { const y = b0 * src[i]! + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = src[i]!; y2 = y1; y1 = y; out[i] = y }
    return out
  }
  return pass(pass(x, 1.53084123, -2.65097999, 1.16907559, -1.66365511, 0.71259543), 1, -2, 1, -1.98916967, 0.98919159)
}
function measure(l: Float32Array, r: Float32Array, span: number): Heard {
  const kl = heard(l), kr = heard(r), rows: Heard['rows'] = [], size = Math.round(RATE * span)
  let jump = 0
  for (let from = 0; from + size / 2 < l.length; from += size) {
    const to = Math.min(l.length, from + size)
    let peak = 0, sum = 0
    for (let i = from; i < to; i++) { peak = Math.max(peak, Math.abs(l[i]!), Math.abs(r[i]!)); sum += kl[i]! ** 2 + kr[i]! ** 2; if (i) jump = Math.max(jump, Math.abs(l[i]! - l[i - 1]!)) }
    rows.push({ peak: 20 * Math.log10(peak + 1e-9), loud: 10 * Math.log10(sum / (to - from) + 1e-9) - 0.69 })
  }
  const live = rows.filter((x) => x.loud > -60).map((x) => 10 ** (x.loud / 10))
  return { rows, jump, peak: Math.max(...rows.map((x) => x.peak)), top: Math.max(...rows.map((x) => x.loud)), loud: 10 * Math.log10(live.reduce((a, b) => a + b, 0) / (live.length || 1) + 1e-9) }
}
/** Готовый файл WAV строкой base64: так он быстро проходит из страницы в Node. */
function wave(l: Float32Array, r: Float32Array): string {
  const bytes = new Uint8Array(44 + l.length * 4), v = new DataView(bytes.buffer), word = (at: number, text: string) => [...text].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  word(0, 'RIFF'); v.setUint32(4, 36 + l.length * 4, true); word(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true)
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); word(36, 'data'); v.setUint32(40, l.length * 4, true)
  for (let i = 0; i < l.length; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i]!)) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i]!)) * 32767, true) }
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return btoa(text)
}

/** Спектрограмма сверху, партитура клавишным рулоном снизу. */
function draw(sound: Float32Array, score: Score | null, title: string): string {
  const W = 1200, H = 480, ROLL = score ? 300 : 0, PAD = 52, seconds = sound.length / RATE
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d')!
  canvas.width = W + PAD; canvas.height = H + ROLL + 44
  g.fillStyle = '#0b0f2b'; g.fillRect(0, 0, canvas.width, canvas.height)
  const N = 4096, image = g.createImageData(W, H), LOW = 55, HIGH = 14000
  const re = new Float64Array(N), im = new Float64Array(N)
  const y = (f: number) => H * (1 - Math.log(f / LOW) / Math.log(HIGH / LOW))
  for (let x = 0; x < W; x++) {
    const at = Math.floor((x / W) * sound.length - N / 2)
    for (let i = 0; i < N; i++) { re[i] = (sound[at + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); im[i] = 0 }
    fft(re, im)
    for (let row = 0; row < H; row++) {
      const f = LOW * (HIGH / LOW) ** (1 - row / H), bin = (f * N) / RATE, k = Math.floor(bin), power = (n: number) => Math.hypot(re[n]!, im[n]!)
      const db = 20 * Math.log10((power(k) * (1 - bin + k) + power(k + 1) * (bin - k)) / (N / 4) + 1e-9), v = Math.max(0, Math.min(1, (db + 84) / 72)), p = (row * W + x) * 4
      image.data[p] = 255 * Math.min(1, v * 1.7); image.data[p + 1] = 255 * v ** 1.7; image.data[p + 2] = 40 + 190 * v ** 3 + 60 * Math.sin(v * 3); image.data[p + 3] = 255
    }
  }
  g.putImageData(image, PAD, 24)
  g.font = '14px sans-serif'; g.fillStyle = '#f4ead2'
  g.fillText(title, PAD, 17)
  for (const f of [73.4, 146.8, 293.7, 587.3, 1174.7, 2349.3, 4698.6, 9397]) { g.fillText(String(Math.round(f)), 4, 24 + y(f) + 5); g.fillStyle = '#ffffff22'; g.fillRect(PAD, 24 + y(f), W, 1); g.fillStyle = '#f4ead2' }
  for (let s = 0; s <= seconds; s++) g.fillText(s + ' с', PAD + (s / seconds) * W, canvas.height - 5)
  if (score) {
    const colors: Record<string, string> = { harp: '#6fa53a', wood: '#f2c14e', celesta: '#ffc83d', bell: '#8fd3ff', box: '#1fb8a8', reed: '#e58b4a', bass: '#7a4e9e', tower: '#ffffff', pad: '#888' }
    const top = 24 + H, row = (step: number) => top + ROLL - 12 - ((semi(step) + 34) / 76) * (ROLL - 20)
    for (let s = -10; s <= 15; s += 5) { g.fillStyle = '#ffffff18'; g.fillRect(PAD, row(s), W, 1); g.fillStyle = '#f4ead2'; g.fillText('ре ' + (4 + s / 5), 4, row(s) + 5) }
    for (const n of score.notes) {
      g.globalAlpha = Math.min(1, 0.25 + n.gain * 1.6); g.fillStyle = colors[n.voice]!
      const x = PAD + ((n.t + 0.1) / seconds) * W
      g.fillRect(x, row(n.step) - 3, Math.max(2, (Math.min(n.length, 6) / seconds) * W), n.role === 'main' ? 7 : 4)
    }
    g.globalAlpha = 1
  }
  return canvas.toDataURL('image/png').split(',')[1]!
}

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) { [re[i], re[j]] = [re[j]!, re[i]!]; [im[i], im[j]] = [im[j]!, im[i]!] }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a)
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0
      for (let k = 0; k < len / 2; k++) {
        const p = i + k, q = p + len / 2, tr = re[q]! * cr - im[q]! * ci, ti = re[q]! * ci + im[q]! * cr
        re[q] = re[p]! - tr; im[q] = im[p]! - ti; re[p]! += tr; im[p]! += ti
        const next = cr * wr - ci * wi
        ci = cr * wi + ci * wr; cr = next
      }
    }
  }
}
