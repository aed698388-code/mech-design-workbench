import { degToRad, fmt, radToDeg } from './format'
import {
  ballBearing,
  hubMaterial,
  interpolateP0,
  keySection,
  lengthFactor,
  rollerChain,
  shaftMaterial,
  springMaterial,
  VBELT_LENGTHS,
  VBELT_TYPES,
  wormWheelMaterial,
  wrapFactor,
} from './moreTables'
import type {
  BearingParams,
  BeltParams,
  ChainParams,
  KeyParams,
  ShaftParams,
  SpringParams,
  WormParams,
} from './params'
import type { CalcResult, CalcStep, FormulaNote, MarginItem, SpecRow } from './types'

function step(
  id: string,
  title: string,
  formula: string,
  substitution: string,
  result: string,
  unit: string,
  status: CalcStep['status'] = 'info',
  note?: string,
): CalcStep {
  return { id, title, formula, substitution, result, unit, status, note }
}

function margin(label: string, actual: number, allow: number, higherIsBetter: boolean): MarginItem {
  const ratio = higherIsBetter ? actual / allow : allow / actual
  return { label, value: `${fmt((ratio - 1) * 100, 1)}%`, ok: ratio >= 1 }
}

function nearest(values: number[], target: number): number {
  return values.reduce((best, value) => (Math.abs(value - target) < Math.abs(best - target) ? value : best), values[0])
}

export function calculateShaft(p: ShaftParams): CalcResult {
  const mat = shaftMaterial(p.mat)
  const T = (9.55e6 * p.P * p.KA) / p.n
  const dTau = Math.cbrt(T / (0.2 * mat.tau))
  const keyFactor = p.keyways >= 2 ? 1.07 : p.keyways === 1 ? 1.03 : 1
  const dMin = dTau * keyFactor
  const M = p.M * 1000
  const alpha = 0.6
  const W = (Math.PI * p.d ** 3) / 32
  const sigma = Math.sqrt(M ** 2 + (alpha * T) ** 2) / W
  const G = 8.1e4
  const Ip = (Math.PI * p.d ** 4) / 32
  const phi = ((T * p.L) / (G * Ip)) * (180 / Math.PI) * (1000 / p.L)
  const torsionOk = p.d >= dMin
  const bendOk = sigma <= mat.sigma
  const stiffOk = phi <= p.phiAllow
  const pass = torsionOk && bendOk && stiffOk

  const steps: CalcStep[] = [
    step('T', '计算转矩', 'T = 9.55×10⁶ × K_A × P / n', `T = 9.55×10⁶ × ${fmt(p.KA, 2)} × ${fmt(p.P, 2)} / ${fmt(p.n, 0)}`, fmt(T, 0), 'N·mm'),
    step('dmin', '按扭转强度估算最小直径', 'd_min = ∛[T / (0.2 [τ])] × 键槽修正', `d_min = ∛[${fmt(T, 0)} / (0.2 × ${mat.tau})] × ${fmt(keyFactor, 2)}`, fmt(dMin, 2), 'mm', torsionOk ? 'pass' : 'fail'),
    step('sigma', '弯扭合成强度', 'σ_ca = √[M² + (α T)²] / W，W = π d³ / 32', `σ_ca = √[${fmt(M, 0)}² + (0.6 × ${fmt(T, 0)})²] / ${fmt(W, 1)}`, fmt(sigma, 2), 'MPa', bendOk ? 'pass' : 'fail', `许用弯曲应力 [σ₋₁] = ${mat.sigma} MPa，α = 0.6。`),
    step('phi', '扭转刚度', 'φ = T L / (G I_p) ，再折算为每米扭转角', `φ = ${fmt(phi, 3)} °/m`, fmt(phi, 3), '°/m', stiffOk ? 'pass' : 'fail', `许用扭转角 [φ] = ${fmt(p.phiAllow, 2)} °/m。`),
  ]

  const specs: SpecRow[] = [
    { key: 'T', label: '计算转矩 T', value: fmt(T / 1000, 2), unit: 'N·m', group: 'force' },
    { key: 'dmin', label: '最小直径 d_min', value: fmt(dMin, 2), unit: 'mm', group: 'geometry' },
    { key: 'd', label: '选用直径 d', value: fmt(p.d, 1), unit: 'mm', group: 'geometry' },
    { key: 'sigma', label: '合成应力 σ_ca', value: fmt(sigma, 2), unit: 'MPa', group: 'check' },
    { key: 'phi', label: '扭转角 φ', value: fmt(phi, 3), unit: '°/m', group: 'check' },
  ]

  const notes: FormulaNote[] = [
    {
      title: '轴的初步计算',
      body: '先按扭转强度估算最小直径。轴上有一个键槽时直径增大约 3%，两个键槽时增大约 7%。再按弯扭合成强度和扭转刚度校核选用直径。',
      source: '濮良贵《机械设计》第十版 轴',
    },
  ]

  return {
    partId: 'shaft',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation: pass
      ? `直径 ${fmt(p.d, 1)} mm 满足强度和刚度，材料 ${mat.name}。`
      : `建议直径不小于 ${fmt(Math.max(dMin, p.d * Math.cbrt(sigma / mat.sigma), p.d * (phi / p.phiAllow) ** 0.25), 1)} mm，或改用强度更高的材料。`,
    margins: [margin('扭转裕度', p.d, dMin, true), margin('弯曲裕度', mat.sigma, sigma, true), margin('刚度裕度', p.phiAllow, phi, true)],
    steps,
    specs,
    notes,
    drawing: { d: p.d, L: p.L, dMin, T: T / 1000 },
  }
}

