// Модели не пришли: видит ли игрок сообщение.
import { kit, type Shot } from './qa-kit.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  const { page, wait, say } = k, url = page.url(); const asked: string[] = []
  page.on('request', (r) => { if (/glb|models/.test(r.url())) asked.push(r.url().split('/').pop()!) })
  await page.route(/\.glb|\/models\//, (r) => r.abort()); await page.goto(url, { waitUntil: 'commit' }); await wait(5000)
  say('просили', asked.join(' '), '| на экране', JSON.stringify(await page.evaluate('document.body.innerText.slice(0, 200)'))); await shot('stop')
}
