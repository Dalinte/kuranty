// Полная ратуша обычным игроком: пекари и звонари, колёс куплено немного.
import { kit, type Shot } from './qa-kit.ts'
import { long } from './qa-long.ts'
export default (k: ReturnType<typeof kit>, shot: Shot) => long(k, shot, 'Ратуша', ['Пекари', 'Звонари'], 170, { tag: 'hall1', wheels: ['mainspring', 'gardeners', 'townhall', 'copperbox', 'fairground'] })
