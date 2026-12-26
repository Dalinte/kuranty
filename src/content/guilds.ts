import type { GuildDef } from '../core/types.ts'
import { secondWave } from './wave.ts'

const second: readonly GuildDef[] = [
  { id: 'lunatics', name: 'Лунатики', starter: 'moonhouse', colors: { main: '#2F3768', accent: '#F6DE84' },
    text: 'Днём копят, а [[ночь|ночью]], на левой половине циферблата, тратят всё сразу.' },
  { id: 'smugglers', name: 'Контрабандисты', starter: 'burrow', colors: { main: '#A8772F', accent: '#9E2440' },
    text: 'Любят пустые улицы: пустой участок у них дороже занятого.' },
]

export const guilds: readonly GuildDef[] = [
  { id: 'bakers', name: 'Пекари', starter: 'field', colors: { main: '#C2452D', accent: '#F2C14E' },
    text: 'Ведут товар длинной цепочкой: зерно, мука, хлеб, пирог. С каждой ступенью он дорожает.' },
  { id: 'ringers', name: 'Звонари', starter: 'belfry', colors: { main: '#7A4E9E', accent: '#D08A3C' },
    text: 'Поднимают [[звон]] и [[запуск|запускают]] здания ещё раз.' },
  { id: 'clockmakers', name: 'Часовщики', starter: 'metronome', colors: { main: '#1F8A84', accent: '#E3B24A' },
    text: 'Управляют стрелкой: задерживают её, отводят назад и перебрасывают через секторы.' },
  { id: 'gardeners', name: 'Садовники', starter: 'bed', colors: { main: '#6FA53A', accent: '#F29BB2' },
    text: 'Сажают сады. Сады [[рост|растут]] каждый полдень и к концу забега обгоняют всех.' },
  ...(secondWave ? second : []),
]
