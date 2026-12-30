// Живая игра по одному действию: браузер открыт всё время, команды приходят из другой консоли. Так играет новичок, который решает по снимкам.
//   WHO=fresh /srv/projects/city-builder/tools/heavy node tools/live.ts start [--size 1366x768] [--skip-build] [--profile файл.json]   и оставить работать в фоне
//   node tools/live.ts click 683 690 | move x y | drag x1 y1 x2 y2 | key Space | wait 2000 | shot | film 6 900 | reload | stop
// После каждого действия печатает путь к снимку. film: столько кадров через столько миллисекунд, чтобы посмотреть показ. Само закрывается через 45 минут.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'

const { values: v, positionals: [what = 'shot', ...rest] } = parseArgs({ allowPositionals: true, options: { size: { type: 'string', default: '1366x768' }, 'skip-build': { type: 'boolean', default: false }, profile: { type: 'string' } } })
const dir = resolve('.shots/live-' + (process.env.WHO ?? 'main')), door = dir + '/port'
if (what !== 'start') {
  const r = await fetch(`http://127.0.0.1:${readFileSync(door, 'utf8')}/`, { method: 'POST', body: JSON.stringify([what, ...rest]) })
  console.log(await r.text())
} else {
  const { open } = await import('./browser.ts'), size = v.size.split('x').map(Number) as [number, number]
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
  const s = await open({ size, skipBuild: v['skip-build'] }), { page } = s
  if (v.profile) { const all = JSON.parse(readFileSync(v.profile, 'utf8')) as Record<string, string>; await page.evaluate((d) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]!) }, all); await page.reload() }
  let n = 0
  const shot = async () => { const path = `${dir}/${String(++n).padStart(3, '0')}.png`; await page.screenshot({ path }); return path }
  async function act([name, ...a]: string[]): Promise<string> {
    const [x = 0, y = 0, x2 = 0, y2 = 0] = a.map(Number)
    if (name === 'move') await page.mouse.move(x, y, { steps: 4 })
    else if (name === 'click') { await page.mouse.move(x, y, { steps: 4 }); await page.waitForTimeout(120); await page.mouse.click(x, y) }
    else if (name === 'drag') { await page.mouse.move(x, y, { steps: 3 }); await page.mouse.down(); await page.mouse.move(x2, y2, { steps: 24 }); await page.waitForTimeout(150); await page.mouse.up() }
    else if (name === 'key') await page.keyboard.press(a[0]!)
    else if (name === 'reload') await page.reload()
    else if (name === 'film') { const out: string[] = []; for (let i = 0; i < x; i++) { await page.waitForTimeout(y); out.push(await shot()) } return out.join('\n') }
    await page.waitForTimeout(name === 'wait' ? x : 700)
    return shot()
  }
  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (d) => { body += d }).on('end', () => {
      const list = JSON.parse(body) as string[]
      if (list[0] === 'stop') { res.end('закрыто'); void finish(); return }
      act(list).then((t) => res.end(t + (s.errors.length ? '\nЗамечания браузера: ' + [...new Set(s.errors)].slice(-3).join(' | ') : '')), (e) => res.end('Не вышло: ' + String(e).split('\n')[0]))
    })
  })
  const finish = async () => { server.close(); await s.finish(); process.exit(0) }
  setTimeout(() => void finish(), 45 * 60000)
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  const at = server.address(); writeFileSync(door, String(typeof at === 'object' && at ? at.port : 0))
  console.log('игра открыта,', await shot())
}
