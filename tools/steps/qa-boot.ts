// Загрузка: заставка, пропавший файл, узкое окно, значок.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, url = page.url(); await page.setViewportSize({ width: 1366, height: 768 })
  const slow = async (r: import('playwright-core').Route) => { await new Promise((f) => setTimeout(f, 2500)); await r.continue().catch(() => {}) }
  await page.route('**/*.glb', slow); await page.goto(url, { waitUntil: 'commit' }); for (const t of [250, 900]) { await wait(t); await shot(`load-${t}`) } await k.ready(); await wait(600); await page.unroute('**/*.glb')
  for (const what of ['**/*.glb', '**/ui/table.webp', '**/assets/*.js']) { await page.route(what, (r) => r.abort()); await page.goto(url, { waitUntil: 'commit' }); await wait(5000); const name = what.replace(/\W+/g, ''); await shot('broken-' + name); say('без', what, JSON.stringify(await page.evaluate('document.body.innerText.slice(0, 260)'))); await page.unroute(what) }
  await page.goto(url); await k.ready(); await wait(1200)
  for (const [w, h] of [[1024, 700], [880, 700], [1366, 480]] as const) { await page.setViewportSize({ width: w, height: h }); await wait(500); await shot(`window-${w}x${h}`) }
  await page.setViewportSize({ width: 1366, height: 768 }); await wait(400); say('игра вернулась', await page.evaluate(`getComputedStyle(document.querySelector('#small')).display`))
  const icon = await page.evaluate(`document.querySelector('link[rel=icon]')?.href`) as string, res = await page.request.get(icon); say('значок', icon.split('/').pop(), res.status(), res.headers()['content-type']); await page.setViewportSize({ width: 256, height: 256 }); await page.goto(icon); await shot('icon')
}
