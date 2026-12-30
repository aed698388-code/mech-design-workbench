import { calculateBolt } from './bolts'
import { calculateGear } from './gears'
import type { WorkbenchState } from './params'
import { calculateBallScrew, calculateTrapezoidalScrew } from './screws'
import type { CalcResult, PartId } from './types'

export * from './types'
export * from './tables'
export * from './params'
export * from './format'
export { calculateGear } from './gears'
export { calculateBallScrew, calculateTrapezoidalScrew } from './screws'
export { calculateBolt, recommendSmallestBolt } from './bolts'

export function calculateActive(state: WorkbenchState): CalcResult {
  const id: PartId = state.partId
  if (id === 'spur-gear' || id === 'helical-gear' || id === 'bevel-gear') {
    return calculateGear(id, state.gears[id])
  }
  if (id === 'ball-screw') return calculateBallScrew(state.ball)
  if (id === 'trapezoidal-screw') return calculateTrapezoidalScrew(state.trapezoidal)
  return calculateBolt(id, state.bolts[id])
}

export function isGearPart(id: PartId): id is 'spur-gear' | 'helical-gear' | 'bevel-gear' {
  return id === 'spur-gear' || id === 'helical-gear' || id === 'bevel-gear'
}

export function isBoltPart(id: PartId): id is 'hex-bolt' | 'socket-cap' | 'countersunk' {
  return id === 'hex-bolt' || id === 'socket-cap' || id === 'countersunk'
}
