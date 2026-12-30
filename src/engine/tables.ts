import { lerp } from './format'

/** 濮良贵《机械设计》第十版 工况系数 KA：原动机 × 工作机载荷特性 */
export const KA_PRIME_MOVERS = ['均匀平稳', '轻微冲击', '中等冲击', '严重冲击'] as const
export const KA_DRIVEN_MACHINES = ['均匀平稳', '轻微冲击', '中等冲击', '严重冲击'] as const

export const KA_TABLE: number[][] = [
  [1.0, 1.25, 1.5, 1.75],
  [1.1, 1.35, 1.6, 1.85],
  [1.25, 1.5, 1.75, 2.0],
  [1.5, 1.75, 2.0, 2.25],
]

export const KA_PRIME_EXAMPLES = [
  '电动机、汽轮机、燃气轮机',
  '电动机（频繁启动）、多缸内燃机',
  '单缸内燃机',
  '单缸内燃机（非弹性联接）',
]

export const KA_DRIVEN_EXAMPLES = [
  '发电机、带式/板式输送机、螺旋输送机、轻型升降机',
  '离心泵、机床进给、通风机、轻型离心机',
  '搅拌机、重型输送机、木工机床、往复泵',
  '破碎机、冲床、剪床、钻机、轧机',
]

/** GB/T 1357 渐开线圆柱齿轮模数 第 I 系列 */
export const MODULE_SERIES_I = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50]

/** GB/T 1357 第 II 系列 */
export const MODULE_SERIES_II = [1.125, 1.375, 1.75, 2.25, 2.75, 3.5, 4.5, 5.5, 7, 9, 11, 14, 18, 22, 28, 36, 45]

export interface GearMaterial {
  id: string
  name: string
  heat: string
  hardness: string
  sigmaHlim: number
  sigmaFlim: number
  E: number
  nu: number
}

/** 常用齿轮材料接触/弯曲疲劳极限（教材图线中值，单位 MPa） */
export const GEAR_MATERIALS: GearMaterial[] = [
  { id: 'steel45-qt', name: '45钢', heat: '调质', hardness: '217–255 HBW', sigmaHlim: 580, sigmaFlim: 220, E: 2.06e5, nu: 0.3 },
  { id: '40cr-qt', name: '40Cr', heat: '调质', hardness: '241–286 HBW', sigmaHlim: 700, sigmaFlim: 280, E: 2.06e5, nu: 0.3 },
  { id: '42crmo-qt', name: '42CrMo', heat: '调质', hardness: '255–302 HBW', sigmaHlim: 730, sigmaFlim: 300, E: 2.06e5, nu: 0.3 },
  { id: '20crmnti-c', name: '20CrMnTi', heat: '渗碳淬火', hardness: '56–62 HRC', sigmaHlim: 1500, sigmaFlim: 450, E: 2.06e5, nu: 0.3 },
  { id: '38crmoal-n', name: '38CrMoAl', heat: '氮化', hardness: '>850 HV', sigmaHlim: 1100, sigmaFlim: 400, E: 2.06e5, nu: 0.3 },
  { id: 'ht250', name: 'HT250', heat: '灰铸铁', hardness: '170–241 HBW', sigmaHlim: 350, sigmaFlim: 85, E: 1.18e5, nu: 0.25 },
  { id: 'qt500', name: 'QT500-7', heat: '球墨铸铁', hardness: '170–230 HBW', sigmaHlim: 490, sigmaFlim: 180, E: 1.73e5, nu: 0.28 },
]

export function gearMaterial(id: string): GearMaterial {
  const found = GEAR_MATERIALS.find((m) => m.id === id)
  if (!found) throw new Error(`未知齿轮材料: ${id}`)
  return found
}

