// Верстак сбора забега: три профиля и три размера, выбор мышью, что выбрано и что закрыто.
import { wheels } from '../../src/content/index.ts'
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, tips = () => page.evaluate(`document.querySelector('.tips')?.innerText ?? ''`), order = () => page.evaluate(`document.querySelector('.order, .setup, .bench')?.innerText ?? ''`)
  const everything = `{ rubies: 5, wheels: ${JSON.stringify(wheels.map((w) => w.id))}, wins: { kitchen: 2, townhall: 1 } }`
  for (const [name, over] of [['three', `{ rubies: 2, wheels: ['mainspring', 'gardeners'], runs: 1, wins: { kitchen: 0 } }`], ['all', everything]] as const) {
    await page.setViewportSize({ width: 1366, height: 768 }); await k.seasoned(over); await k.click('.thing.at-clock .thing-name'); await wait(1500)
    for (const [w, h] of [[1366, 768], [1920, 1080], [2560, 1440]] as const) { await page.setViewportSize({ width: w, height: h }); await wait(500); await shot(`${name}-${w}`)
      say(name, w, 'за краем или закрыто', JSON.stringify(await page.evaluate(`[...document.querySelectorAll('.pick, .brass, .link')].filter((e) => e.checkVisibility()).map((e) => { const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, t = document.elementFromPoint(x, y); return (b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight ? 'край ' : '') + (t && e.contains(t) ? '' : 'под ' + (t?.className || t?.tagName)) + ((b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight || !(t && e.contains(t))) ? ': ' + e.className + ' ' + (e.innerText || e.dataset.id) : '') }).filter(Boolean)`)).slice(0, 700)) }
    await page.setViewportSize({ width: 1366, height: 768 }); await wait(500); say(name, 'лист', JSON.stringify(await order()))
    for (const css of ['.pick.more', '.pick.guild:not(.on)', '.pick.tower:not(.on)', '.pick.hand:not(.on)', '.pick.step']) { const a = await k.at(css); if (!a) continue; await page.mouse.move(a.x, a.y, { steps: 3 }); await wait(300); say('ТИП', css, JSON.stringify(await tips())); if (css.includes('guild')) await shot(`${name}-hover`) }
    await k.click('.pick.guild:not(.on)'); await wait(250); await shot(`${name}-moving`); await wait(700); await shot(`${name}-picked`); say('третья печать: выбраны', JSON.stringify(await page.evaluate(`[...document.querySelectorAll('.pick.on')].map((e) => e.dataset.id)`)))
    await k.click('.pick.guild.on'); await wait(700); say('снял одну: ', JSON.stringify(await order()).slice(-160)); await k.click('.brass'); await wait(400); say('завёл с одной гильдией?', (await k.state()).phase); await shot(`${name}-one`)
    await k.click('.pick.guild:not(.on)'); await wait(700)
    if (name === 'all') { for (const css of ['.pick.tower[data-id=astro]', '.pick.hand[data-id=reverse]', '.pick.layout:not(.on)', '.pick.step']) { say(css, await k.click(css)); await wait(800) } await shot('all-chosen'); say('лист', JSON.stringify(await order())) }
    await k.text('Завести часы'); await wait(1600); say('забег пошёл', JSON.stringify(await k.get('({ t: v.run?.setup.tower, h: v.run?.setup.hand, g: v.run?.setup.guilds, s: v.run?.setup.step })')))
  }
}
