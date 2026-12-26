// Проверка звука разбором, потому что послушать некому.
//   node src/audio/check.ts                          записанные обороты, порядок против перемешанного, звуки рук
//   node src/audio/check.ts мой-журнал.json …        свои журналы: { before, log, after }
//   node src/audio/check.ts --notes                  только партитура, без браузера, одна секунда
//   node src/audio/check.ts --only late              один город; --only hands звуки рук; --only air фон
//   node src/audio/check.ts --live                   настоящая игра: ложатся ли ноты в сетку, что звучит при пропуске
// WAV и спектрограммы ложатся в .shots/audio.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { parseArgs } from 'node:util'
import { build } from 'vite'
import { buildings } from '../content/buildings.ts'
import { core } from '../core/index.ts'
import { makeRng, shuffle } from '../core/rng.ts'
import type { Log, RunState } from '../core/types.ts'
import { town, type Plot } from '../../tests/kit.ts'
import { pace } from '../content/rules.ts'
import { open } from '../../tools/browser.ts'
import type { HandSound } from './hands.ts'
import type { Job } from './offline.ts'
import { clash, compose, MAX_VOICES, semi, type Score } from './score.ts'

const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { notes: { type: 'boolean', default: false }, only: { type: 'string', default: '' }, live: { type: 'boolean', default: false } } })
const OUT = '.shots/audio', RATE = 44100
mkdirSync(OUT, { recursive: true })
const mean = (a: readonly number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1)
const db = (x: number) => 20 * Math.log10(x + 1e-9)
const say = (n: number, digits = 1) => n.toFixed(digits).replace('.', ',')
let bad = 0
const rule = (ok: boolean, text: string) => { if (!ok) bad++; return `${ok ? '  ' : '✗ '}${text}` }

// ── настоящая игра ──

/** Собирает игру, проходит первый ход и записывает, на какой момент назначена каждая нота. */
async function live() {
  process.env.WHO ??= 'sound'
  const s = await open({ page: '?play&seed=1', size: [1280, 720] }), run = (code: string) => s.page.evaluate(code) as Promise<never>
  try {
    await s.page.waitForFunction('window.game?.music && window.game.game.view.run', undefined, { timeout: 20000 })
    await run(`(() => {
      window.notes = []
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (when = 0, ...rest) { if (!this.loop) window.notes.push({ now: this.context.currentTime, when }); return start.call(this, when, ...rest) }
    })()`)
    await s.page.mouse.click(5, 5)
    await s.page.waitForTimeout(300)
    await run('(() => { const g = window.game.game; g.pick(0); g.clickCell({ ring: 0, sector: 3 }) })()')
    await s.page.waitForTimeout(400)
    console.log(rule((await run('window.notes.length')) > 0, 'дом поёт свою ноту, когда встаёт на место'))
    // Доля известна из настроек темпа: маленький город играет на самой медленной.
    const plays: number[][] = [], unit = pace.beat.slowest / 8
    for (const speed of [1, 4]) {
      await run(`(() => { window.notes.length = 0; Object.assign(window.game.settings, { speed: ${speed} }); window.game.stage.speed = ${speed}; window.game.game.launch() })()`)
      await s.page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 30000 })
      const got: { now: number; when: number }[] = await run('window.notes'), late = got.filter((n) => n.when <= n.now).length
      plays.push([...new Set(got.map((n) => n.when * speed))].sort((a, b) => a - b))
      console.log(rule(got.length > 8 && late === 0, `скорость ×${speed}: нот ${got.length}, опоздавших ${late}`))
    }
    // Город один и тот же, поэтому обе скорости обязаны дать один ритм. Сравниваем промежутки до полудня.
    const gaps = plays.map((t) => t.slice(1, 11).map((x, i) => x - t[i]!)), worst = Math.max(...gaps[0]!.map((g) => Math.abs(g - Math.round(g / unit) * unit) * 1000)), drift = Math.max(...gaps[0]!.map((g, i) => Math.abs(g - gaps[1]![i]!) * 1000))
    console.log(rule(worst < 10, `промежутки между нотами лежат в сетке, худшее отклонение ${say(worst)} мс`))
    console.log(rule(drift / 4 < 10, `ритм на ×4 тот же, что на ×1, худшее расхождение ${say(drift / 4)} мс`))
    await run(`(() => { Object.assign(window.game.settings, { speed: 1 }); window.game.stage.speed = 1; window.game.game.launch() })()`)
    await s.page.waitForTimeout(700)
    await run('(() => { window.notes.length = 0; window.game.game.launch() })()')
    await s.page.waitForTimeout(400)
    const chord = new Set((await run('window.notes') as { when: number }[]).map((n) => n.when.toFixed(3)))
    console.log(rule(chord.size > 0 && chord.size <= 2, `при пропуске звучит один аккорд полудня`))
  } finally { await s.finish() }
}
if (v.live) { await live(); process.exit(bad ? 1 : 0) }

