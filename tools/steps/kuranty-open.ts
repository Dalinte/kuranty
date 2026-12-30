// Открывает сохранения прежней версии «Курантов» новой сборкой: тот же забег на том же месте, рубины не потеряны, следующий ход принимается.
import { readdirSync, readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { kit } from './qa-kit.ts'
export default async (page: Page, shot: (name: string) => Promise<void>) => {
  const k = kit(page), { wait, get } = k, dir = process.env.SAVES!, files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
  if (files.length < 4) throw new Error('Сохранений мало: ' + files.length)
  let bad = 0
  for (const file of files) {
    const name = file.slice(0, -5), save = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')) as Record<string, string>, was = JSON.parse(save['kuranty.2.run']!).data, prof = JSON.parse(save['kuranty.2.profile']!).data
    await k.ready(); await page.evaluate((d) => { localStorage.clear(); for (const x in d) localStorage.setItem(x, d[x]!) }, save); await page.reload(); await k.ready(); await wait(900)
    await shot(`op-${name}-table`)
    for (let i = 0; i < 5 && await page.locator('.novelty').count(); i++) { console.log('   карточка на столе:', (await page.locator('.novelty').last().innerText()).replace(/\s+/g, ' ').slice(0, 90)); await page.keyboard.press('Space'); await wait(1300) }
    const table = (await page.evaluate('document.querySelector(".thing.at-clock")?.innerText ?? "нет часов"') as string).replace(/\s+/g, ' ')
    await page.locator('.thing.at-clock').first().click(); await wait(2200)
    const mark = 'JSON.stringify([v.run?.setup?.tower, v.run?.phase, v.run?.hour, v.run?.turn, v.run?.coins, v.run?.plan?.payment, v.run?.rings.flat().filter(Boolean).length])'
    const now = await get<string>(mark), then = JSON.stringify([was.setup.tower, was.phase, was.hour, was.turn, was.coins, was.plan?.payment, was.rings.flat().filter(Boolean).length])
    const money = await get<string>('JSON.stringify([v.profile.rubies, v.profile.wheels])')
    await shot(`op-${name}`)
    // Карточки и записки закрывает пробел, как у игрока.
    for (let i = 0; i < 5 && await page.locator('.novelty').count(); i++) { await page.keyboard.press('Space'); await wait(1200) }
    for (let i = 0; i < 6 && (await k.state()).choice; i++) { await page.evaluate(`(() => { const g = window.game.game, v = g.view; g.choose(0); if (v.tool) { const at = v.allowed[0]; at ? g.clickCell(at) : (g.drop(), g.choose(-1)) } })()`); await wait(1800) }
    for (let i = 0; i < 5 && await page.locator('.novelty').count(); i++) { await page.keyboard.press('Space'); await wait(1200) }
    const before = await k.state(), b = before.phase === 'build' ? await k.best() : null
    if (b) { await page.evaluate(`(() => { const g = window.game.game; g.pick(${b.offer}); g.clickCell({ ring: ${b.ring}, sector: ${b.sector} }) })()`); await wait(300) }
    await page.evaluate('window.game.game.launch()'); await wait(400); await page.evaluate('window.game.game.view.playing && window.game.game.launch()'); await k.idle(); await wait(700)
    const after = await k.state(), moved = after.rev > before.rev || after.phase !== before.phase
    const good = now === then && moved && !k.errors.length; if (!good) bad++
    console.log(good ? 'да ' : 'НЕТ', name, now === then ? 'тот же забег' : `ДРУГОЙ: ${now} вместо ${then}`, moved ? 'ход принят' : `ХОД НЕ ПРИНЯТ ${JSON.stringify(before)} ${JSON.stringify(after)}`, `| на столе: ${table} | рубины и колёса были ${JSON.stringify([prof.rubies, prof.wheels])}, стали ${money}`, k.errors.splice(0).join('; '))
  }
  console.log(bad ? `НЕ СОШЛОСЬ: ${bad}` : `все сохранения открылись: ${files.length}`)
}