/** αn=20°、ha*=1、c*=0.25 外齿轮齿形系数与应力修正系数（教材表） */
export const YFA_YSA_TABLE: { z: number; yFa: number; ySa: number }[] = [
  { z: 12, yFa: 3.47, ySa: 1.44 },
  { z: 14, yFa: 3.22, ySa: 1.47 },
  { z: 16, yFa: 3.03, ySa: 1.5 },
  { z: 17, yFa: 2.97, ySa: 1.52 },
  { z: 18, yFa: 2.91, ySa: 1.53 },
  { z: 19, yFa: 2.85, ySa: 1.54 },
  { z: 20, yFa: 2.8, ySa: 1.55 },
  { z: 22, yFa: 2.72, ySa: 1.57 },
  { z: 24, yFa: 2.65, ySa: 1.58 },
  { z: 25, yFa: 2.62, ySa: 1.59 },
  { z: 26, yFa: 2.6, ySa: 1.595 },
  { z: 28, yFa: 2.55, ySa: 1.61 },
  { z: 30, yFa: 2.52, ySa: 1.625 },
  { z: 35, yFa: 2.45, ySa: 1.65 },
  { z: 40, yFa: 2.4, ySa: 1.67 },
  { z: 45, yFa: 2.35, ySa: 1.68 },
  { z: 50, yFa: 2.32, ySa: 1.7 },
  { z: 60, yFa: 2.28, ySa: 1.73 },
  { z: 70, yFa: 2.24, ySa: 1.75 },
  { z: 80, yFa: 2.22, ySa: 1.77 },
  { z: 90, yFa: 2.2, ySa: 1.78 },
  { z: 100, yFa: 2.18, ySa: 1.79 },
  { z: 150, yFa: 2.14, ySa: 1.83 },
  { z: 200, yFa: 2.12, ySa: 1.865 },
  { z: 400, yFa: 2.06, ySa: 1.97 },
]

export function interpolateYfaYsa(z: number): { yFa: number; ySa: number } {
  const table = YFA_YSA_TABLE
  if (z <= table[0].z) return { yFa: table[0].yFa, ySa: table[0].ySa }
  const last = table[table.length - 1]
  if (z >= last.z) return { yFa: last.yFa, ySa: last.ySa }
  for (let i = 0; i < table.length - 1; i += 1) {
    const a = table[i]
    const b = table[i + 1]
    if (z >= a.z && z <= b.z) {
      const t = (z - a.z) / (b.z - a.z)
      return { yFa: lerp(a.yFa, b.yFa, t), ySa: lerp(a.ySa, b.ySa, t) }
    }
  }
  return { yFa: last.yFa, ySa: last.ySa }
}

export interface BallScrewSpec {
  model: string
  d0: number
  Ph: number
  Dw: number
  d2: number
  Ca: number
  C0a: number
}

/** 常用内循环/端块式滚珠丝杠典型参数（教学用样本值，单位 mm / kN） */
export const BALL_SCREW_SPECS: BallScrewSpec[] = [
  { model: '1605', d0: 16, Ph: 5, Dw: 3.175, d2: 12.9, Ca: 8.6, C0a: 14.8 },
  { model: '2005', d0: 20, Ph: 5, Dw: 3.175, d2: 16.9, Ca: 11.4, C0a: 21.2 },
  { model: '2505', d0: 25, Ph: 5, Dw: 3.175, d2: 21.9, Ca: 13.9, C0a: 28.6 },
  { model: '2510', d0: 25, Ph: 10, Dw: 4.763, d2: 20.5, Ca: 22.4, C0a: 37.5 },
  { model: '3206', d0: 32, Ph: 6, Dw: 3.969, d2: 27.8, Ca: 18.8, C0a: 39.4 },
  { model: '3210', d0: 32, Ph: 10, Dw: 6.35, d2: 25.9, Ca: 32.5, C0a: 59.0 },
  { model: '4010', d0: 40, Ph: 10, Dw: 6.35, d2: 33.9, Ca: 39.2, C0a: 76.5 },
]

