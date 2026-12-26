// Вокзал на одном зерне: мастер на лишние витки.
import { kit, type Shot } from './qa-kit.ts'
import { long } from './qa-long.ts'
export default (k: ReturnType<typeof kit>, shot: Shot) => long(k, shot, 'station', [], 150, { seed: 'вокзал-2', ids: ['lunatics', 'smugglers'], master: true, until: 9 })
