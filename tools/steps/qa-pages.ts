// Первый забег в выпускной сборке из подпапки /kuranty/: только мышь, клавиши и то, что видно на экране.
//   tools/heavy node tools/steps/qa-pages.ts     после node tools/pages.ts, он собирает .shots/dist-pages
//   LINK=https://dalinte.github.io/kuranty/ tools/heavy node tools/steps/qa-pages.ts     то же по ссылке
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { open } from '../browser.ts'
const T: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const dir = resolve('.shots/dist-pages'), base = '/kuranty/', miss: string[] = []
const server = createServer(async (q, r) => {
  try {
    const path = decodeURIComponent(new URL(q.url!, 'http://x').pathname), file = resolve(dir, path.slice(base.length) || 'index.html')
    if (!path.startsWith(base) || !file.startsWith(dir + sep)) throw new Error('не из сборки')
    r.writeHead(200, { 'content-type': T[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file))
  } catch { miss.push(q.url ?? ''); r.writeHead(404).end() }
})
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
const s = await open({ url: process.env.LINK ?? `http://127.0.0.1:${(server.address() as { port: number }).port}${base}`, size: [1366, 768] }), { page } = s, wait = (ms: number) => page.waitForTimeout(ms)
const text = (css: string) => page.evaluate((c) => [...document.querySelectorAll(c)].filter((e) => e.checkVisibility()).map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ')).join(' | '), css)
const click = async (css: string, n = 0) => { const b = await page.locator(css).locator('visible=true').nth(n).boundingBox({ timeout: 700 }).catch(() => null); if (b) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); return !!b }
try {
  await page.waitForSelector('.thing.at-clock', { timeout: 20000 }); await wait(1500); console.log('отладка наружу:', await page.evaluate('typeof window.game')); await click('.thing.at-clock .thing-name'); await wait(2200)
  // Участки кухонных часов на экране 1366×768: внутреннее кольцо по порядку стройки, потом внешнее.
  const cells = [[809, 311], [738, 355], [733, 161], [631, 358], [900, 330], [850, 420], [740, 455], [590, 445], [480, 370], [890, 215], [560, 160], [480, 230]]
  for (let turn = 0, guard = 0; turn < 12 && guard < 40; guard++) {
    for (let i = 0; i < 3 && await click('.hint.on .hint-ok'); i++) await wait(420)
    if (await text('.result')) break
    if (await text('.choice')) { await click('button.gift'); await wait(500); for (const c of [...cells].reverse()) { if (!(await text('.ribbon.on'))) break; await page.mouse.move(c[0]!, c[1]!); await wait(120); await page.mouse.click(c[0]!, c[1]!); await wait(350) } await wait(500); continue }
    await click('.watch', turn < 3 ? 0 : turn % 3); await wait(300); await page.mouse.move(cells[turn]![0]!, cells[turn]![1]!, { steps: 4 }); await wait(200); await page.mouse.click(cells[turn]![0]!, cells[turn]![1]!); await wait(450)
    const plan = await text('.forecast'); await click('.key'); await wait(350); await page.keyboard.press('Space'); await wait(1500); turn++; console.log('ход', turn, '|', plan, '|', (await text('.counter')).slice(0, 60), '|', (await text('.moon-mid, .road')).slice(0, 40)); if (turn === 5) await page.screenshot({ path: '.shots/qa4-pages-mid.png' })
  }
  await wait(1200); await page.screenshot({ path: '.shots/qa4-pages-end.png' }); console.log('конец:', (await text('.result')).slice(0, 330))
  await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 20000 }); await wait(1500); console.log('после перезагрузки:', (await text('.thing-name')).slice(0, 160))
} catch (e) { console.log('СБОЙ', String(e).slice(0, 300)); await page.screenshot({ path: '.shots/qa4-pages-end.png' }) }
console.log('не нашлось:', [...new Set(miss)].join(', ') || 'всё нашлось', '| ошибки:', [...new Set(s.errors)].slice(0, 8).join(' ; ') || 'нет')
await s.finish(); server.closeAllConnections(); server.close()
