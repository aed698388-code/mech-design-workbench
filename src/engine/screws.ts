import { fmt, radToDeg } from './format'
import type { BallScrewParams, TrapezoidalParams } from './params'
import {
  ballScrewSpec,
  nutMaterial,
  screwShaftMaterial,
  supportMode,
  trapezoidalSpec,
} from './tables'
import type { CalcResult, CalcStep, FormulaNote, MarginItem, SpecRow } from './types'

const E_STEEL = 2.06e5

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

export function calculateBallScrew(p: BallScrewParams): CalcResult {
  const spec = ballScrewSpec(p.model)
  const support = supportMode(p.support)
  const F = p.F * p.KA
  const psi = Math.atan(spec.Ph / (Math.PI * spec.d0))
  const rho = Math.atan(p.friction)
  const eta = Math.tan(psi) / Math.tan(psi + rho)
  const T = (F * spec.Ph) / (2 * Math.PI * eta)
  const power = (T * p.n) / 9.55e6
  const L10 = (spec.Ca * 1000 / F) ** 3 * 1e6
  const L10h = L10 / (60 * p.n)
  const nc = (support.fn * spec.d2 * 1e7) / (p.Lb * p.Lb)
  const nAllow = 0.8 * nc
  const I = (Math.PI * spec.d2 ** 4) / 64
  const Fcr = (support.fk * Math.PI ** 2 * E_STEEL * I) / (p.Lb * p.Lb)
  const FcrAllow = Fcr / p.safetyBuckle
  const staticAllow = (spec.C0a * 1000) / 2

  const lifeOk = L10h >= p.requiredHours
  const speedOk = p.n <= nAllow
  const buckleOk = F <= FcrAllow
  const staticOk = F <= staticAllow
  const pass = lifeOk && speedOk && buckleOk && staticOk

  let recommendation = `型号 ${spec.model} 满足寿命、临界转速、压杆稳定与静载校核。`
  if (!pass) {
    const hints: string[] = []
    if (!lifeOk) hints.push('疲劳寿命不足，建议加大公称直径或导程系列以提高 Ca')
    if (!speedOk) hints.push('工作转速超过 0.8 n_c，建议缩短支承距、改两端固定或降低转速')
    if (!buckleOk) hints.push('压杆稳定不足，建议加大底径、缩短支承距或提高支承刚度')
    if (!staticOk) hints.push('静载荷超过 C_0a/S_0，建议选用更大规格')
    recommendation = hints.join('；') + '。'
  }

  const steps: CalcStep[] = [
    step('F', '计算轴向载荷', 'F_c = K_A F', `F_c = ${fmt(p.KA, 2)} × ${fmt(p.F, 1)}`, fmt(F, 1), 'N'),
    step('psi', '螺旋升角', 'ψ = arctan(P_h / (π d₀))', `ψ = arctan(${spec.Ph} / (π × ${spec.d0}))`, fmt(radToDeg(psi), 3), '°'),
    step('eta', '传动效率', 'η = tanψ / tan(ψ + ρ′)，ρ′ = arctan f′', `η = tan${fmt(radToDeg(psi), 3)}° / tan(${fmt(radToDeg(psi), 3)}° + ${fmt(radToDeg(rho), 3)}°)`, fmt(eta, 3), ''),
    step('T', '驱动力矩', 'T = F P_h / (2π η)', `T = ${fmt(F, 1)} × ${spec.Ph} / (2π × ${fmt(eta, 3)})`, fmt(T / 1000, 3), 'N·m'),
    step('P', '驱动功率', 'P = T n / 9.55×10⁶', `P = ${fmt(T, 1)} × ${p.n} / 9.55×10⁶`, fmt(power, 3), 'kW'),
    step(
      'life',
      '额定疲劳寿命',
      'L₁₀ = (C_a / F_c)³ × 10⁶，L₁₀h = L₁₀ / (60 n)',
      `L₁₀ = (${fmt(spec.Ca, 2)}×10³ / ${fmt(F, 1)})³ × 10⁶`,
      `${fmt(L10h, 0)} ≥ ${fmt(p.requiredHours, 0)}`,
      'h',
      lifeOk ? 'pass' : 'fail',
    ),
    step(
      'nc',
      '临界转速',
      'n_c = f_n d₂ × 10⁷ / L_b²，n ≤ 0.8 n_c',
      `n_c = ${fmt(support.fn, 1)} × ${fmt(spec.d2, 2)} × 10⁷ / ${fmt(p.Lb, 1)}²`,
      `${fmt(p.n, 0)} ≤ ${fmt(nAllow, 0)}`,
      'r/min',
      speedOk ? 'pass' : 'fail',
      support.name,
    ),
    step(
      'buckle',
      '压杆稳定',
      'F_cr = f_k π² E I / L_b²，I = π d₂⁴ / 64，F_c ≤ F_cr / S',
      `F_cr = ${fmt(support.fk, 2)} × π² × 2.06×10⁵ × ${fmt(I, 1)} / ${fmt(p.Lb, 1)}²`,
      `${fmt(F, 1)} ≤ ${fmt(FcrAllow, 1)}`,
      'N',
      buckleOk ? 'pass' : 'fail',
    ),
    step(
      'static',
      '静载校核',
      'F_c ≤ C_0a / S_0，S_0 = 2',
      `${fmt(F, 1)} ≤ ${fmt(spec.C0a, 2)}×10³ / 2`,
      `${fmt(F, 1)} ≤ ${fmt(staticAllow, 1)}`,
      'N',
      staticOk ? 'pass' : 'fail',
    ),
  ]

  const specs: SpecRow[] = [
    { key: 'model', label: '规格型号', value: spec.model, unit: '', group: 'geometry' },
    { key: 'd0', label: '公称直径 d₀', value: fmt(spec.d0, 1), unit: 'mm', group: 'geometry' },
    { key: 'Ph', label: '导程 P_h', value: fmt(spec.Ph, 1), unit: 'mm', group: 'geometry' },
    { key: 'd2', label: '底径 d₂', value: fmt(spec.d2, 2), unit: 'mm', group: 'geometry' },
    { key: 'Dw', label: '钢球直径 D_w', value: fmt(spec.Dw, 3), unit: 'mm', group: 'geometry' },
    { key: 'psi', label: '螺旋升角 ψ', value: fmt(radToDeg(psi), 3), unit: '°', group: 'geometry' },
    { key: 'eta', label: '效率 η', value: fmt(eta, 3), unit: '', group: 'force' },
    { key: 'T', label: '驱动力矩 T', value: fmt(T / 1000, 3), unit: 'N·m', group: 'force' },
    { key: 'P', label: '驱动功率', value: fmt(power, 3), unit: 'kW', group: 'force' },
    { key: 'L10h', label: '寿命 L₁₀h', value: fmt(L10h, 0), unit: 'h', group: 'check' },
    { key: 'nc', label: '临界转速 n_c', value: fmt(nc, 0), unit: 'r/min', group: 'check' },
    { key: 'Fcr', label: '临界压缩载荷 F_cr', value: fmt(Fcr, 0), unit: 'N', group: 'check' },
    { key: 'Ca', label: '额定动载荷 C_a', value: fmt(spec.Ca, 2), unit: 'kN', group: 'check' },
    { key: 'C0a', label: '额定静载荷 C_0a', value: fmt(spec.C0a, 2), unit: 'kN', group: 'check' },
  ]

  const notes: FormulaNote[] = [
    {
      title: '滚珠丝杠运动与效率',
      body: '螺旋升角 ψ = arctan(P_h/(π d₀))。滚动摩擦当量摩擦角 ρ′ = arctan f′，效率 η = tanψ / tan(ψ+ρ′)。驱动力矩 T = F P_h /(2π η)。',
      source: '濮良贵《机械设计》第十版 螺旋传动；GB/T 17587',
    },
    {
      title: '疲劳寿命',
      body: '基本额定寿命 L₁₀ = (C_a/F)³ × 10⁶ 转，小时寿命 L₁₀h = L₁₀/(60n)。教学计算取轴向当量载荷为 K_A F。',
      source: 'GB/T 17587.1 / ISO 3408 滚珠丝杠副',
    },
    {
      title: '临界转速与压杆稳定',
      body: '临界转速 n_c = f_n d₂ × 10⁷ / L_b²，许用工作转速取 0.8 n_c。压杆临界载荷 F_cr = f_k π² E I / L_b²。支承系数按一端固定一端自由、两端游动、一端固定一端游动、两端固定四种标准支承取值。',
      source: '滚珠丝杠支承设计常用公式；欧拉公式',
    },
  ]

  const margins: MarginItem[] = [
    { label: '寿命裕度', value: `${fmt((L10h / p.requiredHours - 1) * 100, 1)}%`, ok: lifeOk },
    { label: '转速裕度', value: `${fmt((nAllow / p.n - 1) * 100, 1)}%`, ok: speedOk },
    { label: '稳定裕度', value: `${fmt((FcrAllow / F - 1) * 100, 1)}%`, ok: buckleOk },
    { label: '静载裕度', value: `${fmt((staticAllow / F - 1) * 100, 1)}%`, ok: staticOk },
  ]

  return {
    partId: 'ball-screw',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation,
    margins,
    steps,
    specs,
    notes,
    drawing: {
      kind: 'ball-screw',
      d0: spec.d0,
      Ph: spec.Ph,
      Dw: spec.Dw,
      d2: spec.d2,
      Lb: p.Lb,
      model: spec.model,
      psi: radToDeg(psi),
      F,
    },
  }
}

