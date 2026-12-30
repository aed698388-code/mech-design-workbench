/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from 'vitest'
import { defaultState } from '../engine/params'
import { STORAGE_KEY, loadState, saveState } from './persist'

describe('workbench persistence', () => {
  afterEach(() => {
    localStorage.removeItem(STORAGE_KEY)
  })

  it('round-trips selected part and parameters', () => {
    const state = defaultState()
    state.partId = 'helical-gear'
    state.gears['helical-gear'].beta = 15
    saveState(state)
    const loaded = loadState()
    expect(loaded.partId).toBe('helical-gear')
    expect(loaded.gears['helical-gear'].beta).toBe(15)
  })

  it('keeps older saves and fills in newly added parts', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        partId: 'hex-bolt',
        bolts: { 'hex-bolt': { d: 16 } },
      }),
    )
    const loaded = loadState()
    expect(loaded.partId).toBe('hex-bolt')
    expect(loaded.bolts['hex-bolt'].d).toBe(16)
    expect(loaded.shaft.d).toBe(defaultState().shaft.d)
    expect(loaded.spring.mat).toBe(defaultState().spring.mat)
  })

  it('round-trips a newly added part', () => {
    const state = defaultState()
    state.partId = 'v-belt'
    state.belt.dd1 = 125
    saveState(state)
    const loaded = loadState()
    expect(loaded.partId).toBe('v-belt')
    expect(loaded.belt.dd1).toBe(125)
  })
})
