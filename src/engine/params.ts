import type { PartId } from './types'
import type { SupportMode } from './tables'

export interface GearParams {
  P: number
  n1: number
  z1: number
  z2: number
  m: number
  beta: number
  phiD: number
  phiR: number
  haStar: number
  cStar: number
  alphaN: number
  accuracy: number
  KA: number
  SH: number
  SF: number
  mat1: string
  mat2: string
  life: 'infinite' | 'finite'
}

export interface BallScrewParams {
  model: string
  F: number
  n: number
  Lb: number
  support: SupportMode
  friction: number
  requiredHours: number
  KA: number
  safetyBuckle: number
}

export interface TrapezoidalParams {
  designation: string
  F: number
  n: number
  Lb: number
  nutHeight: number
  nutMat: string
  shaftMat: string
  support: SupportMode
  S: number
  KA: number
  requireSelfLock: boolean
}

export interface BoltParams {
  d: number
  grade: string
  loadCase: 'axial' | 'transverse'
  F: number
  FR: number
  F1Ratio: number
  stiffnessId: string
  S: number
  controlled: boolean
  Kf: number
  mu: number
  m: number
  z: number
  L: number
  KA: number
}

export interface ShaftParams {
  P: number
  n: number
  d: number
  L: number
  M: number
  mat: string
  keyways: number
  phiAllow: number
  KA: number
}

export interface BearingParams {
  model: string
  Fr: number
  Fa: number
  n: number
  requiredHours: number
  S0: number
  KA: number
}

export interface KeyParams {
  d: number
  L: number
  P: number
  n: number
  hub: string
  KA: number
}

export interface BeltParams {
  type: string
  P: number
  n1: number
  n2: number
  dd1: number
  a0: number
  KA: number
}

export interface ChainParams {
  chain: string
  P: number
  n1: number
  n2: number
  S: number
  KA: number
}

export interface WormParams {
  P: number
  n1: number
  z1: number
  z2: number
  m: number
  q: number
  mat: string
  KA: number
}

export interface SpringParams {
  F: number
  d: number
  D: number
  n: number
  H0: number
  mat: string
}

export type AnyParams = GearParams | BallScrewParams | TrapezoidalParams | BoltParams

export interface WorkbenchState {
  partId: PartId
  gears: Record<'spur-gear' | 'helical-gear' | 'bevel-gear', GearParams>
  ball: BallScrewParams
  trapezoidal: TrapezoidalParams
  bolts: Record<'hex-bolt' | 'socket-cap' | 'countersunk', BoltParams>
  shaft: ShaftParams
  bearing: BearingParams
  key: KeyParams
  belt: BeltParams
  chain: ChainParams
  worm: WormParams
  spring: SpringParams
  ui: {
    zoom: number
    showDims: boolean
    showCenterlines: boolean
    dockTab: 'steps' | 'specs' | 'notes'
    dockHeight: number
    kaPrime: number
    kaDriven: number
  }
}

export const DEFAULT_GEAR: GearParams = {
  P: 5.5,
  n1: 960,
  z1: 24,
  z2: 72,
  m: 3,
  beta: 0,
  phiD: 1.0,
  phiR: 0.3,
  haStar: 1,
  cStar: 0.25,
  alphaN: 20,
  accuracy: 7,
  KA: 1.25,
  SH: 1.05,
  SF: 1.3,
  mat1: '40cr-qt',
  mat2: 'steel45-qt',
  life: 'infinite',
}

export const DEFAULT_HELICAL: GearParams = {
  ...DEFAULT_GEAR,
  beta: 12,
  phiD: 1.0,
  z1: 22,
  z2: 67,
}

export const DEFAULT_BEVEL: GearParams = {
  ...DEFAULT_GEAR,
  P: 4,
  n1: 720,
  z1: 20,
  z2: 40,
  m: 4,
  beta: 0,
  phiR: 0.3,
  mat1: '40cr-qt',
  mat2: '40cr-qt',
}

