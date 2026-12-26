// Астрономические часы с алхимиками и призраками.
import { kit, type Shot } from './qa-kit.ts'
import { long } from './qa-long.ts'
export default (k: ReturnType<typeof kit>, shot: Shot) => long(k, shot, 'Астрономические', ['Алхимики', 'Призраки'])
