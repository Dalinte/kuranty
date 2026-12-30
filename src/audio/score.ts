// Партитура оборота: журнал превращается в ноты заранее, целиком. Про сам звук здесь ничего нет, поэтому её проверяет обычный Node.
import { buildings } from '../content/buildings.ts'
import type { Building, Kind, Log, RunState, Source } from '../core/types.ts'
import { PENTATONIC, semitones } from './engine.ts'
import type { VoiceId } from './voices.ts'

/** main: здание сработало. chord: продажа. react: отклик. run: разбег к полудню. */
export type Role = 'main' | 'chord' | 'react' | 'bass' | 'run' | 'noon'
export interface ScoreNote {
  /** Секунды от начала журнала на скорости ×1. */
  t: number
  voice: VoiceId
  /** Ступень пентатоники от ре первой октавы. */
  step: number
  gain: number
  length: number
  pan: number
  role: Role
  /** Глухой удар: выше стольких герц ничего нет. */
  dull?: number
}
/** Призвуки без высоты: ход стрелки, монеты, стук пустой пружины. */
export type Tap = 'tick' | 'back' | 'jump' | 'stay' | 'coin' | 'dead' | 'pour'
export interface ScoreTap { t: number; tap: Tap; gain: number; pan: number }
/** noon: когда бьёт полдень. */
export interface Score { notes: ScoreNote[]; taps: ScoreTap[]; noon: number }

/**
 * Голос вида. shift разводит виды по этажам: дома поют октавой ниже, у колокола ступень звучит верхним звоном, а удар на две октавы ниже.
 * top: выше этой ступени голос визжит, такая нота опускается на октаву.
 */
export const parts: Record<Kind, { voice: VoiceId; shift: number; gain: number; length: number; top: number }> = {
  garden: { voice: 'harp', shift: 0, gain: 0.48, length: 0.9, top: 14 },
  workshop: { voice: 'wood', shift: 0, gain: 0.5, length: 0.45, top: 15 },
  shop: { voice: 'celesta', shift: 0, gain: 0.48, length: 1, top: 16 },
  bell: { voice: 'bell', shift: -10, gain: 0.48, length: 1.6, top: 12 },
  device: { voice: 'box', shift: 0, gain: 0.46, length: 0.8, top: 17 },
  house: { voice: 'reed', shift: -5, gain: 0.42, length: 0.42, top: 11 },
}
const defs = new Map(buildings.map((b) => [b.id, b]))
/** Больше стольких нот сразу город не держит. */
export const MAX_VOICES = 6
/** Звон поднимает мелодию не дальше стольких ступеней. */
const MAX_LIFT = 7
/** Созвучие на каждой ступени лада без секунд и септим: ре мажор, си минор или пустая квинта. */
const SHAPES = [[0, 2, 3], [0, 3, 5], [0, 2, 3], [0, 2, 4], [0, 1, 3]] as const

export const semi = (step: number) => semitones(PENTATONIC, step)
const mod = (n: number, m: number) => ((n % m) + m) % m
/** Высокая нота берёт созвучие вниз от себя, низкая вверх: аккорд всегда лежит в тёплой середине. */
const chordOn = (step: number) => SHAPES[mod(step, 5)]!.map((d) => step + (step < 9 || !d ? d : d === 5 ? -5 : d - 5))
/** Верх слышен громче низа при той же силе, поэтому высокие ноты играем тише. */
const soften = (step: number) => 10 ** ((-0.28 * Math.max(0, step - 2)) / 20)
/** Две ноты спорят: секунда, септима, тритон в любой октаве. */
export function clash(a: number, b: number): boolean {
  const d = Math.abs(semi(a) - semi(b)) % 12
  return d === 1 || d === 2 || d === 6 || d === 10 || d === 11
}

export function ownStep(id: string): { step: number; kind: Kind } {
  const def = defs.get(id)
  return def ? { step: def.note + parts[def.kind].shift, kind: def.kind } : { step: 0, kind: 'house' }
}

