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
import { open } from '../../tools/browser.ts'
import type { HandSound } from './hands.ts'
import type { Heard, Job } from './offline.ts'
import { clash, compose, MAX_VOICES, semi, type Score } from './score.ts'

const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { notes: { type: 'boolean', default: false }, only: { type: 'string', default: '' }, live: { type: 'boolean', default: false } } })
const OUT = '.shots/audio'
mkdirSync(OUT, { recursive: true })
const mean = (a: readonly number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1)
const say = (n: number, digits = 1) => n.toFixed(digits).replace('.', ',')
let bad = 0
const rule = (ok: boolean, text: string) => { if (!ok) bad++; return `${ok ? '  ' : '✗ '}${text}` }

// ── настоящая игра ──

/** Собирает игру, проходит первый ход и записывает, на какой момент назначена каждая нота. */
async function live() {
  process.env.WHO ??= 'sound'
  const s = await open({ page: '?play&seed=1', size: [1280, 720] }), run = (code: string) => s.page.evaluate(code) as Promise<never>
  try {
    // Без подсказок новичку: ни урока, где место каждого дома задано, ни карточек, под которыми показ замирает.
    await run(`localStorage.setItem('kuranty.settings', '{"hints":false,"labels":true}')`)
    await s.page.reload()
    await s.page.waitForFunction('window.game?.music && window.game.game.view.run', undefined, { timeout: 20000 })
    await run(`(() => {
      window.notes = []
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (when = 0, ...rest) { if (!this.loop) window.notes.push({ now: this.context.currentTime, when }); return start.call(this, when, ...rest) }
    })()`)
    await s.page.mouse.click(5, 5)
    await s.page.waitForTimeout(300)
    const build = '(() => { const g = window.game.game; g.pick(0); if (!g.view.allowed.length) { g.drop(); g.pick(1) } g.clickCell(g.view.allowed[0]) })()'
    await run(build)
    await s.page.waitForTimeout(400)
    console.log(rule((await run('window.notes.length')) > 0, 'дом поёт свою ноту, когда встаёт на место'))
    // Длину доли каждого хода говорит ядро: на обычной скорости город побольше уже торопится.
    const plays: number[][] = [], units: number[] = []
    // Обычная скорость и быстрая: у первой время сцены идёт медленнее и у каждого дома больше долей.
    for (const [speed, tempo] of [[1, 0.75], [2, 1]] as const) {
      const turn = core.apply(JSON.parse(await run('JSON.stringify(window.game.game.view.run)')), speed === 1 ? { type: 'launch', slow: true } : { type: 'launch' })
      units.push(turn.ok ? turn.log.beat / 8 : 1)
      await run(`(() => { window.notes.length = 0; Object.assign(window.game.settings, { speed: ${speed} }); window.game.stage.speed = ${tempo}; window.game.game.launch() })()`)
      await s.page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 30000 })
      const got: { now: number; when: number }[] = await run('window.notes'), late = got.filter((n) => n.when <= n.now).length
      // Ход без постройки заводят вторым нажатием, поэтому перед каждым следующим ставим дом.
      await run(build)
      plays.push([...new Set(got.map((n) => n.when * tempo))].sort((a, b) => a - b))
      console.log(rule(got.length > 8 && late === 0, `скорость «${speed === 1 ? 'обычно' : 'быстро'}»: нот ${got.length}, опоздавших ${late}`))
    }
    // Промежутки до конца хода кратны восьмой доле. Часы звука подтягиваются к картинке на полтора процента, это не ошибка: см. PULL в music.ts.
    plays.forEach((t, k) => {
      const unit = units[k]!, worst = Math.max(...t.slice(1, 11).map((x, i) => x - t[i]!).map((g) => Math.max(0, Math.abs(g - Math.round(g / unit) * unit) - g * 0.016) * 1000))
      console.log(rule(worst < 10, `${k ? 'быстро' : 'обычно'}: промежутки между нотами лежат в сетке, худшее отклонение ${say(worst)} мс`))
    })
    await run(`(() => { Object.assign(window.game.settings, { speed: 2 }); window.game.stage.speed = 1; window.game.game.launch() })()`)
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

