// Картинки зданий для карточек из самих моделей: public/ui/thumbs/<имя>.webp
import { mkdirSync, writeFileSync } from 'node:fs'
import { open } from './browser.ts'

const side = Number(process.argv[2] ?? 384)
const s = await open({ page: 'models.html?thumbs', size: [side, side] })
await s.page.waitForFunction('window.ready === true', undefined, { timeout: 60000 })
// Фонарь, зелень и корзина нужны только сцене.
const names = ((await s.page.evaluate('window.names')) as string[]).filter((n) => !['lamp', 'tree', 'bush', 'stone', 'basket'].includes(n))
mkdirSync('public/ui/thumbs', { recursive: true })
for (const name of names) {
  const url = (await s.page.evaluate((n) => window.thumb!(n), name)) as string
  writeFileSync(`public/ui/thumbs/${name}.webp`, Buffer.from(url.split(',')[1]!, 'base64'))
}
await s.finish()
console.log(`Готово: ${names.length} картинок по ${side} px`)
if (s.errors.length) console.log(s.errors.join('\n'))