export const DEFAULT_BALL: BallScrewParams = {
  model: '3210',
  F: 2200,
  n: 500,
  Lb: 420,
  support: 'fixed-simple',
  friction: 0.004,
  requiredHours: 8000,
  KA: 1.25,
  safetyBuckle: 3,
}

export const DEFAULT_TRAPEZOIDAL: TrapezoidalParams = {
  designation: 'Tr32×6',
  F: 6500,
  n: 40,
  Lb: 500,
  nutHeight: 48,
  nutMat: 'zcusn10p1',
  shaftMat: 'steel45',
  support: 'fixed-simple',
  S: 4,
  KA: 1.25,
  requireSelfLock: true,
}

export const DEFAULT_BOLT: BoltParams = {
  d: 12,
  grade: '8.8',
  loadCase: 'axial',
  F: 4200,
  FR: 1800,
  F1Ratio: 0.4,
  stiffnessId: 'metal',
  S: 1.5,
  controlled: true,
  Kf: 1.2,
  mu: 0.15,
  m: 1,
  z: 4,
  L: 50,
  KA: 1.0,
}

export const DEFAULT_SHAFT: ShaftParams = {
  P: 5.5,
  n: 960,
  d: 35,
  L: 180,
  M: 80,
  mat: 'steel45',
  keyways: 1,
  phiAllow: 0.5,
  KA: 1.25,
}

export const DEFAULT_BEARING: BearingParams = {
  model: '6208',
  Fr: 2800,
  Fa: 600,
  n: 960,
  requiredHours: 10000,
  S0: 1.2,
  KA: 1.25,
}

export const DEFAULT_KEY: KeyParams = {
  d: 35,
  L: 50,
  P: 5.5,
  n: 960,
  hub: 'steel-shock',
  KA: 1.25,
}

export const DEFAULT_BELT: BeltParams = {
  type: 'A',
  P: 4,
  n1: 1440,
  n2: 480,
  dd1: 100,
  a0: 450,
  KA: 1.2,
}

export const DEFAULT_CHAIN: ChainParams = {
  chain: '12A',
  P: 5.5,
  n1: 720,
  n2: 240,
  S: 6,
  KA: 1.25,
}

export const DEFAULT_WORM: WormParams = {
  P: 2.2,
  n1: 1440,
  z1: 2,
  z2: 40,
  m: 6.3,
  q: 10,
  mat: 'zcusn10p1',
  KA: 1.25,
}

export const DEFAULT_SPRING: SpringParams = {
  F: 420,
  d: 4,
  D: 28,
  n: 8,
  H0: 70,
  mat: '60si2mn',
}

export function defaultState(): WorkbenchState {
  return {
    partId: 'spur-gear',
    gears: {
      'spur-gear': { ...DEFAULT_GEAR },
      'helical-gear': { ...DEFAULT_HELICAL },
      'bevel-gear': { ...DEFAULT_BEVEL },
    },
    ball: { ...DEFAULT_BALL },
    trapezoidal: { ...DEFAULT_TRAPEZOIDAL },
    bolts: {
      'hex-bolt': { ...DEFAULT_BOLT },
      'socket-cap': { ...DEFAULT_BOLT, L: 40 },
      countersunk: { ...DEFAULT_BOLT, d: 10, L: 35 },
    },
    shaft: { ...DEFAULT_SHAFT },
    bearing: { ...DEFAULT_BEARING },
    key: { ...DEFAULT_KEY },
    belt: { ...DEFAULT_BELT },
    chain: { ...DEFAULT_CHAIN },
    worm: { ...DEFAULT_WORM },
    spring: { ...DEFAULT_SPRING },
    ui: {
      zoom: 1,
      showDims: true,
      showCenterlines: true,
      dockTab: 'steps',
      dockHeight: 280,
      kaPrime: 0,
      kaDriven: 1,
    },
  }
}