/** Сколько нот звучит сразу, какую долю времени они спорят и насколько промахиваются мимо сетки. */
function judge({ notes, taps }: Score, log: Log) {
  const unit = log.beat / 8
  let most = 0, together = 0, sour = 0, soft = 0
  for (let t = 0; t < log.duration + 1; t += unit / 2) {
    const now = notes.filter((n) => n.t <= t + 1e-6 && n.t + n.length > t + 1e-6)
    most = Math.max(most, now.length)
    if (now.length < 2) continue
    together++
    const pairs = now.flatMap((a, i) => now.slice(i + 1).filter((b) => clash(a.step, b.step)).map((b) => Math.abs(semi(a.step) - semi(b.step))))
    // Режут слух секунда, большая септима и тритон внутри октавы. Малая септима и всё, что шире октавы, мягкие.
    if (pairs.some((d) => d < 12 && d !== 10)) sour++
    else if (pairs.length) soft++
  }
  const share = (n: number) => (n / (together || 1)) * 100
  return { most, sour: share(sour), soft: share(soft), off: Math.max(0, ...[...notes, ...taps].map((n) => Math.abs(n.t / unit - Math.round(n.t / unit)) * unit * 1000)) }
}
type Verdict = ReturnType<typeof judge>
const verdict = ({ most, sour, soft, off }: Verdict) => [
  rule(most <= MAX_VOICES, `голосов сразу до ${most}`),
  rule(sour < 2, `секунды и тритоны рядом: ${say(sour)}% времени, мягкие споры: ${say(soft)}%`),
  rule(off < 0.5, `в сетку восьмых попадают все ноты и призвуки, худшее отклонение ${say(off, 2)} мс`),
].join('\n')