export function ballScrewSpec(model: string): BallScrewSpec {
  const found = BALL_SCREW_SPECS.find((s) => s.model === model)
  if (!found) throw new Error(`未知滚珠丝杠型号: ${model}`)
  return found
}

export type SupportMode = 'fixed-free' | 'fixed-simple' | 'simple-simple' | 'fixed-fixed'

export const SUPPORT_MODES: {
  id: SupportMode
  name: string
  fk: number
  fn: number
  mu: number
}[] = [
  { id: 'fixed-free', name: '一端固定、一端自由', fk: 0.25, fn: 3.4, mu: 2.0 },
  { id: 'simple-simple', name: '两端游动支承', fk: 1.0, fn: 9.7, mu: 1.0 },
  { id: 'fixed-simple', name: '一端固定、一端游动', fk: 2.0, fn: 15.1, mu: 0.7 },
  { id: 'fixed-fixed', name: '两端固定', fk: 4.0, fn: 21.9, mu: 0.5 },
]

export function supportMode(id: SupportMode) {
  const found = SUPPORT_MODES.find((s) => s.id === id)
  if (!found) throw new Error(`未知支承方式: ${id}`)
  return found
}

export interface TrapezoidalSpec {
  designation: string
  d: number
  P: number
  d2: number
  d3: number
  D4: number
  D1: number
  H1: number
  ac: number
}

function acForPitch(P: number): number {
  if (P <= 1.5) return 0.15
  if (P <= 5) return 0.25
  return 0.5
}

function makeTrapezoidal(d: number, P: number): TrapezoidalSpec {
  const ac = acForPitch(P)
  const H1 = 0.5 * P
  const h3 = H1 + ac
  return {
    designation: `Tr${d}×${P}`,
    d,
    P,
    d2: d - 0.5 * P,
    d3: d - 2 * h3,
    D4: d + 2 * ac,
    D1: d - P,
    H1,
    ac,
  }
}

/** GB/T 5796 梯形螺纹 Tr16×4–Tr40×7 */
export const TRAPEZOIDAL_SPECS: TrapezoidalSpec[] = [
  makeTrapezoidal(16, 4),
  makeTrapezoidal(20, 4),
  makeTrapezoidal(24, 5),
  makeTrapezoidal(28, 5),
  makeTrapezoidal(32, 6),
  makeTrapezoidal(36, 6),
  makeTrapezoidal(40, 7),
]

export function trapezoidalSpec(designation: string): TrapezoidalSpec {
  const found = TRAPEZOIDAL_SPECS.find((s) => s.designation === designation)
  if (!found) throw new Error(`未知梯形螺纹: ${designation}`)
  return found
}

export interface NutMaterial {
  id: string
  name: string
  pAllow: number
  friction: number
}

export const NUT_MATERIALS: NutMaterial[] = [
  { id: 'zcusn10p1', name: 'ZCuSn10P1 锡青铜', pAllow: 11, friction: 0.09 },
  { id: 'zcual10fe3', name: 'ZCuAl10Fe3 铝青铜', pAllow: 15, friction: 0.1 },
  { id: 'ht200', name: 'HT200 灰铸铁', pAllow: 5, friction: 0.12 },
  { id: 'steel-steel', name: '淬火钢–钢（低速）', pAllow: 7.5, friction: 0.13 },
]

export function nutMaterial(id: string): NutMaterial {
  const found = NUT_MATERIALS.find((m) => m.id === id)
  if (!found) throw new Error(`未知螺母材料: ${id}`)
  return found
}

export interface ScrewShaftMaterial {
  id: string
  name: string
  sigmaS: number
}

export const SCREW_SHAFT_MATERIALS: ScrewShaftMaterial[] = [
  { id: 'steel45', name: '45钢 正火/调质', sigmaS: 355 },
  { id: '40cr', name: '40Cr 调质', sigmaS: 540 },
  { id: 't10', name: 'T10 淬火', sigmaS: 700 },
]

