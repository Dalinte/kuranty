// Собирает игру, раздаёт её из памяти процесса и открывает в Chromium без окна, на видеокарте.
// Сервер живёт только пока идёт проверка: после finish() не остаётся ни порта, ни процесса.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, readdirSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { homedir } from 'node:os'
import { build } from 'vite'
import { chromium, type Page } from 'playwright-core'

const TYPES: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wasm': 'application/wasm',
}

function chrome(): string {
  const root = join(homedir(), '.cache/ms-playwright')
  const dir = readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().at(-1)
  const path = dir && join(root, dir, 'chrome-linux64/chrome')
  if (!path || !existsSync(path)) throw new Error('Не нашёл Chromium в ~/.cache/ms-playwright')
  return path
}

/** У каждого исполнителя своя сборка: WHO=ui npm run shot … Иначе две проверки сразу затрут друг другу файлы. */
const DIST = '.shots/dist-' + (process.env.WHO ?? 'main')

export interface Session { page: Page; url: string; errors: string[]; finish(): Promise<void> }

export async function open(o: { page?: string; size?: [number, number]; skipBuild?: boolean; url?: string; mode?: string; keepProfile?: string } = {}): Promise<Session> {
  let base = o.url, close = async () => {}
  if (!base) {
    if (!o.skipBuild || !existsSync(DIST)) await build({ logLevel: 'warn', mode: o.mode ?? 'work', build: { outDir: DIST, emptyOutDir: true } })
    const server = createServer(async (req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url!, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'
      try {
        const body = await readFile(join(DIST, path))
        res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body)
      } catch { res.writeHead(404).end() }
    })
    await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
    const address = server.address()
    base = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}/`
    close = () => new Promise<void>((ok) => { server.closeAllConnections(); server.close(() => ok()) })
  }
  const browser = await chromium.launch({
    executablePath: chrome(),
    args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=gl-egl', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
  })
  const [width, height] = o.size ?? [1920, 1080]
  const page = await browser.newPage({ viewport: { width, height } })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push('Ошибка: ' + e.message))
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()) })
  page.on('requestfailed', (r) => errors.push('Не загрузилось: ' + r.url()))
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ': ' + r.url()) })
  await page.goto(base + (o.page ?? ''), { waitUntil: 'load' })
  return { page, url: base, errors, async finish() { await browser.close(); await close() } }
}