function readScore({ name, score, log }: Case) {
  const c = contour(score), high = Math.max(...score.notes.map((n) => semi(n.step)))
  console.log(`\n${name}: ${say(log.duration)} с, доля ${say(log.beat, 3)}, нот ${score.notes.length}, из них мелодия ${c.notes}\n${verdict(judge(score, log))}`)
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
/** Случайный город: от восьми зданий до полного циферблата, все уровни вперемешку. Четвёртый самый тесный, 36 зданий. */
function wild(seed: number): Plot[] {
  const ids = shuffle(makeRng('край' + seed, 'check'), buildings.filter((b) => !b.token).map((b) => b.id)), many = 8 + ((seed * 7) % 29)
  return Array.from({ length: many }, (_, i) => [ids[i % ids.length]!, (i % 3) + 1, Math.floor((i * 12) / many) + 1, (1 + ((seed + i) % 3)) as 1 | 2 | 3])
}
interface Case { name: string; log: Log; run: RunState; score: Score }
function spin(name: string, plots: Plot[]): Case {
  const r = core.apply(town(plots, {}, { hour: 3, turn: 2, revolution: 8 }), { type: 'launch' })
  if (!r.ok) throw new Error(r.why)
  return { name, log: r.log, run: r.state, score: compose(r.log, r.state) }
}

const cases: Case[] = (positionals.length ? positionals : ['tests/fixtures/early.json', 'tests/fixtures/late.json']).map((path) => {
  const { before, log, after } = JSON.parse(readFileSync(path, 'utf8')) as { before: RunState; log: Log; after: RunState }
  return { name: basename(path, '.json'), log, run: after, score: compose(log, after, 3, before.stats.bestRevolution) }
})
const wants = (part: string) => !v.only || v.only.split(',').includes(part)
if (!positionals.length) {
  const good = spin('po-poryadku', plan), worse = Array.from({ length: 40 }, (_, i) => spin('vperemeshku', shuffled(i + 1)))
  const slopes = worse.map((c) => contour(c.score).slope).sort((a, b) => a - b), mine = contour(good.score)
  console.log(`Город по порядку: мелодия поднимается на ${say(mine.slope)} полутона за оборот, конец выше начала на ${say(mine.lift)}.`)
  console.log(`Тот же город вперемешку, 40 раскладок: в среднем ${say(mean(slopes))} (от ${say(slopes[0]!)} до ${say(slopes.at(-1)!)}), конец выше начала на ${say(mean(worse.map((c) => contour(c.score).lift)))}.`)
  console.log(rule(mine.slope > mean(slopes) + 4, `порядок слышен: разница ${say(mine.slope - mean(slopes))} полутона`))
  cases.push(good, worse[0]!, spin('polny-krug', wild(4)))
  const all = Array.from({ length: 30 }, (_, i) => spin('', wild(i))).map((c) => judge(c.score, c.log)), worst = (k: keyof Verdict) => Math.max(...all.map((x) => x[k]))
  console.log(`Тридцать случайных городов, худший случай:\n${verdict({ most: worst('most'), sour: worst('sour'), soft: worst('soft'), off: worst('off') })}`)
}
for (const c of cases.filter((x) => wants(x.name))) readScore(c)
if (v.notes) process.exit(bad ? 1 : 0)

// ── звук ──

const made = await build({ configFile: false, logLevel: 'warn', build: { write: false, minify: false, lib: { entry: 'src/audio/offline.ts', formats: ['iife'], name: 'offline' } } })
const [first] = Array.isArray(made) ? made : [made]
if (!first || !('output' in first)) throw new Error('Сборка проверки не удалась')
const s = await open({ url: 'about:blank' })
await s.page.addScriptTag({ content: first.output[0].code })

/** Посчитать звук в странице. Если дано имя, запись и спектрограмма ложатся в .shots/audio. */
async function listen(job: Job): Promise<Heard> {
  const got = await s.page.evaluate((j) => (window as unknown as { offline: { play(j: unknown): Promise<unknown> } }).offline.play(j), job as unknown as Record<string, never>) as Heard
  if (job.title) { writeFileSync(`${OUT}/${job.title}.wav`, Buffer.from(got.wav!, 'base64')); writeFileSync(`${OUT}/${job.title}.png`, Buffer.from(got.png!, 'base64')) }
  return got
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
    const [m, max, quick] = await Promise.all([listen({ score, seconds: duration + 3.5, title: c.name }), listen({ score, seconds: duration + 1.5, music: 1, sfx: 1 }), listen({ score, seconds: duration / 4 + 1.5, speed: 4 })])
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
      const m = await listen({ hand, seconds: hand === 'won' || hand === 'lost' ? 5 : 1.6, span: 0.1 })
      return rule(m.peak < -1 && m.top < -12, `${hand.padEnd(10)} ${say(m.peak).padStart(6)} ${say(m.top).padStart(6)} ${say(m.jump, 3).padStart(6)}`)
    })
    console.log('\nЗвуки рук: пик, громкость самой громкой десятой доли секунды, резкость\n' + rows.join('\n'))
  }
  if (!positionals.length && wants('air')) {
    const rows = await all(PLACES, async ([air, limit]) => {
      const m = await listen({ air, seconds: 24, title: 'air-' + air })
      return rule(m.top < limit, `${air.padEnd(7)} ${say(m.peak).padStart(6)} ${say(m.loud).padStart(6)} ${say(m.top).padStart(6)}`)
    })
    console.log('\nФон, 24 секунды: пик, громкость, самая громкая секунда\n' + rows.join('\n'))
  }
} finally { await s.finish() }
if (s.errors.length) { bad++; console.log('Замечания браузера:\n' + [...new Set(s.errors)].join('\n')) }
console.log(bad ? `\nНе прошло проверок: ${bad}` : '\nВсе проверки прошли')
process.exit(bad ? 1 : 0)