export function screwShaftMaterial(id: string): ScrewShaftMaterial {
  const found = SCREW_SHAFT_MATERIALS.find((m) => m.id === id)
  if (!found) throw new Error(`未知丝杠材料: ${id}`)
  return found
}

export interface BoltGrade {
  grade: string
  sigmaB: number
  sigmaS: number
}

/** GB/T 3098.1 螺栓性能等级 */
export const BOLT_GRADES: BoltGrade[] = [
  { grade: '4.8', sigmaB: 400, sigmaS: 320 },
  { grade: '5.6', sigmaB: 500, sigmaS: 300 },
  { grade: '5.8', sigmaB: 500, sigmaS: 400 },
  { grade: '6.8', sigmaB: 600, sigmaS: 480 },
  { grade: '8.8', sigmaB: 800, sigmaS: 640 },
  { grade: '9.8', sigmaB: 900, sigmaS: 720 },
  { grade: '10.9', sigmaB: 1000, sigmaS: 900 },
  { grade: '12.9', sigmaB: 1200, sigmaS: 1080 },
]

export function boltGrade(grade: string): BoltGrade {
  const found = BOLT_GRADES.find((g) => g.grade === grade)
  if (!found) throw new Error(`未知性能等级: ${grade}`)
  return found
}

export interface MetricThread {
  d: number
  P: number
  d2: number
  d1: number
  As: number
}

/** GB/T 196 普通粗牙螺纹 M4–M36，As 为应力截面积 mm² */
export const METRIC_THREADS: MetricThread[] = [
  { d: 4, P: 0.7, d2: 3.545, d1: 3.242, As: 8.78 },
  { d: 5, P: 0.8, d2: 4.48, d1: 4.134, As: 14.2 },
  { d: 6, P: 1.0, d2: 5.35, d1: 4.917, As: 20.1 },
  { d: 8, P: 1.25, d2: 7.188, d1: 6.647, As: 36.6 },
  { d: 10, P: 1.5, d2: 9.026, d1: 8.376, As: 58.0 },
  { d: 12, P: 1.75, d2: 10.863, d1: 10.106, As: 84.3 },
  { d: 16, P: 2.0, d2: 14.701, d1: 13.835, As: 157 },
  { d: 20, P: 2.5, d2: 18.376, d1: 17.294, As: 245 },
  { d: 24, P: 3.0, d2: 22.051, d1: 20.752, As: 353 },
  { d: 30, P: 3.5, d2: 27.727, d1: 26.211, As: 561 },
  { d: 36, P: 4.0, d2: 33.402, d1: 31.67, As: 817 },
]

export function metricThread(d: number): MetricThread {
  const found = METRIC_THREADS.find((t) => t.d === d)
  if (!found) throw new Error(`未知螺纹规格: M${d}`)
  return found
}

export interface HexBoltDims {
  d: number
  s: number
  k: number
  e: number
  dw: number
}

/** GB/T 5782/5783 六角头螺栓头部尺寸 */
export const HEX_BOLT_DIMS: HexBoltDims[] = [
  { d: 4, s: 7, k: 2.8, e: 7.66, dw: 5.9 },
  { d: 5, s: 8, k: 3.5, e: 8.79, dw: 6.9 },
  { d: 6, s: 10, k: 4.0, e: 11.05, dw: 8.9 },
  { d: 8, s: 13, k: 5.3, e: 14.38, dw: 11.6 },
  { d: 10, s: 16, k: 6.4, e: 17.77, dw: 14.6 },
  { d: 12, s: 18, k: 7.5, e: 20.03, dw: 16.6 },
  { d: 16, s: 24, k: 10.0, e: 26.75, dw: 22.5 },
  { d: 20, s: 30, k: 12.5, e: 33.53, dw: 28.2 },
  { d: 24, s: 36, k: 15.0, e: 39.98, dw: 33.6 },
  { d: 30, s: 46, k: 18.7, e: 50.85, dw: 42.8 },
  { d: 36, s: 55, k: 22.5, e: 60.79, dw: 51.1 },
]

