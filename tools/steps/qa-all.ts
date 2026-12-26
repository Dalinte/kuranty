// Несколько проверок сразу, каждая в своём профиле и в своей вкладке: MORE=second,tips npm run shot -- --steps tools/steps/qa-all.ts
import type { Page } from 'playwright-core'
import { kit, type Shot } from './qa-kit.ts'
export default async (page: Page, _: Shot) => {
  const names = (process.env.MORE ?? 'second,tips,book,undo,reload,screens,town').split(','), url = page.url(), size = page.viewportSize()!
  await page.goto('about:blank')
  // Не больше трёх вкладок сразу: проверке отведено четыре потока.
  const one = async (name: string) => {
    const t = Date.now(), p = await page.context().browser()!.newPage({ viewport: size })
    const shot: Shot = async (n) => { await p.screenshot({ path: `.shots/${process.env.TAG ?? 'qa2'}-${name}-${n}.png` }) }
    p.on('console', (m) => { if (m.type() === 'error') console.log(name, 'КОНСОЛЬ', m.text()) })
    const k = kit(p)
    k.say = (...a: unknown[]) => console.log(name, '·', ...a)
    try { await p.goto(url); await k.ready(); await (await import(`./qa-${name}.ts`)).default(k, shot) } catch (e) { console.log(name, 'СБОЙ', String(e).slice(0, 400)); await shot('fail').catch(() => {}) }
    await p.close(); console.log(name, 'ошибки страницы:', k.errors.length ? k.errors : 'нет', `${Math.round((Date.now() - t) / 1000)} с`)
  }
  const line = async () => { for (let n; (n = names.shift()); ) await one(n) }
  await Promise.all([line(), line(), line()])
}
