// Кадры на вокзале в двенадцатом часу, 26 зданий, показ на ×1. Рядом нагрузка машины: в шумной очереди число занижено.
import { loadavg } from 'node:os'
import { kit, type Shot } from './qa-kit.ts'
import { load } from './state.ts'
export default async (k0: ReturnType<typeof kit>, _: Shot) => {
  // Пустая страница и меню: сколько кадров вообще даёт этот браузер.
  const beat = `new Promise((done) => { const l = []; let p = performance.now(); const f = (t) => { l.push(t - p); p = t; if (l.length < 90) requestAnimationFrame(f); else { l.sort((a, b) => a - b); done(l[45].toFixed(1) + ' мс') } }; requestAnimationFrame(f) })`, url = k0.page.url()
  k0.say('меню игры', await k0.page.evaluate(beat)); await k0.page.goto('about:blank'); k0.say('пустая страница', await k0.page.evaluate(beat)); await k0.page.goto(url); await k0.ready()
  if (process.env.BLANK) return
  for (const [w, h] of [[1366, 768], [1920, 1080], [2560, 1440]] as const) {
    await k0.page.setViewportSize({ width: w, height: h }); const { k } = await load(k0.page, 'station-gl', (s) => s.hour === 12 && s.phase === 'build')
    const r = await k.get<string>(`new Promise((done) => { const l = []; let p = performance.now(); const f = (t) => { l.push(t - p); p = t; if (g.view.playing) requestAnimationFrame(f); else { l.sort((a, b) => a - b); const at = (q) => l[Math.floor(l.length * q)].toFixed(1); done('кадров ' + l.length + ', медиана ' + at(0.5) + ' мс, 95% до ' + at(0.95) + ' мс, худший ' + l.at(-1).toFixed(0)) } }; g.launch(); requestAnimationFrame(f) })`)
    k0.say(w, r, '| нагрузка', loadavg()[0]!.toFixed(1))
  }
}