export function hexBoltDims(d: number): HexBoltDims {
  const found = HEX_BOLT_DIMS.find((x) => x.d === d)
  if (!found) throw new Error(`未知六角螺栓: M${d}`)
  return found
}

export interface SocketCapDims {
  d: number
  dk: number
  k: number
  s: number
  t: number
}

/** GB/T 70.1 内六角圆柱头螺钉 */
export const SOCKET_CAP_DIMS: SocketCapDims[] = [
  { d: 4, dk: 7.0, k: 4.0, s: 3.0, t: 2.0 },
  { d: 5, dk: 8.5, k: 5.0, s: 4.0, t: 2.5 },
  { d: 6, dk: 10.0, k: 6.0, s: 5.0, t: 3.0 },
  { d: 8, dk: 13.0, k: 8.0, s: 6.0, t: 4.0 },
  { d: 10, dk: 16.0, k: 10.0, s: 8.0, t: 5.0 },
  { d: 12, dk: 18.0, k: 12.0, s: 10.0, t: 6.0 },
  { d: 16, dk: 24.0, k: 16.0, s: 14.0, t: 8.0 },
  { d: 20, dk: 30.0, k: 20.0, s: 17.0, t: 10.0 },
  { d: 24, dk: 36.0, k: 24.0, s: 19.0, t: 12.0 },
  { d: 30, dk: 45.0, k: 30.0, s: 22.0, t: 15.5 },
  { d: 36, dk: 54.0, k: 36.0, s: 27.0, t: 19.0 },
]

export function socketCapDims(d: number): SocketCapDims {
  const found = SOCKET_CAP_DIMS.find((x) => x.d === d)
  if (!found) throw new Error(`未知内六角圆柱头: M${d}`)
  return found
}

export interface CountersunkDims {
  d: number
  dk: number
  k: number
  s: number
  t: number
}

/** GB/T 70.3 内六角沉头螺钉，沉头角 90° */
export const COUNTERSUNK_DIMS: CountersunkDims[] = [
  { d: 4, dk: 8.4, k: 2.3, s: 2.5, t: 1.4 },
  { d: 5, dk: 10.4, k: 2.8, s: 3.0, t: 1.6 },
  { d: 6, dk: 12.6, k: 3.3, s: 4.0, t: 2.0 },
  { d: 8, dk: 17.3, k: 4.4, s: 5.0, t: 2.5 },
  { d: 10, dk: 20.0, k: 5.5, s: 6.0, t: 3.0 },
  { d: 12, dk: 24.0, k: 6.5, s: 8.0, t: 3.6 },
  { d: 16, dk: 30.0, k: 8.5, s: 10.0, t: 4.5 },
  { d: 20, dk: 36.0, k: 10.4, s: 12.0, t: 5.5 },
]

export function countersunkDims(d: number): CountersunkDims {
  const found = COUNTERSUNK_DIMS.find((x) => x.d === d)
  if (!found) throw new Error(`未知沉头螺钉: M${d}`)
  return found
}

/** 螺纹长度 b（GB/T 5782 部分螺纹，L≤125） */
export function threadLengthB(d: number, L: number): number {
  if (L <= 125) return Math.min(L, 2 * d + 6)
  if (L <= 200) return Math.min(L, 2 * d + 12)
  return Math.min(L, 2 * d + 25)
}

export const RELATIVE_STIFFNESS = [
  { id: 'metal', name: '金属垫片或无垫片', C: 0.25 },
  { id: 'leather', name: '皮革垫片', C: 0.7 },
  { id: 'copper-asbestos', name: '铜皮石棉垫片', C: 0.8 },
  { id: 'rubber', name: '橡胶垫片', C: 0.9 },
] as const

export function lookupKA(primeIndex: number, drivenIndex: number): number {
  return KA_TABLE[primeIndex][drivenIndex]
}
