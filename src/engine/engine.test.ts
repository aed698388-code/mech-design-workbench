import { describe, expect, it } from 'vitest'
import { calculateBolt, recommendSmallestBolt } from './bolts'
import { calculateGear } from './gears'
import {
  calculateBearing,
  calculateBelt,
  calculateChain,
  calculateKey,
  calculateShaft,
  calculateSpring,
  calculateWorm,
} from './more'
import { keySection } from './moreTables'
import {
  DEFAULT_BALL,
  DEFAULT_BEARING,
  DEFAULT_BELT,
  DEFAULT_BEVEL,
  DEFAULT_BOLT,
  DEFAULT_CHAIN,
  DEFAULT_GEAR,
  DEFAULT_HELICAL,
  DEFAULT_KEY,
  DEFAULT_SHAFT,
  DEFAULT_SPRING,
  DEFAULT_TRAPEZOIDAL,
  DEFAULT_WORM,
} from './params'
import { calculateBallScrew, calculateTrapezoidalScrew } from './screws'
import {
  BALL_SCREW_SPECS,
  BOLT_GRADES,
  GEAR_MATERIALS,
  interpolateYfaYsa,
  KA_TABLE,
  lookupKA,
  METRIC_THREADS,
  MODULE_SERIES_I,
  TRAPEZOIDAL_SPECS,
  trapezoidalSpec,
} from './tables'

describe('standard tables', () => {
  it('KA matrix matches textbook 1.00–2.25 range', () => {
    expect(KA_TABLE).toHaveLength(4)
    expect(KA_TABLE[0][0]).toBe(1.0)
    expect(KA_TABLE[3][3]).toBe(2.25)
    expect(lookupKA(0, 1)).toBe(1.25)
    expect(lookupKA(2, 2)).toBe(1.75)
  })

  it('GB/T 1357 first series starts at 1 and includes common modules', () => {
    expect(MODULE_SERIES_I[0]).toBe(1)
    expect(MODULE_SERIES_I).toContain(3)
    expect(MODULE_SERIES_I).toContain(8)
  })

  it('interpolates YFa/YSa at tabulated and intermediate teeth', () => {
    const at20 = interpolateYfaYsa(20)
    expect(at20.yFa).toBeCloseTo(2.8, 5)
    expect(at20.ySa).toBeCloseTo(1.55, 5)
    const at21 = interpolateYfaYsa(21)
    expect(at21.yFa).toBeGreaterThan(2.72)
    expect(at21.yFa).toBeLessThan(2.8)
  })

  it('contains gear materials, ball screws, trapezoidal threads, bolt grades and coarse threads', () => {
    expect(GEAR_MATERIALS.length).toBeGreaterThanOrEqual(6)
    expect(BALL_SCREW_SPECS.map((s) => s.model)).toEqual(['1605', '2005', '2505', '2510', '3206', '3210', '4010'])
    expect(TRAPEZOIDAL_SPECS[0].designation).toBe('Tr16×4')
    expect(TRAPEZOIDAL_SPECS.at(-1)?.designation).toBe('Tr40×7')
    expect(BOLT_GRADES.map((g) => g.grade)).toContain('8.8')
    expect(BOLT_GRADES.map((g) => g.grade)).toContain('12.9')
    expect(METRIC_THREADS[0].d).toBe(4)
    expect(METRIC_THREADS.at(-1)?.d).toBe(36)
    expect(METRIC_THREADS.find((t) => t.d === 12)?.As).toBe(84.3)
  })

  it('computes GB/T 5796 Tr32×6 diameters', () => {
    const tr = trapezoidalSpec('Tr32×6')
    expect(tr.d2).toBeCloseTo(29, 6)
    expect(tr.H1).toBeCloseTo(3, 6)
    expect(tr.d3).toBeCloseTo(25, 6)
  })
})