export function calculateBearing(p: BearingParams): CalcResult {
  const spec = ballBearing(p.model)
  const Fr = p.Fr * p.KA
  const Fa = p.Fa * p.KA
  const e = 0.22
  const Y = 1.8
  const ratio = Fr > 0 ? Fa / Fr : Fa > 0 ? 99 : 0
  const X = ratio <= e ? 1 : 0.56
  const yUse = ratio <= e ? 0 : Y
  const P = X * Fr + yUse * Fa
  const P0 = Math.max(Fr, 0.6 * Fr + 0.5 * Fa)
  const L10 = (spec.C * 1000 / Math.max(P, 1)) ** 3 * 1e6
  const L10h = L10 / (60 * p.n)
  const S0 = (spec.C0 * 1000) / Math.max(P0, 1)
  const lifeOk = L10h >= p.requiredHours
  const staticOk = S0 >= p.S0
  const pass = lifeOk && staticOk

  const steps: CalcStep[] = [
    step('P', '当量动载荷', 'P = X F_r + Y F_a', `F_a / F_r = ${fmt(ratio, 3)}，e = ${e}，P = ${fmt(X, 2)} × ${fmt(Fr, 0)} + ${fmt(yUse, 2)} × ${fmt(Fa, 0)}`, fmt(P, 0), 'N'),
    step('life', '基本额定寿命', 'L_10h = 10⁶ / (60 n) × (C / P)³', `L_10h = 10⁶ / (60 × ${fmt(p.n, 0)}) × (${spec.C}×10³ / ${fmt(P, 0)})³`, fmt(L10h, 0), 'h', lifeOk ? 'pass' : 'fail'),
    step('static', '静强度', 'S_0 = C_0 / P_0', `S_0 = ${spec.C0}×10³ / ${fmt(P0, 0)}`, fmt(S0, 2), '', staticOk ? 'pass' : 'fail'),
  ]

  return {
    partId: 'ball-bearing',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation: pass
      ? `${spec.model} 寿命 ${fmt(L10h, 0)} h，满足要求。`
      : `${spec.model} 寿命或静强度不足，可改选更大规格或降低载荷。`,
    margins: [margin('寿命裕度', L10h, p.requiredHours, true), margin('静载裕度', S0, p.S0, true)],
    steps,
    specs: [
      { key: 'model', label: '轴承型号', value: spec.model, unit: '', group: 'geometry' },
      { key: 'd', label: '内径 d', value: String(spec.d), unit: 'mm', group: 'geometry' },
      { key: 'D', label: '外径 D', value: String(spec.D), unit: 'mm', group: 'geometry' },
      { key: 'C', label: '基本额定动载荷 C', value: String(spec.C), unit: 'kN', group: 'force' },
      { key: 'P', label: '当量动载荷 P', value: fmt(P, 0), unit: 'N', group: 'force' },
      { key: 'L10h', label: '寿命 L_10h', value: fmt(L10h, 0), unit: 'h', group: 'check' },
    ],
    notes: [
      {
        title: '深沟球轴承寿命',
        body: '球轴承寿命指数取 3。当 F_a / F_r 不超过判断系数 e 时，当量动载荷取径向载荷；超过时按 X = 0.56、Y = 1.8 估算。e 和 Y 随 F_a / C_0 变化，这里取常用近似值。',
        source: 'GB/T 6391，濮良贵《机械设计》第十版 滚动轴承',
      },
    ],
    drawing: { d: spec.d, D: spec.D, B: spec.B, model: spec.model },
  }
}