// ── партитура ──

/** Наклон мелодии: на сколько полутонов она поднимается за оборот, и насколько конец выше начала. */
function contour(score: Score) {
  const tune = score.notes.filter((n) => n.role === 'main'), x = tune.map((_, i) => i / Math.max(1, tune.length - 1)), y = tune.map((n) => semi(n.step)), mx = mean(x), my = mean(y)
  const slope = x.reduce((s, a, i) => s + (a - mx) * (y[i]! - my), 0) / (x.reduce((s, a) => s + (a - mx) ** 2, 0) || 1), third = Math.max(1, Math.floor(y.length / 3))
  return { slope, lift: mean(y.slice(-third)) - mean(y.slice(0, third)), notes: tune.length }
}

function readScore(name: string, score: Score, log: Log) {
  const unit = log.beat / 8, notes = score.notes, sounding = (t: number) => notes.filter((n) => n.t <= t + 1e-6 && n.t + n.length > t + 1e-6)
  let most = 0, together = 0, sour = 0, soft = 0
  for (let t = 0; t < log.duration + 1; t += unit / 2) {
    const now = sounding(t)
    most = Math.max(most, now.length)
    if (now.length < 2) continue
    together++
    const pairs = now.flatMap((a, i) => now.slice(i + 1).filter((b) => clash(a.step, b.step)).map((b) => Math.abs(semi(a.step) - semi(b.step))))
    // Нона и септима через две октавы мягкие. Режет слух секунда и тритон рядом.
    if (pairs.some((d) => d < 12)) sour++
    else if (pairs.length) soft++
  }
  const off = Math.max(0, ...[...notes, ...score.taps].map((n) => Math.abs(n.t / unit - Math.round(n.t / unit)))), c = contour(score), high = Math.max(...notes.map((n) => semi(n.step)))
  console.log(`\n${name}: ${say(log.duration)} с, доля ${say(log.beat, 3)}, нот ${notes.length}, из них мелодия ${c.notes}`)
  console.log(rule(most <= MAX_VOICES, `голосов сразу до ${most}`))
  console.log(rule(sour / (together || 1) < 0.05, `секунды и тритоны рядом: ${say((sour / (together || 1)) * 100)}% времени, мягкие через октаву: ${say((soft / (together || 1)) * 100)}%`))
  console.log(rule(off < 0.01, `в сетку восьмых попадают все ноты и призвуки, худшее отклонение ${say(off * unit * 1000, 2)} мс`))
  console.log(`  мелодия идёт на ${say(c.slope)} полутона за оборот, последняя треть выше первой на ${say(c.lift)}; самая высокая нота ${Math.round(293.66 * 2 ** (high / 12))} Гц`)
}

// ── порядок против перемешанного ──

/** Один и тот же город: по порядку (колокола, сады, цеха, лавки в конце) и вперемешку. */
const plan: Plot[] = [
  ['chapel', 1, 1], ['belfry', 2, 1], ['cloister', 1, 2, 2], ['field', 1, 3, 2, 4], ['field', 2, 3, 1, 2], ['appletree', 3, 3, 1, 3], ['barn', 1, 4], ['mill', 1, 5, 2], ['mill', 2, 6],
  ['bakery', 1, 7, 2], ['bakery', 2, 8], ['oven', 1, 8], ['tavern', 1, 9], ['confectionery', 1, 10], ['weighhouse', 2, 10], ['market', 1, 11, 2], ['bakeshop', 1, 12],
]
function shuffled(seed: number): Plot[] {
  const cells = shuffle(makeRng(String(seed), 'check'), plan.map(([, ring, sector]) => [ring, sector] as const))
  return plan.map(([id, , , level, growth], i) => [id, cells[i]![0], cells[i]![1], level, growth])
}
/** Край: полный циферблат случайных зданий третьего уровня, самый быстрый темп и длинные очереди запусков. */
function crowded(): Plot[] {
  const ids = shuffle(makeRng('край', 'check'), buildings.filter((b) => !b.token).map((b) => b.id))
  return Array.from({ length: 36 }, (_, i) => [ids[i % ids.length]!, (i % 3) + 1, Math.floor(i / 3) + 1, 3])
}
interface Case { name: string; log: Log; run: RunState; score: Score }
function spin(name: string, plots: Plot[]): Case {
  const r = core.apply(town(plots, {}, { hour: 3, turn: 2, revolution: 8 }), { type: 'launch' })
  if (!r.ok) throw new Error(r.why)
  return { name, log: r.log, run: r.state, score: compose(r.log, r.state) }
}

