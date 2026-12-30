import { fmt } from './format'
import type { BoltParams } from './params'
import {
  boltGrade,
  countersunkDims,
  hexBoltDims,
  METRIC_THREADS,
  metricThread,
  RELATIVE_STIFFNESS,
  socketCapDims,
  threadLengthB,
} from './tables'
import type { CalcResult, CalcStep, FormulaNote, MarginItem, PartId, SpecRow } from './types'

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

function stiffnessC(id: string): number {
  const found = RELATIVE_STIFFNESS.find((x) => x.id === id)
  return found ? found.C : 0.25
}

function headDims(partId: Extract<PartId, 'hex-bolt' | 'socket-cap' | 'countersunk'>, d: number) {
  if (partId === 'hex-bolt') {
    const h = hexBoltDims(d)
    return { s: h.s, k: h.k, dk: h.e, e: h.e, dw: h.dw }
  }
  if (partId === 'socket-cap') {
    const h = socketCapDims(d)
    return { s: h.s, k: h.k, dk: h.dk, e: h.dk, dw: h.dk }
  }
  const size = Math.min(d, 20)
  const h = countersunkDims(size)
  return { s: h.s, k: h.k, dk: h.dk, e: h.dk, dw: h.dk }
}

interface SizeEval {
  d: number
  As: number
  F0: number
  F1: number
  F2: number
  sigma: number
  allow: number
  pass: boolean
}

function evaluateSize(part: BoltParams, d: number): SizeEval {
  const thread = metricThread(d)
  const grade = boltGrade(part.grade)
  const S = part.controlled ? part.S : Math.max(part.S, 2.0)
  const allow = grade.sigmaS / S
  const C = stiffnessC(part.stiffnessId)

  if (part.loadCase === 'axial') {
    const F = part.F * part.KA
    const F1 = part.F1Ratio * F
    const F2 = F1 + F
    const F0 = F1 + (1 - C) * F
    const sigma = (1.3 * F2) / thread.As
    return { d, As: thread.As, F0, F1, F2, sigma, allow, pass: sigma <= allow && F1 > 0 }
  }

  const FR = part.FR * part.KA
  const F0 = (part.Kf * FR) / (part.mu * part.m * part.z)
  const sigma = (1.3 * F0) / thread.As
  return { d, As: thread.As, F0, F1: F0, F2: F0, sigma, allow, pass: sigma <= allow }
}

export function recommendSmallestBolt(part: BoltParams): number | null {
  for (const t of METRIC_THREADS) {
    const ev = evaluateSize(part, t.d)
    if (ev.pass) return t.d
  }
  return null
}

