// То же, но кольцо игрок не поворачивает: узнает ли он об улучшении, обновлении и соседях?
import { kit, type Shot } from './qa-kit.ts'
import { first } from './qa-turned.ts'
export default (k: ReturnType<typeof kit>, shot: Shot) => first(k, shot, false)