const cases: Case[] = (positionals.length ? positionals : ['tests/fixtures/early.json', 'tests/fixtures/late.json']).map((path) => {
  const { log, after } = JSON.parse(readFileSync(path, 'utf8')) as { log: Log; after: RunState }
  return { name: basename(path, '.json'), log, run: after, score: compose(log, after) }
})
const wants = (part: string) => !v.only || v.only.split(',').includes(part)
if (!positionals.length) {
  const good = spin('po-poryadku', plan), worse = Array.from({ length: 40 }, (_, i) => spin('vperemeshku', shuffled(i + 1)))
  const slopes = worse.map((c) => contour(c.score).slope).sort((a, b) => a - b), mine = contour(good.score)
  console.log(`Город по порядку: мелодия поднимается на ${say(mine.slope)} полутона за оборот, конец выше начала на ${say(mine.lift)}.`)
  console.log(`Тот же город вперемешку, 40 раскладок: в среднем ${say(mean(slopes))} (от ${say(slopes[0]!)} до ${say(slopes.at(-1)!)}), конец выше начала на ${say(mean(worse.map((c) => contour(c.score).lift)))}.`)
  console.log(rule(mine.slope > mean(slopes) + 4, `порядок слышен: разница ${say(mine.slope - mean(slopes))} полутона`))
  cases.push(good, worse[0]!, spin('polny-krug', crowded()))
}
for (const c of cases.filter((x) => wants(x.name))) readScore(c.name, c.score, c.log)
if (v.notes) process.exit(bad ? 1 : 0)

// ── звук ──

const made = await build({ configFile: false, logLevel: 'warn', build: { write: false, minify: false, lib: { entry: 'src/audio/offline.ts', formats: ['iife'], name: 'offline' } } })
const [first] = Array.isArray(made) ? made : [made]
if (!first || !('output' in first)) throw new Error('Сборка проверки не удалась')
const s = await open({ url: 'about:blank' })
await s.page.addScriptTag({ content: first.output[0].code })

async function listen(job: Job): Promise<[Float32Array, Float32Array]> {
  const text = await s.page.evaluate((j) => (window as unknown as { offline: { play(j: unknown): Promise<string> } }).offline.play(j), job as unknown as Record<string, never>)
  const bytes = Buffer.from(text, 'base64'), all = new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)), half = all.length / 2
  return [all.subarray(0, half), all.subarray(half)]
}
/** Громкость по слуху: фильтр K из BS.1770, низ почти не считается, верх чуть громче. */
function heard(x: Float32Array): Float32Array {
  const pass = (b: number[], a: number[], src: Float32Array) => {
    const out = new Float32Array(src.length)
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0
    for (let i = 0; i < src.length; i++) { const y = b[0]! * src[i]! + b[1]! * x1 + b[2]! * x2 - a[0]! * y1 - a[1]! * y2; x2 = x1; x1 = src[i]!; y2 = y1; y1 = y; out[i] = y }
    return out
  }
  return pass([1, -2, 1], [-1.98916967, 0.98919159], pass([1.53084123, -2.65097999, 1.16907559], [-1.66365511, 0.71259543], x))
}
function measure([l, r]: [Float32Array, Float32Array], span = 1) {
  const kl = heard(l), kr = heard(r), rows: { peak: number; loud: number }[] = [], size = RATE * span
  for (let from = 0; from + size / 2 < l.length; from += size) {
    let peak = 0, sum = 0
    const to = Math.min(l.length, from + size)
    for (let i = from; i < to; i++) { peak = Math.max(peak, Math.abs(l[i]!), Math.abs(r[i]!)); sum += kl[i]! ** 2 + kr[i]! ** 2 }
    rows.push({ peak: db(peak), loud: 10 * Math.log10(sum / (to - from) + 1e-9) - 0.69 })
  }
  // Щелчок виден как скачок между соседними отсчётами, которого нет у обычного звука.
  let jump = 0
  for (let i = 1; i < l.length; i++) jump = Math.max(jump, Math.abs(l[i]! - l[i - 1]!))
  const live = rows.filter((x) => x.loud > -60)
  return { rows, jump, peak: Math.max(...rows.map((x) => x.peak)), loud: 10 * Math.log10(mean(live.map((x) => 10 ** (x.loud / 10))) + 1e-9), top: Math.max(...rows.map((x) => x.loud)) }
}
function wav(path: string, [l, r]: [Float32Array, Float32Array]) {
  const b = Buffer.alloc(44 + l.length * 4)
  b.write('RIFF', 0); b.writeUInt32LE(36 + l.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22)
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(l.length * 4, 40)
  for (let i = 0; i < l.length; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i]!)) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i]!)) * 32767), 46 + i * 4) }
  writeFileSync(path, b)
}
async function picture(path: string, [l]: [Float32Array, Float32Array], score: Score | null, title: string) {
  const text = Buffer.from(l.buffer, l.byteOffset, l.byteLength).toString('base64')
  const url = await s.page.evaluate(([b, sc, name]) => {
    const raw = atob(b as string), bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    return (window as unknown as { offline: { draw(a: Float32Array, s: unknown, t: string): string } }).offline.draw(new Float32Array(bytes.buffer), sc, name as string)
  }, [text, score as unknown as Record<string, never> | null, title] as const)
  writeFileSync(path, Buffer.from(url.split(',')[1]!, 'base64'))
}
/** Страница считает записи сразу, каждую своим потоком: так проверка укладывается в полминуты. */
const all = <T, R>(list: readonly T[], work: (x: T) => Promise<R>) => Promise.all(list.map(work))
const HANDS: HandSound[] = ['hover', 'pick', 'drop', 'place', 'levelUp', 'demolish', 'ringClick', 'ringStuck', 'refresh', 'gear', 'gearDrop', 'coils', 'key', 'refuse', 'page', 'open', 'close', 'wheel', 'door', 'paid', 'lost', 'won', 'reward', 'offers', 'cuckoo']
/** Место и самая громкая секунда, которую мы ему разрешаем. Под показом фон почти не слышен. */
const PLACES = [['menu', -31], ['build', -31], ['play', -46], ['heart', -31], ['silent', -40]] as const

