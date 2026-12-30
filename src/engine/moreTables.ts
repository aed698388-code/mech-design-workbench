/** 传动轴材料：许用扭转切应力、对称循环许用弯曲应力。数值取教材常用范围的中值。 */
export const SHAFT_MATERIALS = [
  { id: 'steel45', name: '45钢 调质', tau: 35, sigma: 60 },
  { id: 'steel40cr', name: '40Cr 调质', tau: 45, sigma: 75 },
  { id: 'steel35simn', name: '35SiMn 调质', tau: 40, sigma: 70 },
] as const

export function shaftMaterial(id: string) {
  return SHAFT_MATERIALS.find((item) => item.id === id) ?? SHAFT_MATERIALS[0]
}

/** GB/T 276 深沟球轴承常用规格。C、C0 单位 kN。 */
export const BALL_BEARINGS = [
  { model: '6204', d: 20, D: 47, B: 14, C: 12.8, C0: 6.65 },
  { model: '6205', d: 25, D: 52, B: 15, C: 14.0, C0: 7.88 },
  { model: '6206', d: 30, D: 62, B: 16, C: 19.5, C0: 11.5 },
  { model: '6207', d: 35, D: 72, B: 17, C: 25.5, C0: 15.2 },
  { model: '6208', d: 40, D: 80, B: 18, C: 29.5, C0: 18.0 },
  { model: '6308', d: 40, D: 90, B: 23, C: 40.8, C0: 24.0 },
  { model: '6210', d: 50, D: 90, B: 20, C: 35.0, C0: 23.2 },
  { model: '6310', d: 50, D: 110, B: 27, C: 61.8, C0: 38.0 },
] as const

export function ballBearing(model: string) {
  return BALL_BEARINGS.find((item) => item.model === model) ?? BALL_BEARINGS[3]
}

/** GB/T 1095 普通平键截面，按轴径选取。 */
export function keySection(d: number): { b: number; h: number } {
  if (d <= 8) return { b: 2, h: 2 }
  if (d <= 10) return { b: 3, h: 3 }
  if (d <= 12) return { b: 4, h: 4 }
  if (d <= 17) return { b: 5, h: 5 }
  if (d <= 22) return { b: 6, h: 6 }
  if (d <= 30) return { b: 8, h: 7 }
  if (d <= 38) return { b: 10, h: 8 }
  if (d <= 44) return { b: 12, h: 8 }
  if (d <= 50) return { b: 14, h: 9 }
  if (d <= 58) return { b: 16, h: 10 }
  if (d <= 65) return { b: 18, h: 11 }
  if (d <= 75) return { b: 20, h: 12 }
  if (d <= 85) return { b: 22, h: 14 }
  if (d <= 95) return { b: 25, h: 14 }
  return { b: 28, h: 16 }
}

export const KEY_LENGTHS = [18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125]

export const HUB_MATERIALS = [
  { id: 'steel', name: '钢轮毂，载荷平稳', sigmaP: 120, tau: 90 },
  { id: 'steel-shock', name: '钢轮毂，轻微冲击', sigmaP: 80, tau: 70 },
  { id: 'cast-iron', name: '铸铁轮毂，载荷平稳', sigmaP: 70, tau: 45 },
] as const

export function hubMaterial(id: string) {
  return HUB_MATERIALS.find((item) => item.id === id) ?? HUB_MATERIALS[0]
}

export const VBELT_TYPES = [
  { id: 'Z', name: 'Z 型', ddMin: 50, ddDefault: 63 },
  { id: 'A', name: 'A 型', ddMin: 75, ddDefault: 100 },
  { id: 'B', name: 'B 型', ddMin: 125, ddDefault: 140 },
  { id: 'C', name: 'C 型', ddMin: 200, ddDefault: 200 },
] as const

