// То же, но записку в меню игрок не закрывает: придут ли следующие?
import { kit, type Shot } from './qa-kit.ts'
import { second } from './qa-queue.ts'
export default (k: ReturnType<typeof kit>, shot: Shot) => second(k, shot, false)