export function calculateKey(p: KeyParams): CalcResult {
  const section = keySection(p.d)
  const hub = hubMaterial(p.hub)
  const T = (9.55e6 * p.P * p.KA) / p.n
  const l = Math.max(p.L - section.b, 1)
  const k = section.h / 2
  const sigmaP = (2 * T) / (p.d * k * l)
  const tau = (2 * T) / (p.d * section.b * l)
  const crushOk = sigmaP <= hub.sigmaP
  const shearOk = tau <= hub.tau
  const pass = crushOk && shearOk

  return {
    partId: 'parallel-key',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation: pass
      ? `键 ${section.b}×${section.h}×${p.L} 满足挤压和剪切。`
      : `键连接强度不足，可加长键、改用双键，或增大轴径。`,
    margins: [margin('挤压裕度', hub.sigmaP, sigmaP, true), margin('剪切裕度', hub.tau, tau, true)],
    steps: [
      step('T', '计算转矩', 'T = 9.55×10⁶ × K_A × P / n', `T = 9.55×10⁶ × ${fmt(p.KA, 2)} × ${fmt(p.P, 2)} / ${fmt(p.n, 0)}`, fmt(T, 0), 'N·mm'),
      step('section', '按轴径选键截面', 'b × h 按 GB/T 1095', `d = ${fmt(p.d, 1)} mm`, `${section.b}×${section.h}`, 'mm'),
      step('crush', '挤压强度', 'σ_p = 2 T / (d k l)，k = h / 2，l = L − b', `σ_p = 2 × ${fmt(T, 0)} / (${fmt(p.d, 1)} × ${fmt(k, 2)} × ${fmt(l, 1)})`, fmt(sigmaP, 2), 'MPa', crushOk ? 'pass' : 'fail', `许用挤压应力 [σ_p] = ${hub.sigmaP} MPa。`),
      step('shear', '剪切强度', 'τ = 2 T / (d b l)', `τ = 2 × ${fmt(T, 0)} / (${fmt(p.d, 1)} × ${section.b} × ${fmt(l, 1)})`, fmt(tau, 2), 'MPa', shearOk ? 'pass' : 'fail'),
    ],
    specs: [
      { key: 'b', label: '键宽 b', value: String(section.b), unit: 'mm', group: 'geometry' },
      { key: 'h', label: '键高 h', value: String(section.h), unit: 'mm', group: 'geometry' },
      { key: 'L', label: '键长 L', value: String(p.L), unit: 'mm', group: 'geometry' },
      { key: 'l', label: '工作长度 l', value: fmt(l, 1), unit: 'mm', group: 'geometry' },
      { key: 'sigmaP', label: '挤压应力 σ_p', value: fmt(sigmaP, 2), unit: 'MPa', group: 'check' },
      { key: 'tau', label: '切应力 τ', value: fmt(tau, 2), unit: 'MPa', group: 'check' },
    ],
    notes: [
      {
        title: '普通平键',
        body: 'A 型圆头平键的工作长度取 L − b。主要失效形式是轮毂键槽侧面压溃，同时校核键的剪切。',
        source: 'GB/T 1095、GB/T 1096，濮良贵《机械设计》第十版 键连接',
      },
    ],
    drawing: { d: p.d, b: section.b, h: section.h, L: p.L, l },
  }
}