describe('gear engine', () => {
  it('computes spur gear torque, geometry and a determinate check', () => {
    const r = calculateGear('spur-gear', DEFAULT_GEAR)
    const T1 = 9.55e6 * DEFAULT_GEAR.P / DEFAULT_GEAR.n1
    expect(r.drawing.d1).toBeCloseTo(DEFAULT_GEAR.m * DEFAULT_GEAR.z1, 6)
    expect(r.drawing.a).toBeCloseTo((DEFAULT_GEAR.m * (DEFAULT_GEAR.z1 + DEFAULT_GEAR.z2)) / 2, 6)
    expect(Number(r.specs.find((s) => s.key === 'T1')?.value)).toBeCloseTo(T1 / 1000, 1)
    expect(r.steps.some((s) => s.id === 'sigmaH')).toBe(true)
    expect(r.steps.some((s) => s.id === 'sigmaF1')).toBe(true)
    expect(typeof r.pass).toBe('boolean')
  })

  it('flags undercut when z1 is below z_min', () => {
    const r = calculateGear('spur-gear', { ...DEFAULT_GEAR, z1: 12, z2: 36 })
    expect(r.pass).toBe(false)
    expect(r.steps.find((s) => s.id === 'undercut')?.status).toBe('fail')
  })

  it('computes helical axial force and equivalent geometry', () => {
    const r = calculateGear('helical-gear', DEFAULT_HELICAL)
    const d1 = (DEFAULT_HELICAL.m * DEFAULT_HELICAL.z1) / Math.cos((DEFAULT_HELICAL.beta * Math.PI) / 180)
    expect(r.drawing.d1).toBeCloseTo(d1, 5)
    expect(Number(r.drawing.Fa)).toBeGreaterThan(0)
    expect(r.drawing.beta).toBe(12)
  })

  it('computes orthogonal bevel pitch cone angles', () => {
    const r = calculateGear('bevel-gear', DEFAULT_BEVEL)
    expect(Number(r.drawing.delta1) + Number(r.drawing.delta2)).toBeCloseTo(90, 5)
    expect(Number(r.drawing.R)).toBeGreaterThan(0)
  })
})

describe('screw engine', () => {
  it('computes ball screw helix, life, critical speed and buckling', () => {
    const r = calculateBallScrew(DEFAULT_BALL)
    expect(r.steps.map((s) => s.id)).toEqual(expect.arrayContaining(['psi', 'eta', 'T', 'life', 'nc', 'buckle']))
    expect(Number(r.drawing.d0)).toBe(32)
    expect(r.specs.find((s) => s.key === 'L10h')).toBeTruthy()
  })

  it('fails ball screw critical speed when rpm is excessive', () => {
    const r = calculateBallScrew({ ...DEFAULT_BALL, n: 20000, Lb: 800 })
    expect(r.steps.find((s) => s.id === 'nc')?.status).toBe('fail')
    expect(r.pass).toBe(false)
  })

  it('checks trapezoidal self-locking, wear and core strength', () => {
    const r = calculateTrapezoidalScrew(DEFAULT_TRAPEZOIDAL)
    expect(r.steps.map((s) => s.id)).toEqual(expect.arrayContaining(['lock', 'wear', 'strength', 'nc', 'buckle']))
    expect(r.drawing.designation).toBe('Tr32×6')
  })

  it('fails trapezoidal wear when load is extreme', () => {
    const r = calculateTrapezoidalScrew({ ...DEFAULT_TRAPEZOIDAL, F: 80000 })
    expect(r.pass).toBe(false)
  })
})

describe('bolt engine', () => {
  it('computes axial tightened-bolt equivalent stress and tightening torque', () => {
    const r = calculateBolt('hex-bolt', DEFAULT_BOLT)
    expect(r.steps.find((s) => s.id === 'sigma')?.formula).toContain('1.3')
    expect(r.steps.find((s) => s.id === 'T')?.formula).toContain('0.2')
    expect(Number(r.drawing.s)).toBe(18)
    expect(Number(r.drawing.k)).toBe(7.5)
  })

  it('computes transverse slip-prevention preload', () => {
    const r = calculateBolt('socket-cap', { ...DEFAULT_BOLT, loadCase: 'transverse' })
    expect(r.steps.find((s) => s.id === 'F0')?.formula).toContain('K_f')
    expect(Number(r.drawing.dk)).toBe(18)
  })

  it('recommends the smallest passing metric size', () => {
    const rec = recommendSmallestBolt(DEFAULT_BOLT)
    expect(rec).not.toBeNull()
    expect(rec!).toBeGreaterThanOrEqual(4)
    expect(rec!).toBeLessThanOrEqual(36)
    const small = calculateBolt('hex-bolt', { ...DEFAULT_BOLT, d: 6, F: 20000 })
    expect(small.pass).toBe(false)
  })

  it('uses GB/T 70.3 countersunk head dimensions', () => {
    const r = calculateBolt('countersunk', { ...DEFAULT_BOLT, d: 10 })
    expect(Number(r.drawing.dk)).toBe(20)
    expect(Number(r.drawing.k)).toBe(5.5)
  })
})

