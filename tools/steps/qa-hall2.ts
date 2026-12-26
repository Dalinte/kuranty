// Полная ратуша обычным игроком: садовники и часовщики, колёс куплено немного.
import { kit, type Shot } from './qa-kit.ts'
import { long } from './qa-long.ts'
export default (k: ReturnType<typeof kit>, shot: Shot) => long(k, shot, 'Ратуша', ['Садовники', 'Часовщики'], 170, { tag: 'hall2', wheels: ['mainspring', 'gardeners', 'clockmakers', 'townhall', 'copperbox', 'silverbox', 'minute'] })