/** Обычный оборот баса по четвертям круга ведёт к тонике: ре, си, ми, ля и снова ре. */
const WALK = [0, 4, 1, 3]
/** Насколько нота над басом устойчива, по числу полутонов. */
const FIT = [1, -0.6, -0.2, 0.6, 0.8, 0.3, -0.8, 0.9, 0.3, 0.5, -0.2, -0.6]

/** worn: сколько раз здание срабатывает до предела пружины. best: лучший оборот забега до этого. */
export function compose(log: Log, run: RunState, worn = 3, best = 0): Score {
  const unit = log.beat / 8, sectors = run.rings[0]!.length, { events } = log
  const town = new Map<number, Building>()
  for (const ring of run.rings) for (const b of ring) if (b) town.set(b.uid, b)
  const notes: ScoreNote[] = [], taps: ScoreTap[] = []
  /** Слева или справа звучит место обода. home: участок города, он мог уехать вместе с поворотом. */
  const side = (place: number) => Math.sin(((place + 0.5) / sectors) * Math.PI * 2) * 0.5, home = (sector: number) => side((sector + (run.turned ?? 0)) % sectors)
  const same = (a: number, b: number) => Math.abs(a - b) < unit / 2

  const fired = events.filter((e) => e.type === 'activate'), size = fired.length
  /** Быстрый город играет короче. */
  const brisk = Math.sqrt(log.beat / 0.3)
  /** Чем чаще ноты, тем они легче: сорок срабатываний не громче восьми. */
  const light = Math.min(1.1, (1.6 * log.duration / Math.max(1, size)) ** 0.25)

  let chime = 1, main: ScoreNote | null = null, echoes = 0, quarter = -1, accent = false, order = 0, dead = -1, ticks = 0
  const lift = () => Math.min(MAX_LIFT, Math.max(0, Math.floor(chime + 1e-6) - 1))
  const add = (n: Omit<ScoreNote, 'pan'> & { pan?: number }) => { const note = { pan: 0, ...n }; notes.push(note); return note }
  const tap = (t: number, kind: Tap, gain: number, pan = 0) => taps.push({ t, tap: kind, gain, pan })
  const sourceStep = (s: Source) => { const b = 'building' in s ? town.get(s.building) : undefined; return b ? ownStep(b.id) : null }

  for (const e of events) {
    switch (e.type) {
      case 'start': chime = e.chime; break
      case 'chime': {
        const was = lift()
        chime = e.after
        // Звон дошёл до следующей ступени: тихий отблеск двумя октавами выше предупреждает, что мелодия поднялась.
        if (lift() > was && main) add({ t: e.t, voice: 'box', step: Math.min(17, main.step + 10), gain: 0.1 * light, length: 0.3, pan: main.pan, role: 'react' })
        break
      }

      case 'hand': {
        tap(e.t, e.how === 'back' || e.how === 'jump' || e.how === 'stay' ? e.how : 'tick', (e.how === 'pass' ? 0.4 : 1) * (ticks++ % 2 ? 0.8 : 1), side(Math.max(0, Math.min(sectors - 1, e.to))))
        const q = Math.floor((e.to * 4) / sectors)
        if (e.to < 0 || e.to >= sectors || q === quarter) break
        quarter = q
        accent = true
        notes.push({ t: e.t + e.duration, voice: 'bass', step: 0, gain: 0.27, length: 60, pan: 0, role: 'bass' })
        break
      }

      case 'activate': {
        const b = town.get(e.uid), { step: own, kind } = ownStep(b?.id ?? ''), part = parts[kind], launched = e.by === 'launch'
        const next = fired[++order], room = next ? next.t - e.t : 1, trill = launched && room < unit * 3
        let step = own + lift()
        while (step > part.top) step -= 5
        // Две одинаковые ноты подряд расходятся на октаву: так слышно, что зданий два.
        if (main && main.step === step) step += step + 5 > part.top ? -5 : 5
        const dull = e.runs >= worn
        main = add({
          t: e.t, voice: part.voice, step, pan: home(e.at.sector), role: 'main',
          gain: part.gain * (launched ? (trill ? 0.45 : 0.66) : 1) * light * (dull ? 0.85 : 1) * (accent ? 1.18 : 1),
          length: part.length * (launched ? (trill ? 0.35 : 0.6) : 1) * (0.4 + 0.6 * brisk * brisk),
          ...(dull && { dull: 620 }),
        })
        echoes = 0
        accent = false
        break
      }

      case 'sell': {
        const root = main && same(main.t, e.t) ? main.step : (sourceStep(e.source)?.step ?? 5) + lift()
        const later = main && !same(main.t, e.t)
        for (const step of chordOn(root).slice(later ? 0 : 1)) add({ t: e.t, voice: 'celesta', step, gain: 0.32 * light, length: 1.1 * brisk, pan: main?.pan ?? 0, role: 'chord' })
        break
      }

      // После третьего отклика ядро сводит остальные в один миг: к аккорду они уже ничего не добавят.
      case 'react': {
        if (++echoes > 3) break
        const base = main ?? { step: 0, pan: 0 }, own = sourceStep(e.source), chord = chordOn(base.step)
        let step = own ? own.step + lift() : base.step + 5
        if (!own || clash(step, base.step) || step === base.step) {
          const near = [...chord, ...chord.map((s) => s + 5), ...chord.map((s) => s - 5)].filter((s) => s !== base.step)
          const want = own ? step : chord[1 + (echoes % 2)]! + 5
          step = near.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a))
        }
        while (step > (own ? parts[own.kind].top : 15)) step -= 5
        add({ t: e.t, voice: own ? parts[own.kind].voice : 'box', step, gain: 0.18 * light, length: 0.24, pan: base.pan, role: 'react' })
        break
      }

      case 'blocked':
        if (e.t !== dead) tap(e.t, 'dead', 1, home(e.at.sector))
        dead = e.t
        break

      // Мелкая выручка звенит одной монетой, крупная тремя.
      case 'coins':
        for (let k = 0; k < Math.min(3, Math.max(1, Math.floor(Math.log10(e.amount + 1)))); k++) tap(e.t + (k + 1) * unit, 'coin', light * 0.7 ** k, main?.pan ?? 0)
        break

      case 'built':
        add({ t: e.t, voice: 'harp', step: ownStep(e.building.id).step + 5, gain: 0.16, length: 0.5, pan: home(e.at.sector), role: 'react' })
        break

      case 'noon': {
        const small = run.setup.tower === 'kitchen', top = size < 8 ? 5 : size < 24 ? 10 : 15
        // Разбег к полудню на последних двух долях: чем длиннее был оборот, тем длиннее и выше лесенка.
        const last = Math.max(0, e.t - 16 * unit), count = Math.min(7, Math.max(2, Math.round(size / 4)))
        add({ t: last, voice: 'bass', step: -7, gain: 0.28, length: e.t - last, role: 'bass' })
        for (let k = count; k > 0; k--) add({ t: e.t - k * 2 * unit, voice: top > 5 ? 'box' : 'harp', step: top - k, gain: 0.32 - 0.02 * k, length: 0.3, role: 'run', pan: -0.3 * (k / count) })
        add({ t: e.t, voice: 'bass', step: -10, gain: 0.28, length: 2.4, role: 'noon' })
        for (const [k, step] of [top, top - 2, top - 3].entries()) add({ t: e.t, voice: k ? 'celesta' : 'box', step, gain: k ? 0.17 : 0.22, length: 2, role: 'noon', pan: (k - 1) * 0.3 })
        // Башня бьёт столько раз, какой сейчас час, но не больше четырёх.
        const next = events.find((x) => x.type === 'hour'), hour = next ? next.hour - 1 : run.hour, gap = Math.round(1.25 / log.beat) * log.beat
        for (let k = 0; k < Math.min(4, Math.max(1, hour)); k++) add({ t: e.t + k * gap, voice: small ? 'bell' : 'tower', step: small ? 0 : -5, gain: 0.4 * 0.78 ** k, length: 4, role: 'noon' })
        // Оборот в полтора раза лучше всех прошлых: шкатулка взлетает ещё на октаву.
        if (best && e.coins >= best * 1.5) for (let k = 1; k <= 5; k++) add({ t: e.t + k * 3 * unit, voice: 'box', step: top + [0, 2, 3, 5, 7][k - 1]! - (top > 10 ? 5 : 0), gain: 0.17, length: 0.8, role: 'run', pan: 0.12 * k })
        if (e.coins > 0) tap(e.t, 'pour', Math.min(1, 0.35 + Math.log10(e.coins) * 0.16))
        break
      }
    }
  }
  const noon = events.find((e) => e.type === 'noon')?.t ?? log.duration
  bassLine(notes, noon)
  weave(notes)
  for (const n of notes) n.gain *= soften(n.step)
  return { notes, taps, noon }
}

