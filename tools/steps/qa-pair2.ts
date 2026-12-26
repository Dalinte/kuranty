// Вокзал на одном зерне: без мастера, витки идут на новые часы.
import { kit, type Shot } from './qa-kit.ts'
import { long } from './qa-long.ts'
export default (k: ReturnType<typeof kit>, shot: Shot) => long(k, shot, 'station', [], 150, { seed: 'вокзал-1', ids: ['lunatics', 'smugglers'], master: false, until: 9 })
