import { defaultState, type WorkbenchState } from '../engine/params'
import { PARTS, type PartId } from '../engine/types'

export const STORAGE_KEY = 'mech-design-workbench-v1'

function isPartId(value: unknown): value is PartId {
  return typeof value === 'string' && PARTS.some((part) => part.id === value)
}

export function loadState(): WorkbenchState {
  const fallback = defaultState()
  if (typeof localStorage === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<WorkbenchState>
    const merged: WorkbenchState = {
      ...fallback,
      ...parsed,
      partId: isPartId(parsed.partId) ? parsed.partId : fallback.partId,
      gears: {
        'spur-gear': { ...fallback.gears['spur-gear'], ...parsed.gears?.['spur-gear'] },
        'helical-gear': { ...fallback.gears['helical-gear'], ...parsed.gears?.['helical-gear'] },
        'bevel-gear': { ...fallback.gears['bevel-gear'], ...parsed.gears?.['bevel-gear'] },
      },
      ball: { ...fallback.ball, ...parsed.ball },
      trapezoidal: { ...fallback.trapezoidal, ...parsed.trapezoidal },
      bolts: {
        'hex-bolt': { ...fallback.bolts['hex-bolt'], ...parsed.bolts?.['hex-bolt'] },
        'socket-cap': { ...fallback.bolts['socket-cap'], ...parsed.bolts?.['socket-cap'] },
        countersunk: { ...fallback.bolts.countersunk, ...parsed.bolts?.countersunk },
      },
      shaft: { ...fallback.shaft, ...parsed.shaft },
      bearing: { ...fallback.bearing, ...parsed.bearing },
      key: { ...fallback.key, ...parsed.key },
      belt: { ...fallback.belt, ...parsed.belt },
      chain: { ...fallback.chain, ...parsed.chain },
      worm: { ...fallback.worm, ...parsed.worm },
      spring: { ...fallback.spring, ...parsed.spring },
      ui: { ...fallback.ui, ...parsed.ui },
    }
    return merged
  } catch {
    return fallback
  }
}

export function saveState(state: WorkbenchState): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Quota or private-mode failures should not break calculation.
  }
}

export function clearState(): void {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}