/** Бас каждой четверти круга берёт ступень самого частого в ней вида, если над ней не спорит мелодия. */
function bassLine(notes: ScoreNote[], noon: number) {
  const bass = notes.filter((n) => n.role === 'bass').sort((a, b) => a.t - b.t), tunes = notes.filter((n) => n.role === 'main')
  bass.forEach((n, i) => {
    // У последнего баса, перед полднем, ступень уже выбрана.
    if (n.step) return
    const end = bass[i + 1]?.t ?? noon
    const here = tunes.filter((m) => m.t > n.t - 1e-6 && m.t < end - 1e-6), votes = new Map<VoiceId, number>()
    for (const m of here) votes.set(m.voice, (votes.get(m.voice) ?? 0) + 1)
    const most = Math.max(0, ...votes.values())
    let best = -Infinity
    for (let d = 0; d < 5; d++) {
      let score = d === WALK[Math.min(3, i % 4)] ? 0.5 : 0
      for (const m of here) {
        score += (FIT[mod(semi(m.step) - semi(d), 12)]! * 1.6) / here.length
        if (mod(m.step, 5) === d && votes.get(m.voice) === most) score += 0.9 / most
        // Нота, которая вступает вместе с басом, обязана с ним ладить.
        if (m.t - n.t < 0.1 && clash(m.step, d)) score -= 3
      }
      if (score > best) { best = score; n.step = d - 10 }
    }
    n.length = Math.min(end - n.t, 3)
    // Струна гаснет за три секунды: в долгой четверти бас берёт ту же ноту ещё раз, вместе с мелодией.
    for (let from = n; ; ) {
      const again = here.find((m) => m.t > from.t + 2.2 && m.t < end - 1 && !clash(m.step, n.step))
      if (!again) break
      from.length = again.t - from.t
      from = { ...n, t: again.t, gain: n.gain * 0.8, length: Math.min(3, end - again.t) }
      notes.push(from)
    }
  })
}

