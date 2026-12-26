// Полный текст справочника при открытом профиле.
import { writeFileSync } from 'node:fs'
import * as content from '../../src/content/index.ts'
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k
  const ids = (re: RegExp) => [...new Set(Object.entries(content).filter(([n, x]) => re.test(n) && x && typeof x === 'object').flatMap(([, x]) => Object.values(x as object)).map((x) => (x as { id?: string })?.id).filter(Boolean))]
  const seen = { buildings: ids(/building/i), gears: ids(/gear/i), signs: ids(/sign/i), hourRules: ids(/rule|hour/i) }; say('открываю', JSON.stringify(Object.entries(seen).map(([n, l]) => [n, l.length])), Object.keys(content).join(' '))
  await k.seasoned(`{ seen: ${JSON.stringify(seen)} }`); await k.text('Справочник'); await wait(900); await shot('start')
  let out = ''; const marks = await page.locator('.mark').count(); say('закладок', marks)
  for (let m = 0; m < marks; m++) {
    await page.locator('.mark').nth(m).click(); await wait(350)
    if (m) await shot('mark-' + m)
    const label = await page.locator('.mark').nth(m).innerText(); out += `\n## ${label}\n`
    out += await page.evaluate(`(async () => { const r = []; const n = document.querySelectorAll('.leaf').length; for (let i = 0; i < n; i++) { const l = document.querySelectorAll('.leaf')[i]; l.click(); await new Promise((f) => setTimeout(f, 12)); const b = document.querySelector('.book') ?? document.querySelector('.screen'); r.push((l.classList.contains('unknown') ? '? ' : '+ ') + (l.getAttribute('aria-label') ?? '') + ' :: ' + b.innerText.replace(/\\s*\\n+\\s*/g, ' | ')) } if (!n) r.push(document.querySelector('.screen').innerText); return r.join('\\n') })()`)
  }
  writeFileSync('.shots/qa1-book.txt', out); say('знаков', out.length)
}
