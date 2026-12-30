// Последняя проверка перед письмом о выпуске: ровно та сборка, что уйдёт игроку, открывается из подпапки в трёх браузерах, а сохранения прошлого выпуска продолжаются.
//   DRY=.shots/release /srv/projects/city-builder/tools/publish kuranty HEAD         собрать, ничего не публикуя
//   heavy --quick node tools/release.ts chromium .shots/saves-bc                     папка с сохранениями: json, где лежит весь localStorage
//   heavy --quick node tools/release.ts webkit .shots/saves-bc                       heavy xvfb-run -a node tools/release.ts firefox .shots/saves-bc
// Смотрит только на страницу, как игрок: в выпускной сборке window.game нет. Снимки ложатся в .shots/release-<браузер>-*.png.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { chromium, firefox, webkit } from 'playwright-core'

const [kind = 'chromium', saves] = process.argv.slice(2), root = '.shots/release', size = (process.env.SIZE ?? '1366x768').split('x').map(Number) as [number, number]
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.gz': 'application/gzip' }
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url!, 'http://x').pathname)).replace(/^\/kuranty\/?/, '') || 'index.html'
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body) } catch { res.writeHead(404).end() }
})
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
const at = server.address(), url = `http://127.0.0.1:${typeof at === 'object' && at ? at.port : 0}/kuranty/`
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1'
const cache = join(homedir(), '.cache/ms-playwright'), dir = readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().at(-1)
const browser = await (kind === 'webkit' ? webkit.launch({ timeout: 30000, headless: !process.env.DISPLAY }) : kind === 'firefox' ? firefox.launch({ timeout: 30000, headless: !process.env.DISPLAY, firefoxUserPrefs: { 'webgl.force-enabled': true, 'media.volume_scale': '0' } })
  : chromium.launch({ executablePath: join(cache, dir!, 'chrome-linux64/chrome'), args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=gl-egl', '--mute-audio'] }))
/** Firefox пишет это, когда страницу перезагружают посреди загрузки: игрок этого не увидит. */
const NOISE = /Navigated away from page/
let bad = 0
const errors: string[] = [], page = await browser.newPage({ viewport: { width: size[0], height: size[1] } }), only = process.env.ONLY ?? '', wait = (ms: number) => page.waitForTimeout(ms), shot = (n: string) => page.screenshot({ path: `.shots/release-${kind}-${n}.png` })
page.on('pageerror', (e) => errors.push('Ошибка: ' + e.message)); page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) }); page.on('console', (m) => { if (m.type() === 'error' && !NOISE.test(m.text())) errors.push(m.text().slice(0, 200)) })
const text = async (css: string) => (await page.locator(css).first().innerText().catch(() => 'нет')).replace(/\s+/g, ' '), clock = '.thing.at-clock'
page.setDefaultTimeout(8000)
try {
  console.log(kind, browser.version(), 'сборка', existsSync(root + '/build.txt') ? readFileSync(root + '/build.txt', 'utf8').trim() : 'неизвестна')
  await page.goto(url); await page.waitForSelector(clock, { timeout: 40000 }); await wait(1200); await shot('menu')
  await page.locator(clock).click(); await page.waitForSelector('.watches .watch', { timeout: 20000 }); await wait(3500); await shot('lesson')
  console.log('урок начался, записка:', await text('.hint.on p'))
  for (const file of saves ? readdirSync(saves).filter((f) => f.endsWith('.json') && f.includes(only)).sort() : []) {
    const save = JSON.parse(readFileSync(join(saves!, file), 'utf8')) as Record<string, string>, was = JSON.parse(save['kuranty.2.run']!).data as { hour: number; turn: number; taken: number[]; phase: string; coins: number; plan: { payment: number; rules: string[] }; setup: { flow?: { turns: number; builds: number }; script?: unknown }; built: number }
    await page.evaluate((d) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]!) }, save); await page.reload(); await page.waitForSelector(clock, { timeout: 40000 }); await wait(1000)
    // Карточки читаем как игрок. После карточки арки рука показывает поворот: досматриваем.
    const cards: string[] = [], read = async () => { for (let i = 0; i < 5 && await page.locator('.novelty').count(); i++) { const t = (await text('.novelty h2')); cards.push(t); await page.keyboard.press('Space'); await wait(t === 'Арка' ? 7500 : 1300) } }
    await read()
    const label = await text(clock); await page.locator(clock).click(); await wait(2600); await read()
    await shot(file.slice(0, -5))
    // Забег помнит свой темп: столько мест хода и должно быть на полосе. Без темпа это первое издание, три хода по одному зданию.
    const { turns, builds: homes } = was.setup.flow ?? { turns: 3, builds: 1 }, short = was.plan.rules.includes('short') ? 1 : 0
    const round = await text('.now-name'), slots = await page.locator('.turns .turn').count(), builds = await page.locator('.builds.on').count(), ok = round.startsWith(`Раунд ${was.hour}`) && slots === turns - short && (was.phase !== 'build' || !!builds === (homes > 1 && was.built < homes))
    if (!ok) bad++
    console.log(ok ? 'да ' : 'НЕТ', file, `${label} | ${round}, ход ${was.turn}, мест хода ${slots}, ${await text('.tube .sum')} | карточки: ${cards.join(', ') || 'нет'}${await page.locator('.hint.on').count() ? ` | записка: ${await text('.hint.on p')}` : ''}`)
  }
} catch (e) { bad++; console.log('СБОЙ', String(e).split('\n').slice(0, 5).join(' | ')); await shot('error').catch(() => {}) }
if (errors.length) { bad++; console.log('Замечания:\n  ' + [...new Set(errors)].slice(0, 8).join('\n  ')) }
await browser.close(); server.close()
console.log(bad ? `НЕ СОШЛОСЬ: ${bad}` : 'всё сошлось'); process.exit(bad ? 1 : 0)