export function calculateTrapezoidalScrew(p: TrapezoidalParams): CalcResult {
  const spec = trapezoidalSpec(p.designation)
  const nut = nutMaterial(p.nutMat)
  const shaft = screwShaftMaterial(p.shaftMat)
  const support = supportMode(p.support)
  const F = p.F * p.KA
  const starts = 1
  const Ph = spec.P * starts
  const psi = Math.atan(Ph / (Math.PI * spec.d2))
  const fv = nut.friction / Math.cos(Math.PI / 12)
  const rhoV = Math.atan(fv)
  const selfLock = psi <= rhoV + 1e-12
  const eta = Math.tan(psi) / Math.tan(psi + rhoV)
  const T = (F * spec.d2 * Math.tan(psi + rhoV)) / 2
  const z = p.nutHeight / spec.P
  const pressure = F / (Math.PI * spec.d2 * spec.H1 * z)
  const sigma = (4 * F) / (Math.PI * spec.d3 ** 2)
  const tau = T / (0.2 * spec.d3 ** 3)
  const sigmaCa = Math.sqrt(sigma ** 2 + 3 * tau ** 2)
  const allow = shaft.sigmaS / p.S
  const nc = (support.fn * spec.d3 * 1e7) / (p.Lb * p.Lb)
  const nAllow = 0.8 * nc
  const I = (Math.PI * spec.d3 ** 4) / 64
  const Fcr = (support.fk * Math.PI ** 2 * E_STEEL * I) / (p.Lb * p.Lb)
  const FcrAllow = Fcr / 3

  const wearOk = pressure <= nut.pAllow
  const strengthOk = sigmaCa <= allow
  const speedOk = p.n <= nAllow
  const buckleOk = F <= FcrAllow
  const lockOk = p.requireSelfLock ? selfLock : true
  const pass = wearOk && strengthOk && speedOk && buckleOk && lockOk

  let recommendation = `${spec.designation} 满足耐磨、强度、转速与稳定校核。`
  if (!pass) {
    const hints: string[] = []
    if (!lockOk) hints.push('螺旋升角大于当量摩擦角，不能自锁；可减小导程或改用滚动螺旋并加制动')
    if (!wearOk) hints.push('螺纹工作压强超限，建议增大公称直径或加高螺母')
    if (!strengthOk) hints.push('螺杆强度不足，建议加大底径或改用较高屈服强度材料')
    if (!speedOk) hints.push('转速接近临界转速，建议缩短支承距或降低转速')
    if (!buckleOk) hints.push('压杆稳定不足，建议加大底径或改善支承')
    recommendation = hints.join('；') + '。'
  }

  const steps: CalcStep[] = [
    step('geom', '梯形螺纹几何', 'd₂ = d − 0.5P，d₃ = d − 2(H₁ + a_c)，H₁ = 0.5P', `${spec.designation}：d₂=${fmt(spec.d2, 2)}，d₃=${fmt(spec.d3, 2)}`, spec.designation, 'mm'),
    step('psi', '螺旋升角', 'ψ = arctan(P_h / (π d₂))', `ψ = arctan(${Ph} / (π × ${fmt(spec.d2, 2)}))`, fmt(radToDeg(psi), 3), '°'),
    step(
      'lock',
      '自锁校核',
      'ψ ≤ ρ_v，ρ_v = arctan(f / cos 15°)',
      `ψ=${fmt(radToDeg(psi), 3)}°，ρ_v=${fmt(radToDeg(rhoV), 3)}°，f=${fmt(nut.friction, 3)}`,
      selfLock ? '满足自锁' : '不能自锁',
      '',
      lockOk ? 'pass' : 'fail',
    ),
    step('T', '驱动力矩', 'T = F d₂ tan(ψ+ρ_v) / 2', `T = ${fmt(F, 1)} × ${fmt(spec.d2, 2)} × tan(${fmt(radToDeg(psi + rhoV), 3)}°) / 2`, fmt(T / 1000, 3), 'N·m'),
    step(
      'wear',
      '螺纹耐磨性（工作压强）',
      'p = F / (π d₂ H₁ z) ≤ [p]，z = H / P',
      `p = ${fmt(F, 1)} / (π × ${fmt(spec.d2, 2)} × ${fmt(spec.H1, 2)} × ${fmt(z, 2)})`,
      `${fmt(pressure, 2)} ≤ ${fmt(nut.pAllow, 2)}`,
      'MPa',
      wearOk ? 'pass' : 'fail',
      nut.name,
    ),
    step(
      'strength',
      '螺杆强度',
      'σ_ca = √(σ² + 3τ²) ≤ [σ] = σ_s / S',
      `σ=${fmt(sigma, 2)}，τ=${fmt(tau, 2)}，[σ]=${fmt(shaft.sigmaS, 0)}/${fmt(p.S, 2)}`,
      `${fmt(sigmaCa, 2)} ≤ ${fmt(allow, 2)}`,
      'MPa',
      strengthOk ? 'pass' : 'fail',
    ),
    step(
      'nc',
      '临界转速',
      'n_c = f_n d₃ × 10⁷ / L_b²，n ≤ 0.8 n_c',
      `n_c = ${fmt(support.fn, 1)} × ${fmt(spec.d3, 2)} × 10⁷ / ${fmt(p.Lb, 1)}²`,
      `${fmt(p.n, 0)} ≤ ${fmt(nAllow, 0)}`,
      'r/min',
      speedOk ? 'pass' : 'fail',
    ),
    step(
      'buckle',
      '压杆稳定',
      'F_cr = f_k π² E I / L_b²，F ≤ F_cr / 3',
      `I = π × ${fmt(spec.d3, 2)}⁴ / 64`,
      `${fmt(F, 1)} ≤ ${fmt(FcrAllow, 1)}`,
      'N',
      buckleOk ? 'pass' : 'fail',
    ),
  ]

  const specs: SpecRow[] = [
    { key: 'des', label: '螺纹标记', value: spec.designation, unit: '', group: 'geometry' },
    { key: 'd', label: '公称直径 d', value: fmt(spec.d, 1), unit: 'mm', group: 'geometry' },
    { key: 'P', label: '螺距 P', value: fmt(spec.P, 1), unit: 'mm', group: 'geometry' },
    { key: 'd2', label: '中径 d₂', value: fmt(spec.d2, 2), unit: 'mm', group: 'geometry' },
    { key: 'd3', label: '小径 d₃', value: fmt(spec.d3, 2), unit: 'mm', group: 'geometry' },
    { key: 'H1', label: '牙高 H₁', value: fmt(spec.H1, 2), unit: 'mm', group: 'geometry' },
    { key: 'psi', label: '螺旋升角 ψ', value: fmt(radToDeg(psi), 3), unit: '°', group: 'geometry' },
    { key: 'eta', label: '效率 η', value: fmt(eta, 3), unit: '', group: 'force' },
    { key: 'T', label: '驱动力矩 T', value: fmt(T / 1000, 3), unit: 'N·m', group: 'force' },
    { key: 'p', label: '工作压强 p', value: fmt(pressure, 2), unit: 'MPa', group: 'check' },
    { key: 'sigmaCa', label: '当量应力 σ_ca', value: fmt(sigmaCa, 2), unit: 'MPa', group: 'check' },
    { key: 'nc', label: '临界转速 n_c', value: fmt(nc, 0), unit: 'r/min', group: 'check' },
    { key: 'Fcr', label: '临界压缩载荷', value: fmt(Fcr, 0), unit: 'N', group: 'check' },
  ]

  const notes: FormulaNote[] = [
    {
      title: '梯形螺纹几何',
      body: 'GB/T 5796 梯形螺纹牙型角 30°。中径 d₂ = d − 0.5P，基本牙高 H₁ = 0.5P，外螺纹小径 d₃ = d − 2h₃。',
      source: 'GB/T 5796.1～5796.3',
    },
    {
      title: '自锁与效率',
      body: '当量摩擦角 ρ_v = arctan(f / cos(α/2))，α=30°。自锁条件 ψ ≤ ρ_v。效率 η = tanψ / tan(ψ+ρ_v)。',
      source: '濮良贵《机械设计》第十版 螺旋传动',
    },
    {
      title: '耐磨与强度',
      body: '滑动螺旋以螺纹工作压强 p = F/(π d₂ H₁ z) ≤ [p] 作为耐磨性条件。螺杆按第四强度理论 σ_ca = √(σ²+3τ²) ≤ [σ]。',
      source: '濮良贵《机械设计》第十版 滑动螺旋传动计算',
    },
  ]

  const margins: MarginItem[] = [
    { label: '自锁', value: selfLock ? 'ψ ≤ ρ_v' : 'ψ > ρ_v', ok: lockOk },
    { label: '耐磨裕度', value: `${fmt((nut.pAllow / pressure - 1) * 100, 1)}%`, ok: wearOk },
    { label: '强度裕度', value: `${fmt((allow / sigmaCa - 1) * 100, 1)}%`, ok: strengthOk },
    { label: '稳定裕度', value: `${fmt((FcrAllow / F - 1) * 100, 1)}%`, ok: buckleOk },
  ]

  return {
    partId: 'trapezoidal-screw',
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation,
    margins,
    steps,
    specs,
    notes,
    drawing: {
      kind: 'trapezoidal-screw',
      d: spec.d,
      P: spec.P,
      d2: spec.d2,
      d3: spec.d3,
      H1: spec.H1,
      nutHeight: p.nutHeight,
      designation: spec.designation,
      psi: radToDeg(psi),
      F,
    },
  }
}