try {
  const levels = new Map<string, number>()
  await all(cases.filter((x) => wants(x.name)), async (c) => {
    const { score } = c, { duration } = c.log
    const [got, loudest, fast] = await Promise.all([listen({ score, seconds: duration + 3.5 }), listen({ score, seconds: duration + 1.5, music: 1, sfx: 1 }), listen({ score, seconds: duration / 4 + 1.5, speed: 4 })])
    const m = measure(got), max = measure(loudest), quick = measure(fast)
    wav(`${OUT}/${c.name}.wav`, got)
    await picture(`${OUT}/${c.name}.png`, got, score, c.name)
    levels.set(c.name, mean(m.rows.slice(1, Math.floor(duration)).map((x) => x.loud)))
    console.log([
      `\n${c.name}, звук: ${OUT}/${c.name}.wav и .png`,
      '  секунда ' + m.rows.map((_, i) => String(i + 1).padStart(6)).join(''),
      '  пик, дБ ' + m.rows.map((x) => say(x.peak).padStart(6)).join(''),
      '  громк.  ' + m.rows.map((x) => say(x.loud).padStart(6)).join(''),
      rule(m.peak < -1, `пик ${say(m.peak)} дБ, средняя громкость ${say(m.loud)} LUFS, самая громкая секунда ${say(m.top)}, резкость ${say(m.jump, 3)}`),
      rule(max.peak < 0 && quick.peak < 0, `ползунки на полную: пик ${say(max.peak)} дБ; скорость ×4: пик ${say(quick.peak)} дБ, громкость ${say(quick.loud)}`),
    ].join('\n'))
  })
  const few = levels.get('early'), many = levels.get('late')
  if (few !== undefined && many !== undefined) console.log('\n' + rule(many - few < 3, `35 срабатываний громче пяти на ${say(many - few)} дБ`))
  if (!positionals.length && wants('hands')) {
    const rows = await all(HANDS, async (hand) => {
      const got = await listen({ hand, seconds: hand === 'won' || hand === 'lost' ? 5 : 1.6 }), m = measure(got, 0.1)
      wav(`${OUT}/hand-${hand}.wav`, got)
      return rule(m.peak < -1 && m.top < -12, `${hand.padEnd(10)} ${say(m.peak).padStart(6)} ${say(m.top).padStart(6)} ${say(m.jump, 3).padStart(6)}`)
    })
    console.log('\nЗвуки рук: пик, громкость самой громкой десятой доли секунды, резкость\n' + rows.join('\n'))
  }
  if (!positionals.length && wants('air')) {
    const rows = await all(PLACES, async ([air, limit]) => {
      const got = await listen({ air, seconds: 24 }), m = measure(got)
      wav(`${OUT}/air-${air}.wav`, got)
      await picture(`${OUT}/air-${air}.png`, got, null, 'фон: ' + air)
      return rule(m.top < limit, `${air.padEnd(7)} ${say(m.peak).padStart(6)} ${say(m.loud).padStart(6)} ${say(m.top).padStart(6)}`)
    })
    console.log('\nФон, 24 секунды: пик, громкость, самая громкая секунда\n' + rows.join('\n'))
  }
} finally { await s.finish() }
if (s.errors.length) { bad++; console.log('Замечания браузера:\n' + [...new Set(s.errors)].join('\n')) }
console.log(bad ? `\nНе прошло проверок: ${bad}` : '\nВсе проверки прошли')
process.exit(bad ? 1 : 0)
