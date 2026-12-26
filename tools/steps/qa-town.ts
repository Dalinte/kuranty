// Ратуша: алхимики и звонари или что задано, до победы или поражения.
import { kit, type Shot } from './qa-kit.ts'
import { run } from './qa-second.ts'
export default async (k: ReturnType<typeof kit>, shot: Shot) => {
  await k.seasoned(`{ wheels: ['mainspring', 'gardeners', 'townhall', 'copperbox', 'fairground', 'minute', 'signs', 'lunatics'] }`)
  await k.page.evaluate(`window.game.game.newRun({ tower: 'townhall', hand: 'hour', guilds: ['gardeners', 'ringers'], step: 0, seed: 'qa1' })`); await k.page.evaluate(`document.querySelectorAll('.screen').forEach((s) => s.remove())`)
  await run(k, shot, 'run', 34)
}
