// Экраны вокруг забега: настройки, верстак с выбором гильдий, пауза посреди раунда, вопросы и карточка проигрыша.
//   WHO=lead npm run shot -- --size 1366x768 --steps tools/steps/menus.ts        ONLY=pause,bench: только эти
import type { Page } from 'playwright-core'
import { buyWheel } from '../../src/core/profile.ts'
import { before } from './path.ts'

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  page.setDefaultTimeout(8000)
  const wait = (ms: number) => page.waitForTimeout(ms), only = (process.env.ONLY ?? 'settings,bench,pause,failed').split(','), size = page.viewportSize()!.width
  const open = async (level: number, wheels: string[] = [], over = '{}') => {
    let p = before(level)
    for (const id of wheels) p = buyWheel({ ...p, rubies: p.rubies + 40 }, id as never)
    await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
    await page.evaluate(([data, more]) => { localStorage.clear(); localStorage.setItem('kuranty.settings', '{"speed":2,"labels":true}'); localStorage.setItem('kuranty.2.profile', JSON.stringify({ v: 1, data: { ...data, ...JSON.parse(more!) } })) }, [p, over] as const)
    await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await wait(900)
  }
  /** Что вылезло за рамку коробки: ползунки и кнопки однажды торчали справа. */
  const spill = (box: string) => page.evaluate(`(() => { const b = document.querySelector('${box}'); if (!b) return 'нет ' + '${box}'; const r = b.getBoundingClientRect(); return [...b.querySelectorAll('*')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.right > r.right - 4 || x.left < r.left + 4 || x.bottom > r.bottom + 2) }).map((e) => e.className || e.tagName).join(', ') || 'всё внутри' })()`)
  const read = async () => { for (let i = 0; i < 3 && await page.locator('.novelty:not(:has(.failed))').last().isVisible().catch(() => false); i++) { await wait(600); await page.keyboard.press('Space'); await wait(1100) } }
  if (only.includes('settings')) {
    await open(2); await page.locator('.thing.at-metronome .plate').first().click(); await wait(500)
    await shot(`menus-settings-${size}`); console.log('настройки:', await spill('.pause-box'))
  }
  if (only.includes('bench')) {
    await open(4, ['gardeners', 'minute'])
    await read(); await page.click('.thing.at-clock'); await wait(1200); await shot(`menus-bench-card-${size}`); await read()
    await shot(`menus-bench-0-${size}`); console.log('кнопка до выбора погашена:', await page.locator('.order .brass').isDisabled())
    await page.locator('.guild').nth(0).click(); await wait(700); await page.locator('.guild').nth(2).click(); await wait(700); await page.mouse.move(5, 5); await wait(300)
    await shot(`menus-bench-2-${size}`); console.log('после выбора погашена:', await page.locator('.order .brass').isDisabled())
  }
  if (only.includes('pause') || only.includes('failed')) {
    await open(3); await read(); await page.click('.thing.at-clock'); await wait(1500)
    if (await page.locator('.order .brass').isVisible().catch(() => false)) { await page.locator('.order .brass').click(); await wait(1200) }
    await wait(1800); await read()
    const go = async () => { await page.evaluate('window.game.game.pick(0)'); await page.evaluate('(() => { const g = window.game.game; g.clickCell(g.view.allowed[0]) })()'); await wait(200); await page.evaluate('window.game.game.launch()'); await wait(700)
      // Поставлены не все здания: первый раз ключ переспрашивает и полсекунды не слушает второго нажатия.
      await page.evaluate('window.game.game.view.playing || window.game.game.launch()'); await wait(300); await page.evaluate('window.game.game.view.playing && window.game.game.launch()'); await wait(900); await read() }
    await go()
    if (only.includes('pause')) {
      await page.keyboard.press('Escape'); await wait(600); await shot(`menus-pause-${size}`); console.log('пауза:', await spill('.pause-box'))
      await page.getByRole('button', { name: 'Начать с первого раунда' }).click(); await wait(400); await shot(`menus-ask-${size}`)
      await page.getByRole('button', { name: 'Нет' }).click(); await wait(300)
      const was = await page.evaluate('JSON.stringify(window.game.game.view.run.offers)')
      await page.getByRole('button', { name: 'Начать с первого хода' }).click(); await wait(900)
      console.log('ход после повтора:', await page.evaluate('window.game.game.view.run.turn'), 'поднос другой:', was !== await page.evaluate('JSON.stringify(window.game.game.view.run.offers)'))
    }
    if (only.includes('failed')) {
      await page.evaluate(`(() => { const s = JSON.parse(localStorage.getItem('kuranty.2.run')); s.data.plan.payment = 1e6; localStorage.setItem('kuranty.2.run', JSON.stringify(s)) })()`)
      await page.reload(); await page.waitForSelector('.thing.at-clock'); await wait(900); await page.click('.thing.at-clock'); await wait(1200); await read()
      for (let i = 0; i < 3 && !(await page.locator('.novelty-card.failed').isVisible().catch(() => false)); i++) await go()
      await wait(1000); await shot(`menus-failed-${size}`)
    }
  }
}