export function calculateBelt(p: BeltParams): CalcResult {
  const type = VBELT_TYPES.find((item) => item.id === p.type) ?? VBELT_TYPES[1]
  const Pd = p.KA * p.P
  const dd1 = Math.max(p.dd1, type.ddMin)
  const i = p.n1 / Math.max(p.n2, 1)
  const dd2 = dd1 * i
  const v = (Math.PI * dd1 * p.n1) / 60000
  const a0 = p.a0 > 0 ? p.a0 : dd1 + dd2
  const Ld0 = 2 * a0 + (Math.PI * (dd1 + dd2)) / 2 + (dd2 - dd1) ** 2 / (4 * a0)
  const Ld = nearest(VBELT_LENGTHS[type.id] ?? VBELT_LENGTHS.A, Ld0)
  const a = a0 + (Ld - Ld0) / 2
  const alpha = 180 - ((dd2 - dd1) / Math.max(a, 1)) * (180 / Math.PI)
  const P0 = interpolateP0(type.id, p.n1)
  const dP0 = 0.0001 * p.n1 * (1 - 1 / Math.max(i, 1))
  const Kalpha = wrapFactor(alpha)
  const KL = lengthFactor(type.id, Ld)
  const Pr = (P0 + dP0) * Kalpha * KL
  const zRaw = Pd / Math.max(Pr, 0.01)
  const z = Math.max(1, Math.ceil(zRaw - 1e-9))
  const speedOk = v >= 5 && v <= 25
  const wrapOk = alpha >= 120
  const countOk = z <= 8
  const pass = speedOk && wrapOk && countOk && dd1 >= type.ddMin

  return {
    partId: 'v-belt',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation: pass
      ? `${type.name} V 带 ${z} 根，基准长度 ${Ld} mm，中心距约 ${fmt(a, 0)} mm。`
      : `带速、包角或根数不合适。可调整小带轮直径或中心距后再算。`,
    margins: [
      { label: '带速', value: `${fmt(v, 2)} m/s`, ok: speedOk },
      { label: '包角', value: `${fmt(alpha, 1)}°`, ok: wrapOk },
      { label: '根数', value: String(z), ok: countOk },
    ],
    steps: [
      step('Pd', '设计功率', 'P_d = K_A × P', `P_d = ${fmt(p.KA, 2)} × ${fmt(p.P, 2)}`, fmt(Pd, 2), 'kW'),
      step('v', '带速', 'v = π d_d1 n_1 / 60000', `v = π × ${fmt(dd1, 1)} × ${fmt(p.n1, 0)} / 60000`, fmt(v, 2), 'm/s', speedOk ? 'pass' : 'fail', '普通 V 带带速宜在 5～25 m/s。'),
      step('Ld', '基准长度', 'L_d0 = 2 a_0 + π (d_d1 + d_d2) / 2 + (d_d2 − d_d1)² / (4 a_0)', `L_d0 = ${fmt(Ld0, 0)} mm，取标准长度 ${Ld} mm`, String(Ld), 'mm'),
      step('alpha', '小带轮包角', 'α_1 = 180° − (d_d2 − d_d1) / a × 57.3°', `α_1 = ${fmt(alpha, 1)}°`, fmt(alpha, 1), '°', wrapOk ? 'pass' : 'fail'),
      step('z', '带的根数', 'z = P_d / [(P_0 + ΔP_0) K_α K_L]', `z = ${fmt(Pd, 2)} / [(${fmt(P0, 2)} + ${fmt(dP0, 3)}) × ${fmt(Kalpha, 2)} × ${fmt(KL, 2)}] = ${fmt(zRaw, 2)}`, String(z), '根', countOk ? 'pass' : 'fail'),
    ],
    specs: [
      { key: 'type', label: '带型', value: type.name, unit: '', group: 'geometry' },
      { key: 'dd1', label: '小带轮直径 d_d1', value: fmt(dd1, 1), unit: 'mm', group: 'geometry' },
      { key: 'dd2', label: '大带轮直径 d_d2', value: fmt(dd2, 1), unit: 'mm', group: 'geometry' },
      { key: 'Ld', label: '基准长度 L_d', value: String(Ld), unit: 'mm', group: 'geometry' },
      { key: 'a', label: '中心距 a', value: fmt(a, 1), unit: 'mm', group: 'geometry' },
      { key: 'z', label: '根数 z', value: String(z), unit: '根', group: 'check' },
    ],
    notes: [
      {
        title: '普通 V 带',
        body: '先按设计功率和小带轮转速选择带型与基准直径，再由初定中心距计算带长并圆整到标准长度。根数按单根额定功率、包角系数和长度系数确定。基本额定功率取常用直径附近的表值。',
        source: 'GB/T 13575.1，濮良贵《机械设计》第十版 带传动',
      },
    ],
    drawing: { dd1, dd2, a, Ld, z, type: type.id },
  }
}

