// Выпускная сборка под адресом /kuranty/, как на GitHub Pages: все ли файлы находятся, начинается ли забег, сколько весит загрузка.
//   node tools/pages.ts
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { build } from 'vite'
import { open } from './browser.ts'
const T: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' }
const dir = resolve('.shots/dist-pages'), base = '/kuranty/'
await build({ logLevel: 'warn', build: { outDir: dir, emptyOutDir: true } })
const miss: string[] = []; let bytes = 0, files = 0
const server = createServer(async (q, r) => {
  try {
    const path = decodeURIComponent(new URL(q.url!, 'http://x').pathname), file = resolve(dir, path.slice(base.length) || 'index.html')
    // Наружу из папки сборки не выпускаем.
    if (!path.startsWith(base) || !file.startsWith(dir + sep)) throw new Error('не из сборки')
    const body = await readFile(file)
    bytes += body.length; files++
    r.writeHead(200, { 'content-type': T[extname(file)] ?? 'application/octet-stream' }).end(body)
  } catch { miss.push(q.url ?? ''); r.writeHead(404).end() }
})
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
const s = await open({ url: `http://127.0.0.1:${(server.address() as { port: number }).port}${base}` })
await s.page.waitForSelector('.thing.at-clock', { timeout: 20000 }); await s.page.waitForTimeout(2500)
console.log('меню: файлов', files, 'МБ', (bytes / 1e6).toFixed(2))
await s.page.locator('.thing.at-clock .thing-name').click(); await s.page.waitForTimeout(2500)
await s.page.screenshot({ path: '.shots/pages.png' })
console.log('забег: файлов', files, 'МБ', (bytes / 1e6).toFixed(2), 'подсказка:', await s.page.locator('.hint.on').innerText().catch(() => 'нет'))
console.log('не нашлось:', [...new Set(miss)].join(', ') || 'всё нашлось'); console.log('ошибки:', [...new Set(s.errors)].slice(0, 8).join('\n') || 'нет')
await s.finish(); server.closeAllConnections(); server.close()