describe('shaft, bearing, key, belt, chain, worm and spring engines', () => {
  it('sizes a transmission shaft from torque, bending and torsion', () => {
    const r = calculateShaft(DEFAULT_SHAFT)
    expect(r.partId).toBe('shaft')
    expect(Number(r.drawing.dMin)).toBeGreaterThan(0)
    expect(r.steps.map((s) => s.id)).toEqual(expect.arrayContaining(['T', 'dmin', 'sigma', 'phi']))
    expect(r.pass).toBe(true)
    const thin = calculateShaft({ ...DEFAULT_SHAFT, d: 12 })
    expect(thin.pass).toBe(false)
  })

  it('checks deep-groove ball bearing life and static safety', () => {
    const r = calculateBearing(DEFAULT_BEARING)
    expect(r.drawing.model).toBe('6208')
    expect(Number(r.drawing.d)).toBe(40)
    expect(r.steps.map((s) => s.id)).toEqual(expect.arrayContaining(['P', 'life', 'static']))
    const overloaded = calculateBearing({ ...DEFAULT_BEARING, Fr: 20000, requiredHours: 20000 })
    expect(overloaded.pass).toBe(false)
  })

  it('selects a parallel key section from shaft diameter', () => {
    expect(keySection(35)).toEqual({ b: 10, h: 8 })
    const r = calculateKey(DEFAULT_KEY)
    expect(r.drawing.b).toBe(10)
    expect(Number(r.drawing.l)).toBe(40)
    expect(r.pass).toBe(true)
    const short = calculateKey({ ...DEFAULT_KEY, L: 18, P: 20 })
    expect(short.pass).toBe(false)
  })

  it('selects V-belt length, wrap angle and belt count', () => {
    const r = calculateBelt(DEFAULT_BELT)
    expect(r.drawing.type).toBe('A')
    expect(Number(r.drawing.Ld)).toBeGreaterThan(0)
    expect(Number(r.drawing.z)).toBeGreaterThanOrEqual(1)
    expect(r.steps.map((s) => s.id)).toEqual(expect.arrayContaining(['Pd', 'v', 'Ld', 'alpha', 'z']))
  })

  it('selects odd small-sprocket teeth and even chain links', () => {
    const r = calculateChain(DEFAULT_CHAIN)
    expect(Number(r.drawing.z1) % 2).toBe(1)
    expect(Number(r.drawing.Lp) % 2).toBe(0)
    expect(r.drawing.chain).toBe('12A')
    const fast = calculateChain({ ...DEFAULT_CHAIN, n1: 4000 })
    expect(fast.pass).toBe(false)
  })

  it('computes worm geometry, efficiency and strength checks', () => {
    const r = calculateWorm(DEFAULT_WORM)
    expect(Number(r.drawing.d1)).toBeCloseTo(DEFAULT_WORM.m * DEFAULT_WORM.q, 6)
    expect(Number(r.drawing.a)).toBeCloseTo((DEFAULT_WORM.m * (DEFAULT_WORM.q + DEFAULT_WORM.z2)) / 2, 6)
    expect(r.steps.map((s) => s.id)).toEqual(expect.arrayContaining(['geo', 'gamma', 'eta', 'sigmaH', 'sigmaF']))
    expect(r.pass).toBe(true)
  })

  it('checks compression spring index, shear stress and stability', () => {
    const r = calculateSpring(DEFAULT_SPRING)
    expect(Number(r.specs.find((s) => s.key === 'C')?.value)).toBeCloseTo(DEFAULT_SPRING.D / DEFAULT_SPRING.d, 2)
    expect(r.pass).toBe(true)
    const weak = calculateSpring({ ...DEFAULT_SPRING, d: 2, F: 800 })
    expect(weak.pass).toBe(false)
  })
})
