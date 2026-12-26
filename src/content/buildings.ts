import type { BuildingDef } from '../core/types.ts'
import { bakers } from './buildings-bakers.ts'
import { clockmakers } from './buildings-clockmakers.ts'
import { common } from './buildings-common.ts'
import { gardeners } from './buildings-gardeners.ts'
import { lunatics } from './buildings-lunatics.ts'
import { ringers } from './buildings-ringers.ts'
import { smugglers } from './buildings-smugglers.ts'
import { secondWave } from './wave.ts'

export const buildings: readonly BuildingDef[] = [...common, ...bakers, ...ringers, ...clockmakers, ...gardeners, ...(secondWave ? [...lunatics, ...smugglers] : [])]
