// Выпускная сборка под адресом /kuranty/, как на GitHub Pages: все ли файлы находятся, начинается ли забег, сколько весит загрузка.
//   node tools/pages.ts
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { build } from 'vite'
import { open } from './browser.ts'
const T: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' }
const dir = '.shots/dist-pages'
await build({ logLevel: 'warn', build: { outDir: dir, emptyOutDir: true } })
const miss: string[] = []; let bytes = 0, files = 0
const server = createServer(async (q, r) => {
  const p = decodeURIComponent(new URL(q.url!, 'http://x').pathname)
  try { if (!p.startsWith('/kuranty/')) throw 0; const f = p.slice(9) || 'index.html', b = await readFile(join(dir, f)); bytes += b.length; files++; r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream' }).end(b) } catch { miss.push(p); r.writeHead(404).end() }
})
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
const s = await open({ url: `http://127.0.0.1:${(server.address() as { port: number }).port}/kuranty/` })
await s.page.waitForSelector('.thing.at-clock', { timeout: 20000 }); await s.page.waitForTimeout(2500)
console.log('меню: файлов', files, 'МБ', (bytes / 1e6).toFixed(2))
await s.page.locator('.thing.at-clock .thing-name').click(); await s.page.waitForTimeout(2500)
await s.page.screenshot({ path: '.shots/pages.png' })
console.log('забег: файлов', files, 'МБ', (bytes / 1e6).toFixed(2), 'подсказка:', await s.page.locator('.hint.on').innerText().catch(() => 'нет'))
console.log('не нашлось:', [...new Set(miss)].join(', ') || 'всё нашлось'); console.log('ошибки:', [...new Set(s.errors)].slice(0, 8).join('\n') || 'нет')
await s.finish(); server.closeAllConnections(); server.close()
