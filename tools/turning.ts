// Поворот города настоящей мышью в выпускной сборке: рука, клавиши, колесо, кнопки, отмена, посреди показа, перезагрузка с городом в руке.
//   heavy --quick node tools/turning.ts chromium|webkit сохранение.json        heavy xvfb-run -a node tools/turning.ts firefox сохранение.json
// Сборка та же, что у tools/release.ts. Сохранение: json со всем localStorage, забег в стройке, арка уже знакома или нет. Экран 1366×768, точки обода сняты с него.
import { readFileSync, readdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { chromium, firefox, webkit } from 'playwright-core'
import type { RunState } from '../src/core/types.ts'

const [kind = 'chromium', file = ''] = process.argv.slice(2), root = process.env.ROOT ?? '.shots/release'
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.gz': 'application/gzip' }
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url!, 'http://x').pathname)).replace(/^\/kuranty\/?/, '') || 'index.html'
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body) } catch { res.writeHead(404).end() }
})
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
const at = server.address(), url = `http://127.0.0.1:${typeof at === 'object' && at ? at.port : 0}/kuranty/`
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1'
const cache = join(homedir(), '.cache/ms-playwright'), dir = readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().at(-1)
const browser = await (kind === 'webkit' ? webkit.launch({ headless: !process.env.DISPLAY }) : kind === 'firefox' ? firefox.launch({ headless: !process.env.DISPLAY, firefoxUserPrefs: { 'webgl.force-enabled': true, 'media.volume_scale': '0' } })
  : chromium.launch({ executablePath: join(cache, dir!, 'chrome-linux64/chrome'), args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=gl-egl', '--mute-audio'] }))
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } }), /** Без видеокарты кадры редкие, и город докатывается дольше. */
slow = kind === 'chromium' ? 1 : 4, wait = (ms: number) => page.waitForTimeout(ms * (ms > 150 && ms < 700 ? slow : 1)), errors: string[] = []
page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/Navigated away/.test(m.text())) errors.push(m.text().slice(0, 160)) })
page.setDefaultTimeout(9000)
/** Цифры обода: по ним рука ведёт город. Индекс 0 это двенадцать. */
const rim: [number, number][] = [[682, 141], [816, 162], [929, 231], [990, 336], [973, 459], [866, 562], [690, 606], [518, 566], [402, 465], [381, 343], [437, 235], [546, 165]]
const state = async () => (await page.evaluate(() => JSON.parse(localStorage.getItem('kuranty.2.run')!).data)) as RunState
const turned = async () => (await state()).turned ?? 0
let bad = 0
const check = (name: string, ok: boolean, more = '') => { if (!ok) bad++; console.log(ok ? 'да ' : 'НЕТ', name, more) }
/** Взять обод у цифры from и вести через столько цифр. rest: сколько подержать, прежде чем потянуть. */
async function hold(from: number, by: number, rest = 0) {
  await page.mouse.move(...rim[from]!, { steps: 2 }); await page.mouse.down(); if (rest) await wait(rest)
  for (let i = 1; i <= Math.abs(by); i++) await page.mouse.move(...rim[(((from + Math.sign(by) * i) % 12) + 12) % 12]!, { steps: 6 })
  await wait(120)
}
const open = async () => { await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 40000 }); await wait(800); await page.locator('.thing.at-clock').click(); await wait(2600) }
try {
  const save = JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>
  await page.goto(url); await page.waitForSelector('.thing.at-clock', { timeout: 40000 }); await page.evaluate((d) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]!) }, save)
  await open()
  const wide = (await state()).rings[0]!.length > 12 ? 2 : 1, n = (await state()).rings[0]!.length, step = (k: number) => ((k * wide) % n + n) % n
  if (await page.locator('.novelty').count()) {
    // Рука обучения уже тянет город, а игрок берётся сам: показ уступает, город под рукой катится домой, и тянуть его надо оттуда.
    await page.keyboard.press('Space'); check('рука показывает поворот', await page.waitForSelector('.glove.on', { state: 'attached', timeout: 15000 }).then(() => true, () => false)); await page.waitForTimeout(900)
    await hold(3, 1, 600); await page.mouse.up(); await wait(500); check('игрок перехватил показ', !(await page.locator('.glove.on').count()) && (await turned()) === step(1), `город на ${await turned()}`)
    await page.keyboard.press('KeyZ'); await wait(300)
  }
  const home = await turned()
  await hold(3, 2); check('пока тянут, ход не записан', (await turned()) === home); await page.mouse.up(); await wait(500); check('рука повернула на два шага', (await turned()) === step(2), `город на ${await turned()}`)
  await page.keyboard.press('KeyZ'); await wait(300); check('отмена вернула', (await turned()) === home)
  for (const k of ['KeyE', 'KeyE', 'KeyQ']) { await page.keyboard.press(k); await wait(180) }
  check('клавиши E, E, Q', (await turned()) === step(1), `город на ${await turned()}`)
  await page.mouse.move(683, 420); for (let i = 0; i < 2; i++) { await page.mouse.wheel(0, 120); await wait(220) }
  check('колесо на два шага', (await turned()) === step(3), `город на ${await turned()}`)
  await page.locator('.twist.right').click(); await wait(200); await page.locator('.twist.left').click(); await page.locator('.twist.left').click(); await wait(300); check('кнопки: вправо и дважды влево', (await turned()) === step(2), `город на ${await turned()}`)
  await hold(9, -1); await page.mouse.click(683, 420, { button: 'right' }); await page.mouse.up(); await wait(400); check('правая кнопка вернула город на место', (await turned()) === step(2), `город на ${await turned()}`)
  await page.keyboard.press('Digit1'); await wait(200); await hold(3, 1); await page.mouse.up(); await wait(400); check('с зданием в руке город крутится, здание остаётся', (await turned()) === step(3) && await page.locator('.watch.held').count() === 1, `город на ${await turned()}`)
  await page.keyboard.press('Escape'); await wait(200)
  await hold(3, 2); await open(); check('перезагрузка с городом в руке ничего не меняет', (await turned()) === step(3), `город на ${await turned()}`)
  await page.mouse.move(30, 420); const before = await state()
  // Здания не поставлены: ключ переспрашивает и полсекунды не слушает второго нажатия. На занятой машине нажатие доходит поздно, поэтому ждём, пока ход пойдёт.
  for (let i = 0; i < 6 && (await state()).revolution === before.revolution; i++) { await page.keyboard.press('Space'); await page.waitForTimeout(slow > 1 ? 1500 : 750) }
  const going = await state(); check('ход пошёл', going.revolution === before.revolution + 1)
  await hold(3, 2); await page.mouse.up(); await page.keyboard.press('KeyE'); await page.mouse.wheel(0, 200); await wait(300); check('посреди показа город не крутится', (await turned()) === step(3), `город на ${await turned()}`)
  await open(); const after = await state(); check('перезагрузка посреди показа: следующий ход, город там же', after.revolution === going.revolution && (after.turned ?? 0) === step(3), `раунд ${after.hour}, ход ${after.turn}, арок ${after.arch?.gates.length}`)
  await page.screenshot({ path: `.shots/turning-${kind}.png` })
} catch (e) { bad++; console.log('СБОЙ', String(e).split('\n').slice(0, 4).join(' | ')); await page.screenshot({ path: `.shots/turning-${kind}.png` }).catch(() => {}) }
if (errors.length) { bad++; console.log('Замечания:', [...new Set(errors)].slice(0, 6).join(' | ')) }
await browser.close(); server.close()
console.log(kind, bad ? `НЕ СОШЛОСЬ: ${bad}` : 'всё сошлось'); process.exit(bad ? 1 : 0)