export function calculateChain(p: ChainParams): CalcResult {
  const chain = rollerChain(p.chain)
  const i = p.n1 / Math.max(p.n2, 1)
  const z1 = Math.max(17, Math.round(29 - 2 * i) | 1)
  const z1Use = z1 % 2 === 0 ? z1 + 1 : z1
  const z2 = Math.min(120, Math.max(z1Use + 1, Math.round(z1Use * i)))
  const v = (z1Use * p.n1 * chain.p) / 60000
  const a0 = 40 * chain.p
  const Lp0 = (2 * a0) / chain.p + (z1Use + z2) / 2 + ((z2 - z1Use) / (2 * Math.PI)) ** 2 * (chain.p / a0)
  const Lp = Math.ceil(Lp0 / 2) * 2
  const F = (1000 * p.P * p.KA) / Math.max(v, 0.1)
  const S = chain.Q / Math.max(F, 1)
  const speedOk = v <= 15
  const safetyOk = S >= p.S
  const ratioOk = z2 <= 120
  const pass = speedOk && safetyOk && ratioOk

  return {
    partId: 'roller-chain',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation: pass
      ? `${chain.id} 链，小链轮 ${z1Use} 齿，大链轮 ${z2} 齿，链节数 ${Lp}。`
      : `链速或安全系数不满足。可改用更大节距，或增加小链轮齿数。`,
    margins: [margin('链速裕度', 15, v, true), margin('安全裕度', S, p.S, true)],
    steps: [
      step('z', '链轮齿数', 'z_1 = 29 − 2 i，且取不小于 17 的奇数', `i = ${fmt(i, 2)}，z_1 = ${z1Use}，z_2 = ${z2}`, `${z1Use} / ${z2}`, ''),
      step('v', '链速', 'v = z_1 n_1 p / 60000', `v = ${z1Use} × ${fmt(p.n1, 0)} × ${chain.p} / 60000`, fmt(v, 2), 'm/s', speedOk ? 'pass' : 'fail'),
      step('Lp', '链节数', 'L_p = 2 a_0 / p + (z_1 + z_2) / 2 + [(z_2 − z_1) / (2 π)]² × p / a_0', `a_0 = 40 p，L_p0 = ${fmt(Lp0, 1)}，取偶数 ${Lp}`, String(Lp), '节'),
      step('S', '静强度安全系数', 'S = Q / (K_A F)，F = 1000 P / v', `F = ${fmt(F, 0)} N，S = ${chain.Q} / ${fmt(F, 0)}`, fmt(S, 2), '', safetyOk ? 'pass' : 'fail'),
    ],
    specs: [
      { key: 'chain', label: '链号', value: chain.id, unit: '', group: 'geometry' },
      { key: 'p', label: '节距 p', value: String(chain.p), unit: 'mm', group: 'geometry' },
      { key: 'z1', label: '小链轮齿数 z_1', value: String(z1Use), unit: '', group: 'geometry' },
      { key: 'z2', label: '大链轮齿数 z_2', value: String(z2), unit: '', group: 'geometry' },
      { key: 'Lp', label: '链节数 L_p', value: String(Lp), unit: '节', group: 'geometry' },
      { key: 'v', label: '链速 v', value: fmt(v, 2), unit: 'm/s', group: 'check' },
      { key: 'S', label: '安全系数 S', value: fmt(S, 2), unit: '', group: 'check' },
    ],
    notes: [
      {
        title: '滚子链',
        body: '小链轮齿数按传动比选取奇数，链速一般不超过 15 m/s。中心距初取 40 倍节距，链节数圆整为偶数。低速或重要传动再用极限拉伸载荷校核静强度。',
        source: 'GB/T 1243，濮良贵《机械设计》第十版 链传动',
      },
    ],
    drawing: { p: chain.p, z1: z1Use, z2, Lp, chain: chain.id },
  }
}