export function calculateBolt(
  partId: Extract<PartId, 'hex-bolt' | 'socket-cap' | 'countersunk'>,
  p: BoltParams,
): CalcResult {
  const thread = metricThread(p.d)
  const grade = boltGrade(p.grade)
  const dims = headDims(partId, p.d)
  const b = threadLengthB(p.d, p.L)
  const ev = evaluateSize(p, p.d)
  const T = (0.2 * ev.F0 * p.d) / 1000
  const recommended = recommendSmallestBolt(p)
  const currentOk = ev.pass
  const recText =
    recommended == null
      ? 'M4–M36 范围内无满足强度条件的标准粗牙规格，请提高性能等级或增加螺栓数目。'
      : recommended === p.d
        ? `当前 M${p.d} 即为满足强度条件的最小标准粗牙规格。`
        : recommended < p.d
          ? `满足强度条件的最小标准粗牙规格为 M${recommended}，当前选用 M${p.d}。`
          : `当前 M${p.d} 强度不足，建议至少选用 M${recommended}。`

  const pass = currentOk
  const recommendation = pass
    ? `${recText} 建议拧紧力矩 T ≈ ${fmt(T, 2)} N·m。`
    : `${recText} 建议拧紧力矩按所需预紧力重新计算。`

  const steps: CalcStep[] = []
  if (p.loadCase === 'axial') {
    const F = p.F * p.KA
    const C = stiffnessC(p.stiffnessId)
    steps.push(
      step('F', '轴向工作载荷', 'F_c = K_A F', `F_c = ${fmt(p.KA, 2)} × ${fmt(p.F, 1)}`, fmt(F, 1), 'N'),
      step('F1', '残余预紧力', 'F₁ = κ F，一般连接 κ = 0.2～0.6', `F₁ = ${fmt(p.F1Ratio, 2)} × ${fmt(F, 1)}`, fmt(ev.F1, 1), 'N'),
      step('F2', '螺栓总拉力', 'F₂ = F₁ + F', `F₂ = ${fmt(ev.F1, 1)} + ${fmt(F, 1)}`, fmt(ev.F2, 1), 'N'),
      step(
        'F0',
        '预紧力',
        'F₀ = F₁ + (1 − C_b/(C_b+C_m)) F',
        `F₀ = ${fmt(ev.F1, 1)} + (1 − ${fmt(C, 2)}) × ${fmt(F, 1)}`,
        fmt(ev.F0, 1),
        'N',
      ),
      step(
        'sigma',
        '当量拉应力',
        'σ_ca = 1.3 F₂ / A_s ≤ [σ] = σ_s / S',
        `σ_ca = 1.3 × ${fmt(ev.F2, 1)} / ${fmt(ev.As, 1)}，[σ] = ${fmt(grade.sigmaS, 0)} / ${fmt(p.controlled ? p.S : Math.max(p.S, 2), 2)}`,
        `${fmt(ev.sigma, 1)} ≤ ${fmt(ev.allow, 1)}`,
        'MPa',
        currentOk ? 'pass' : 'fail',
        '系数 1.3 计入拧紧时螺纹力矩产生的扭转切应力',
      ),
    )
  } else {
    const FR = p.FR * p.KA
    steps.push(
      step('FR', '横向工作载荷', 'F_R,c = K_A F_R', `F_R,c = ${fmt(p.KA, 2)} × ${fmt(p.FR, 1)}`, fmt(FR, 1), 'N'),
      step(
        'F0',
        '防滑预紧力',
        'F₀ ≥ K_f F_R / (μ m z)',
        `F₀ ≥ ${fmt(p.Kf, 2)} × ${fmt(FR, 1)} / (${fmt(p.mu, 2)} × ${p.m} × ${p.z})`,
        fmt(ev.F0, 1),
        'N',
      ),
      step(
        'sigma',
        '预紧后拉伸强度',
        'σ_ca = 1.3 F₀ / A_s ≤ [σ] = σ_s / S',
        `σ_ca = 1.3 × ${fmt(ev.F0, 1)} / ${fmt(ev.As, 1)}`,
        `${fmt(ev.sigma, 1)} ≤ ${fmt(ev.allow, 1)}`,
        'MPa',
        currentOk ? 'pass' : 'fail',
      ),
    )
  }

  steps.push(
    step('As', '应力截面积', 'A_s 按 GB/T 196 粗牙螺纹查表', `M${p.d}，P=${fmt(thread.P, 2)} mm`, fmt(thread.As, 1), 'mm²'),
    step('T', '建议拧紧力矩', 'T ≈ 0.2 F₀ d', `T ≈ 0.2 × ${fmt(ev.F0, 1)} × ${p.d} / 1000`, fmt(T, 2), 'N·m'),
    step(
      'rec',
      '最小通过规格',
      '自 M4 起按 GB/T 196 粗牙系列逐档校核',
      recommended == null ? '无通过规格' : `最小通过规格 M${recommended}`,
      recommended == null ? '—' : `M${recommended}`,
      '',
      recommended != null && recommended <= p.d ? 'pass' : 'fail',
    ),
  )

  const specs: SpecRow[] = [
    { key: 'd', label: '公称直径 d', value: `M${p.d}`, unit: '', group: 'geometry' },
    { key: 'P', label: '螺距 P', value: fmt(thread.P, 2), unit: 'mm', group: 'geometry' },
    { key: 'd2', label: '中径 d₂', value: fmt(thread.d2, 3), unit: 'mm', group: 'geometry' },
    { key: 'd1', label: '小径 d₁', value: fmt(thread.d1, 3), unit: 'mm', group: 'geometry' },
    { key: 'As', label: '应力截面积 A_s', value: fmt(thread.As, 1), unit: 'mm²', group: 'geometry' },
    { key: 's', label: '对边宽度 / 内六角 s', value: fmt(dims.s, 1), unit: 'mm', group: 'geometry' },
    { key: 'k', label: '头部高度 k', value: fmt(dims.k, 1), unit: 'mm', group: 'geometry' },
    { key: 'dk', label: partId === 'hex-bolt' ? '对角宽度 e' : '头部直径 d_k', value: fmt(dims.dk, 2), unit: 'mm', group: 'geometry' },
    { key: 'L', label: '公称长度 L', value: fmt(p.L, 0), unit: 'mm', group: 'geometry' },
    { key: 'b', label: '螺纹长度 b', value: fmt(b, 1), unit: 'mm', group: 'geometry' },
    { key: 'grade', label: '性能等级', value: p.grade, unit: '', group: 'check' },
    { key: 'sigmaS', label: '屈服强度 σ_s', value: fmt(grade.sigmaS, 0), unit: 'MPa', group: 'check' },
    { key: 'F0', label: '预紧力 F₀', value: fmt(ev.F0, 1), unit: 'N', group: 'force' },
    { key: 'F2', label: p.loadCase === 'axial' ? '总拉力 F₂' : '预紧力 F₀', value: fmt(ev.F2, 1), unit: 'N', group: 'force' },
    { key: 'sigma', label: '当量应力 σ_ca', value: fmt(ev.sigma, 1), unit: 'MPa', group: 'check' },
    { key: 'allow', label: '许用应力 [σ]', value: fmt(ev.allow, 1), unit: 'MPa', group: 'check' },
    { key: 'T', label: '拧紧力矩 T', value: fmt(T, 2), unit: 'N·m', group: 'force' },
  ]

  const notes: FormulaNote[] = [
    {
      title: '受轴向工作载荷的紧螺栓',
      body: '螺栓总拉力 F₂ = F₀ + [C_b/(C_b+C_m)] F = F₁ + F。为保证接合面不离缝，残余预紧力 F₁ 应大于零。计入拧紧扭转后，当量应力 σ_ca = 1.3 F₂ / A_s ≤ [σ] = σ_s / S。',
      source: '濮良贵《机械设计》第十版 第5章 螺栓连接强度计算',
    },
    {
      title: '受横向工作载荷的普通螺栓',
      body: '靠预紧后接合面摩擦力抗滑移：F₀ ≥ K_f F_R / (μ m z)。随后仍按 σ_ca = 1.3 F₀ / A_s 校核螺栓拉伸强度。',
      source: '濮良贵《机械设计》第十版 第5章',
    },
    {
      title: '拧紧力矩与标准尺寸',
      body: '一般估算拧紧力矩 T ≈ 0.2 F₀ d（F₀ 为 N，d 为 mm，T 为 N·m）。应力截面积 A_s 取 GB/T 196；性能等级屈服强度取 GB/T 3098.1。头部尺寸分别按 GB/T 5782/5783、GB/T 70.1、GB/T 70.3。',
      source: 'GB/T 196、GB/T 3098.1、GB/T 5782、GB/T 70.1、GB/T 70.3',
    },
  ]

  const margins: MarginItem[] = [
    { label: '强度裕度', value: `${fmt((ev.allow / ev.sigma - 1) * 100, 1)}%`, ok: currentOk },
    { label: '预紧力 F₀', value: `${fmt(ev.F0, 0)} N`, ok: ev.F0 > 0 },
    { label: '建议规格', value: recommended == null ? '无' : `M${recommended}`, ok: recommended != null && recommended <= p.d },
    { label: '拧紧力矩', value: `${fmt(T, 2)} N·m`, ok: true },
  ]

  return {
    partId,
    pass,
    statusText: pass ? '校核合格' : '校核不合格',
    recommendation,
    margins,
    steps,
    specs,
    notes,
    drawing: {
      kind: partId,
      d: p.d,
      L: p.L,
      b,
      s: dims.s,
      k: dims.k,
      dk: dims.dk,
      e: dims.e,
      P: thread.P,
      F0: ev.F0,
      loadCase: p.loadCase,
    },
  }
}