/** 单根普通 V 带基本额定功率 P0（kW），按小带轮转速插值。对应常用基准直径。 */
export const VBELT_P0: Record<string, { n: number; p0: number }[]> = {
  Z: [
    { n: 400, p0: 0.11 },
    { n: 700, p0: 0.16 },
    { n: 950, p0: 0.21 },
    { n: 1450, p0: 0.28 },
    { n: 2800, p0: 0.42 },
  ],
  A: [
    { n: 400, p0: 0.39 },
    { n: 700, p0: 0.61 },
    { n: 950, p0: 0.77 },
    { n: 1450, p0: 1.05 },
    { n: 2800, p0: 1.5 },
  ],
  B: [
    { n: 400, p0: 0.84 },
    { n: 700, p0: 1.25 },
    { n: 950, p0: 1.64 },
    { n: 1450, p0: 2.2 },
    { n: 2800, p0: 2.9 },
  ],
  C: [
    { n: 400, p0: 1.7 },
    { n: 700, p0: 2.8 },
    { n: 950, p0: 3.5 },
    { n: 1450, p0: 4.6 },
    { n: 2000, p0: 5.4 },
  ],
}

export const VBELT_LENGTHS: Record<string, number[]> = {
  Z: [400, 450, 500, 560, 630, 710, 800, 900, 1000, 1120, 1250],
  A: [630, 710, 800, 900, 1000, 1120, 1250, 1400, 1600, 1800, 2000, 2240, 2500],
  B: [900, 1000, 1120, 1250, 1400, 1600, 1800, 2000, 2240, 2500, 2800],
  C: [1600, 1800, 2000, 2240, 2500, 2800, 3150, 3550, 4000],
}

export function interpolateP0(type: string, n: number): number {
  const rows = VBELT_P0[type] ?? VBELT_P0.A
  if (n <= rows[0].n) return rows[0].p0
  const last = rows[rows.length - 1]
  if (n >= last.n) return last.p0
  for (let i = 1; i < rows.length; i += 1) {
    if (n <= rows[i].n) {
      const a = rows[i - 1]
      const b = rows[i]
      const t = (n - a.n) / (b.n - a.n)
      return a.p0 + (b.p0 - a.p0) * t
    }
  }
  return last.p0
}

export function wrapFactor(alpha: number): number {
  if (alpha >= 180) return 1
  if (alpha >= 170) return 0.98
  if (alpha >= 160) return 0.95
  if (alpha >= 150) return 0.92
  if (alpha >= 140) return 0.89
  if (alpha >= 130) return 0.86
  if (alpha >= 120) return 0.82
  return 0.78
}

export function lengthFactor(type: string, ld: number): number {
  const base = type === 'Z' ? 800 : type === 'A' ? 1400 : type === 'B' ? 2000 : 2800
  const ratio = ld / base
  if (ratio < 0.7) return 0.85
  if (ratio < 0.9) return 0.92
  if (ratio < 1.1) return 1
  if (ratio < 1.4) return 1.06
  return 1.12
}

/** GB/T 1243 A 系列滚子链 */
export const ROLLER_CHAINS = [
  { id: '08A', p: 12.7, Q: 13800 },
  { id: '10A', p: 15.875, Q: 21800 },
  { id: '12A', p: 19.05, Q: 31100 },
  { id: '16A', p: 25.4, Q: 55600 },
  { id: '20A', p: 31.75, Q: 86700 },
] as const

export function rollerChain(id: string) {
  return ROLLER_CHAINS.find((item) => item.id === id) ?? ROLLER_CHAINS[2]
}

export const WORM_MODULES = [2, 2.5, 3.15, 4, 5, 6.3, 8, 10]
export const WORM_Q = [8, 10, 12.5, 16, 20]

export const WORM_WHEEL_MATERIALS = [
  { id: 'zcusn10p1', name: 'ZCuSn10P1 锡青铜', sigmaH: 220, sigmaF: 55 },
  { id: 'zcual10fe3', name: 'ZCuAl10Fe3 铝青铜', sigmaH: 180, sigmaF: 80 },
  { id: 'ht200', name: 'HT200 灰铸铁', sigmaH: 120, sigmaF: 40 },
] as const

export function wormWheelMaterial(id: string) {
  return WORM_WHEEL_MATERIALS.find((item) => item.id === id) ?? WORM_WHEEL_MATERIALS[0]
}

export const SPRING_MATERIALS = [
  { id: '60si2mn', name: '60Si2Mn', tau: 640, G: 79000 },
  { id: '65mn', name: '65Mn', tau: 560, G: 79000 },
  { id: 'carbon-c', name: '碳素弹簧钢丝 C 级', tau: 600, G: 79000 },
] as const

export function springMaterial(id: string) {
  return SPRING_MATERIALS.find((item) => item.id === id) ?? SPRING_MATERIALS[0]
}
