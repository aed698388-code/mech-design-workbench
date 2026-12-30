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
})
