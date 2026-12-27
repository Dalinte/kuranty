// Проверка 5: играем кусками, как человек, только мышь по точкам экрана и клавиши. Состояние игры не читаем, сохранение лежит в файле и переносится целиком.
//   WHO=qa5 SAVE=.shots/qa5.json ACT='click 683,400; wait 800; shot a; key Space; show; shot b' npm run shot -- --skip-build --size 1366x768 --wait 0 --steps tools/steps/qa5-play.ts
//   Действия: click x,y  move x,y  text <надпись кнопки>  key <клавиша>  wait мс  shot имя  film имя шаг_мс штук  show (ждать конца показа, печатает секунды)  read (что написано)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import type { Page } from 'playwright-core'

export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const save = process.env.SAVE ?? '.shots/qa5.json', fresh = !!process.env.FRESH
  await page.waitForSelector('.thing.at-clock', { timeout: 30000 })
  const data = !fresh && existsSync(save) ? (JSON.parse(readFileSync(save, 'utf8')) as Record<string, string>) : {}
  await page.evaluate((d) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]!) }, data)
  await page.reload(); await page.waitForSelector('.thing.at-clock', { timeout: 30000 }); await page.waitForTimeout(1200)
  /** Длину показа меряет сама страница: снимки посреди показа её не растягивают. */
  const timer = () => page.evaluate(`(() => { const w = window, playing = () => w.game.game.view.playing, begin = performance.now(); let on = 0; w.qaShow = null
    const tick = () => { const now = performance.now(); if (!on && playing()) on = now; if (on && !playing()) { w.qaShow = (now - on) / 1000; return } if (on || now - begin < 3000) requestAnimationFrame(tick) }; tick() })()`)
  const note = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.hint.on, .novelty')].filter((e) => e.checkVisibility({ opacityProperty: true })).map((e) => e.innerText.replace(/\s+/g, ' ')).join('\n   ')) as Promise<string>
  try {
    for (const raw of (process.env.ACT ?? 'shot start').split(';')) {
      const [verb, ...rest] = raw.trim().split(/\s+/), arg = rest.join(' '), at = () => arg.split(',').map(Number) as [number, number]
      if (!verb) continue
      if (verb === 'click') { await page.mouse.move(...at(), { steps: 5 }); await page.waitForTimeout(200); await page.mouse.click(...at()); await page.waitForTimeout(450) }
      else if (verb === 'move') { await page.mouse.move(...at(), { steps: 6 }); await page.waitForTimeout(500) }
      else if (verb === 'text') { await page.getByText(arg).last().click({ timeout: 5000 }); await page.waitForTimeout(500) }
      else if (verb === 'key') { await timer(); await page.keyboard.press(arg); await page.waitForTimeout(200) }
      else if (verb === 'wait') await page.waitForTimeout(Number(arg))
      else if (verb === 'shot') await shot('qa5-' + arg)
      else if (verb === 'read') console.log('  ', await note())
      else if (verb === 'film') { const [name, step, count] = rest; for (let i = 0; i < Number(count); i++) { await shot(`qa5-${name}-${i}`); await page.waitForTimeout(Number(step)) } }
      else if (verb === 'show') { await page.waitForFunction('!window.game.game.view.playing', undefined, { timeout: 60000 }); await page.waitForTimeout(50); console.log(`  показ ${await page.evaluate('window.qaShow?.toFixed(1)')} с`); await page.waitForTimeout(1000) }
      else throw new Error('Не знаю действия ' + verb)
    }
  } finally { writeFileSync(save, JSON.stringify(await page.evaluate(() => ({ ...localStorage })))) }
}