/** Сплести голоса: спорящая нота гаснет, когда вступает новая, а сразу их звучит не больше шести. */
function weave(notes: ScoreNote[]) {
  const rank: Record<Role, number> = { bass: 0, noon: 1, main: 2, chord: 3, run: 4, react: 5 }
  notes.sort((a, b) => (Math.abs(a.t - b.t) > 1e-6 ? a.t - b.t : rank[a.role] - rank[b.role]))
  let live: ScoreNote[] = []
  const cut = (v: ScoreNote, t: number) => { v.length = t - v.t; live.splice(live.indexOf(v), 1) }
  for (const n of [...notes]) {
    live = live.filter((v) => v.t + v.length > n.t + 1e-6)
    // Отклик подстраивается под то, что уже звучит, и никого не глушит. Если места нет, он молчит.
    if (n.role === 'react') {
      const shift = [0, 1, -1, 2, -2, 5].find((d) => live.every((v) => v.step !== n.step + d && !clash(v.step, n.step + d)))
      if (shift === undefined) { notes.splice(notes.indexOf(n), 1); continue }
      n.step += shift
    }
    for (const v of [...live]) if (v.t < n.t - 1e-6 && v.role !== 'bass' && n.role !== 'bass' && (clash(v.step, n.step) || v.step === n.step)) cut(v, n.t)
    if (live.length >= MAX_VOICES) {
      const old = live.filter((v) => v.t < n.t - 1e-6 && v.role !== 'bass').sort((a, b) => rank[b.role] - rank[a.role] || a.t - b.t)[0]
      if (!old) { notes.splice(notes.indexOf(n), 1); continue }
      cut(old, n.t)
    }
    live.push(n)
  }
}
