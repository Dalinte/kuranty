// Для проверки: тот же звук, но сразу в память и картинкой. В игру не попадает, грузит его только check.ts.
import type { UiSound } from '../app/contract.ts'
import { createAir, type Where } from './air.ts'
import { Sound } from './engine.ts'
import { createHands } from './hands.ts'
import { playNote, playTap } from './play.ts'
import { semi, type Score } from './score.ts'

const RATE = 44100
export interface Job { score?: Score; hand?: UiSound; air?: Where; seconds: number; speed?: number; music?: number; sfx?: number }

/** Отдаёт два канала подряд строкой base64: так большие массивы быстро проходят из страницы в Node. */
export async function play(job: Job): Promise<string> {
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
  const got = await ctx.startRendering(), all = new Float32Array(got.length * 2)
  all.set(got.getChannelData(0)); all.set(got.getChannelData(1), got.length)
  const bytes = new Uint8Array(all.buffer)
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return btoa(text)
}

/** Спектрограмма сверху, партитура клавишным рулоном снизу. Возвращает картинку в data:URL. */
export function draw(sound: Float32Array, score: Score | null, title: string): string {
  const W = 1500, H = 520, ROLL = score ? 300 : 0, PAD = 52, seconds = sound.length / RATE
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
  return canvas.toDataURL('image/png')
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