export function calculateWorm(p: WormParams): CalcResult {
  const mat = wormWheelMaterial(p.mat)
  const d1 = p.m * p.q
  const d2 = p.m * p.z2
  const a = (d1 + d2) / 2
  const i = p.z2 / p.z1
  const n2 = p.n1 / i
  const gamma = Math.atan(p.z1 / p.q)
  const vs = (Math.PI * d1 * p.n1) / (60000 * Math.cos(gamma))
  const mu = vs < 1 ? 0.045 : vs < 3 ? 0.035 : 0.025
  const rho = Math.atan(mu / Math.cos(degToRad(20)))
  const eta = Math.tan(gamma) / Math.tan(gamma + rho)
  const T2 = (9.55e6 * p.P * eta) / Math.max(n2, 1e-6)
  const K = p.KA
  const ZE = 160
  const sigmaH = ZE * Math.sqrt((9.47 * K * T2) / (d1 * d2 * d2))
  const YFa = Math.max(1.8, 2.9 - 0.012 * p.z2)
  const sigmaF = (1.53 * K * T2 * YFa) / (d1 * d2 * p.m)
  const contactOk = sigmaH <= mat.sigmaH
  const bendOk = sigmaF <= mat.sigmaF
  const speedOk = vs <= 10
  const pass = contactOk && bendOk && speedOk
  const selfLock = gamma < rho

  return {
    partId: 'worm-gear',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation: pass
      ? `中心距 ${fmt(a, 1)} mm，传动比 ${fmt(i, 2)}，效率约 ${fmt(eta * 100, 1)}%${selfLock ? '，导程角小于当量摩擦角，可自锁' : ''}。`
      : `接触、弯曲或滑动速度不满足。可增大模数或改用锡青铜蜗轮。`,
    margins: [margin('接触裕度', mat.sigmaH, sigmaH, true), margin('弯曲裕度', mat.sigmaF, sigmaF, true), margin('滑动速度裕度', 10, vs, true)],
    steps: [
      step('geo', '几何尺寸', 'd_1 = m q，d_2 = m z_2，a = (d_1 + d_2) / 2', `d_1 = ${fmt(d1, 2)} mm，d_2 = ${fmt(d2, 2)} mm`, fmt(a, 2), 'mm'),
      step('gamma', '导程角', 'γ = arctan(z_1 / q)', `γ = arctan(${p.z1} / ${p.q})`, fmt(radToDeg(gamma), 2), '°'),
      step('eta', '啮合效率', 'η = tan γ / tan(γ + ρ′)', `v_s = ${fmt(vs, 2)} m/s，ρ′ = ${fmt(radToDeg(rho), 2)}°`, fmt(eta, 3), ''),
      step('sigmaH', '齿面接触强度', 'σ_H = Z_E √[9.47 K T_2 / (d_1 d_2²)]', `σ_H = ${ZE} × √[9.47 × ${fmt(K, 2)} × ${fmt(T2, 0)} / (${fmt(d1, 1)} × ${fmt(d2, 1)}²)]`, fmt(sigmaH, 1), 'MPa', contactOk ? 'pass' : 'fail'),
      step('sigmaF', '齿根弯曲强度', 'σ_F = 1.53 K T_2 Y_Fa / (d_1 d_2 m)', `Y_Fa = ${fmt(YFa, 2)}，σ_F = ${fmt(sigmaF, 1)} MPa`, fmt(sigmaF, 1), 'MPa', bendOk ? 'pass' : 'fail'),
    ],
    specs: [
      { key: 'a', label: '中心距 a', value: fmt(a, 2), unit: 'mm', group: 'geometry' },
      { key: 'd1', label: '蜗杆分度圆 d_1', value: fmt(d1, 2), unit: 'mm', group: 'geometry' },
      { key: 'd2', label: '蜗轮分度圆 d_2', value: fmt(d2, 2), unit: 'mm', group: 'geometry' },
      { key: 'i', label: '传动比 i', value: fmt(i, 2), unit: '', group: 'geometry' },
      { key: 'eta', label: '啮合效率 η', value: fmt(eta, 3), unit: '', group: 'force' },
      { key: 'sigmaH', label: '接触应力 σ_H', value: fmt(sigmaH, 1), unit: 'MPa', group: 'check' },
      { key: 'sigmaF', label: '弯曲应力 σ_F', value: fmt(sigmaF, 1), unit: 'MPa', group: 'check' },
    ],
    notes: [
      {
        title: '圆柱蜗杆传动',
        body: '蜗杆分度圆直径由模数和直径系数确定。效率按导程角和当量摩擦角计算，摩擦角随滑动速度降低。接触强度按钢蜗杆与所选蜗轮材料的常用许用应力校核。',
        source: 'GB/T 10085，濮良贵《机械设计》第十版 蜗杆传动',
      },
    ],
    drawing: { d1, d2, a, m: p.m, z1: p.z1, z2: p.z2, gamma: radToDeg(gamma) },
  }
}

export function calculateSpring(p: SpringParams): CalcResult {
  const mat = springMaterial(p.mat)
  const C = p.D / p.d
  const K = (4 * C - 1) / (4 * C - 4) + 0.615 / C
  const tau = (K * 8 * p.F * p.D) / (Math.PI * p.d ** 3)
  const f = (8 * p.F * C ** 3 * p.n) / (mat.G * p.d)
  const stiffness = (mat.G * p.d) / (8 * C ** 3 * p.n)
  const Hs = (p.n + 1.5) * p.d
  const ratio = p.H0 / p.D
  const indexOk = C >= 4 && C <= 16
  const stressOk = tau <= mat.tau
  const stableOk = ratio <= 5.3
  const pass = indexOk && stressOk && stableOk

  return {
    partId: 'compression-spring',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation: pass
      ? `旋绕比 ${fmt(C, 2)}，工作变形 ${fmt(f, 2)} mm，刚度 ${fmt(stiffness, 2)} N/mm。`
      : `切应力、旋绕比或高径比不满足。可增大簧丝直径，或调整中径和圈数。`,
    margins: [margin('强度裕度', mat.tau, tau, true), { label: '旋绕比', value: fmt(C, 2), ok: indexOk }, { label: '高径比', value: fmt(ratio, 2), ok: stableOk }],
    steps: [
      step('C', '旋绕比', 'C = D / d', `C = ${fmt(p.D, 2)} / ${fmt(p.d, 2)}`, fmt(C, 2), '', indexOk ? 'pass' : 'fail', '旋绕比宜在 4～16。'),
      step('K', '曲度系数', 'K = (4C − 1) / (4C − 4) + 0.615 / C', `K = ${fmt(K, 3)}`, fmt(K, 3), ''),
      step('tau', '切应力', 'τ = K × 8 F D / (π d³)', `τ = ${fmt(K, 3)} × 8 × ${fmt(p.F, 0)} × ${fmt(p.D, 2)} / (π × ${fmt(p.d, 2)}³)`, fmt(tau, 1), 'MPa', stressOk ? 'pass' : 'fail', `许用切应力 [τ] = ${mat.tau} MPa。`),
      step('f', '轴向变形', 'f = 8 F C³ n / (G d)', `f = 8 × ${fmt(p.F, 0)} × ${fmt(C, 2)}³ × ${p.n} / (${mat.G} × ${fmt(p.d, 2)})`, fmt(f, 2), 'mm'),
      step('stable', '稳定性', '两端固定时 H_0 / D ≤ 5.3', `H_0 / D = ${fmt(ratio, 2)}`, fmt(ratio, 2), '', stableOk ? 'pass' : 'fail'),
    ],
    specs: [
      { key: 'C', label: '旋绕比 C', value: fmt(C, 2), unit: '', group: 'geometry' },
      { key: 'tau', label: '切应力 τ', value: fmt(tau, 1), unit: 'MPa', group: 'check' },
      { key: 'f', label: '变形量 f', value: fmt(f, 2), unit: 'mm', group: 'force' },
      { key: 'k', label: '刚度 k', value: fmt(stiffness, 2), unit: 'N/mm', group: 'force' },
      { key: 'Hs', label: '压并高度 H_s', value: fmt(Hs, 1), unit: 'mm', group: 'geometry' },
    ],
    notes: [
      {
        title: '圆柱螺旋压缩弹簧',
        body: '按最大工作载荷计算切应力和变形。两端圈并紧磨平时，压并高度按有效圈数加 1.5 圈估算。两端固定且高径比大于 5.3 时需要导杆或导套。',
        source: 'GB/T 23935，濮良贵《机械设计》第十版 弹簧',
      },
    ],
    drawing: { d: p.d, D: p.D, n: p.n, H0: p.H0, f },
  }
}
