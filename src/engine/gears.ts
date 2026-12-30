import { degToRad, fmt, radToDeg } from './format'
import type { GearParams } from './params'
import {
  gearMaterial,
  interpolateYfaYsa,
  MODULE_SERIES_I,
} from './tables'
import type { CalcResult, CalcStep, FormulaNote, MarginItem, PartId, SpecRow } from './types'

const YST = 2.0

function kvFromAccuracy(accuracy: number): number {
  if (accuracy <= 6) return 1.05
  if (accuracy === 7) return 1.15
  if (accuracy === 8) return 1.25
  return 1.4
}

function kAlphaFromAccuracy(accuracy: number): number {
  return accuracy <= 7 ? 1.0 : 1.1
}

function kBeta(phiD: number): number {
  return 1.08 + 0.12 * phiD * phiD
}

function elasticZE(E1: number, nu1: number, E2: number, nu2: number): number {
  return Math.sqrt(1 / (Math.PI * ((1 - nu1 * nu1) / E1 + (1 - nu2 * nu2) / E2)))
}

function invAlphaContact(
  z1: number,
  z2: number,
  alpha: number,
  d1: number,
  d2: number,
  da1: number,
  da2: number,
): number {
  const db1 = d1 * Math.cos(alpha)
  const db2 = d2 * Math.cos(alpha)
  const aa1 = Math.acos(Math.min(1, db1 / da1))
  const aa2 = Math.acos(Math.min(1, db2 / da2))
  return (z1 * (Math.tan(aa1) - Math.tan(alpha)) + z2 * (Math.tan(aa2) - Math.tan(alpha))) / (2 * Math.PI)
}

function nextStandardModule(m: number): number | null {
  const next = MODULE_SERIES_I.find((x) => x > m + 1e-9)
  return next ?? null
}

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

export function calculateGear(partId: Extract<PartId, 'spur-gear' | 'helical-gear' | 'bevel-gear'>, p: GearParams): CalcResult {
  const isHelical = partId === 'helical-gear'
  const isBevel = partId === 'bevel-gear'
  const beta = isHelical ? p.beta : 0
  const betaRad = degToRad(beta)
  const alphaN = degToRad(p.alphaN)
  const alphaT = isHelical ? Math.atan(Math.tan(alphaN) / Math.cos(betaRad)) : alphaN
  const mat1 = gearMaterial(p.mat1)
  const mat2 = gearMaterial(p.mat2)
  const u = p.z2 / p.z1
  const T1 = (9.55e6 * p.P) / p.n1

  const mn = p.m
  const mt = isHelical ? mn / Math.cos(betaRad) : mn
  const d1 = isBevel ? mn * p.z1 : mt * p.z1
  const d2 = isBevel ? mn * p.z2 : mt * p.z2

  let da1: number
  let da2: number
  let df1: number
  let df2: number
  let a: number
  let b: number
  let R = 0
  let delta1 = 0
  let delta2 = 0
  let dm1 = d1
  let mm = mn

  if (isBevel) {
    delta1 = Math.atan(p.z1 / p.z2)
    delta2 = Math.PI / 2 - delta1
    R = (mn / 2) * Math.sqrt(p.z1 * p.z1 + p.z2 * p.z2)
    b = p.phiR * R
    da1 = d1 + 2 * p.haStar * mn * Math.cos(delta1)
    da2 = d2 + 2 * p.haStar * mn * Math.cos(delta2)
    df1 = d1 - 2 * (p.haStar + p.cStar) * mn * Math.cos(delta1)
    df2 = d2 - 2 * (p.haStar + p.cStar) * mn * Math.cos(delta2)
    a = 0
    dm1 = d1 * (1 - 0.5 * p.phiR)
    mm = mn * (1 - 0.5 * p.phiR)
  } else {
    da1 = d1 + 2 * p.haStar * mn
    da2 = d2 + 2 * p.haStar * mn
    df1 = d1 - 2 * (p.haStar + p.cStar) * mn
    df2 = d2 - 2 * (p.haStar + p.cStar) * mn
    a = (d1 + d2) / 2
    b = p.phiD * d1
  }

  const Ft = isBevel ? (2 * T1) / dm1 : (2 * T1) / d1
  const Fr = isBevel
    ? Ft * Math.tan(alphaN) * Math.cos(delta1)
    : isHelical
      ? (Ft * Math.tan(alphaN)) / Math.cos(betaRad)
      : Ft * Math.tan(alphaN)
  const Fa = isBevel ? Ft * Math.tan(alphaN) * Math.sin(delta1) : isHelical ? Ft * Math.tan(betaRad) : 0

  const zMinBase = (2 * p.haStar) / Math.sin(alphaN) ** 2
  const zMin = isBevel ? zMinBase * Math.cos(delta1) : isHelical ? zMinBase * Math.cos(betaRad) ** 3 : zMinBase
  const undercutOk = p.z1 + 1e-9 >= zMin

  const zv1 = isBevel ? p.z1 / Math.cos(delta1) : isHelical ? p.z1 / Math.cos(betaRad) ** 3 : p.z1
  const zv2 = isBevel ? p.z2 / Math.cos(delta2) : isHelical ? p.z2 / Math.cos(betaRad) ** 3 : p.z2
  const y1 = interpolateYfaYsa(zv1)
  const y2 = interpolateYfaYsa(zv2)

  const KV = kvFromAccuracy(p.accuracy)
  const KHa = kAlphaFromAccuracy(p.accuracy)
  const KHb = isBevel ? 1.1 + 0.18 * p.phiR : kBeta(p.phiD)
  const K = p.KA * KV * KHa * KHb

  const ZE = elasticZE(mat1.E, mat1.nu, mat2.E, mat2.nu)
  const betaB = isHelical ? Math.atan(Math.tan(betaRad) * Math.cos(alphaT)) : 0
  const ZH = isHelical
    ? Math.sqrt((2 * Math.cos(betaB)) / (Math.cos(alphaT) ** 2 * Math.tan(alphaT)))
    : Math.sqrt(2 / (Math.cos(alphaN) ** 2 * Math.tan(alphaN)))

  const uv = isBevel ? u * u : u
  const zContact1 = isBevel ? zv1 : p.z1
  const zContact2 = isBevel ? zv2 : p.z2
  const dContact1 = isBevel ? dm1 / Math.cos(delta1) : d1
  const dContact2 = isBevel ? (d2 * (1 - 0.5 * p.phiR)) / Math.cos(delta2) : d2
  const daContact1 = dContact1 + 2 * p.haStar * (isBevel ? mm : mn)
  const daContact2 = dContact2 + 2 * p.haStar * (isBevel ? mm : mn)
  const epsA = invAlphaContact(zContact1, zContact2, isHelical ? alphaT : alphaN, dContact1, dContact2, daContact1, daContact2)
  const epsB = isHelical ? (b * Math.sin(betaRad)) / (Math.PI * mn) : 0
  const Zeps = isHelical
    ? epsB >= 1
      ? Math.sqrt(1 / epsA)
      : Math.sqrt(((4 - epsA) / 3) * (1 - epsB) + epsB / epsA)
    : Math.sqrt((4 - Math.min(epsA, 1.99)) / 3)
  const Zbeta = isHelical ? Math.sqrt(Math.cos(betaRad)) : 1

  const bEff = isBevel ? 0.85 * b : b
  const dEff = isBevel ? dm1 : d1
  const sigmaH = ZE * ZH * Zeps * Zbeta * Math.sqrt(((K * Ft) / (bEff * dEff)) * ((uv + 1) / uv))

  const Yeps = 0.25 + 0.75 / epsA
  const Ybeta = isHelical ? Math.max(0.75, 1 - (epsB * beta) / 120) : 1
  const mBend = isBevel ? mm : mn
  const sigmaF1 = ((K * Ft) / (bEff * mBend)) * y1.yFa * y1.ySa * Yeps * Ybeta
  const sigmaF2 = ((K * Ft) / (bEff * mBend)) * y2.yFa * y2.ySa * Yeps * Ybeta

  const sigmaHlim = Math.min(mat1.sigmaHlim, mat2.sigmaHlim)
  const allowH = sigmaHlim / p.SH
  const allowF1 = (mat1.sigmaFlim * YST) / p.SF
  const allowF2 = (mat2.sigmaFlim * YST) / p.SF

  const contactOk = sigmaH <= allowH
  const bend1Ok = sigmaF1 <= allowF1
  const bend2Ok = sigmaF2 <= allowF2
  const pass = contactOk && bend1Ok && bend2Ok && undercutOk

  const SH_actual = sigmaHlim / sigmaH
  const SF1_actual = (mat1.sigmaFlim * YST) / sigmaF1
  const SF2_actual = (mat2.sigmaFlim * YST) / sigmaF2

  let recommendation = '当前参数满足接触疲劳、弯曲疲劳与根切条件，可按此规格出图。'
  if (!pass) {
    const hints: string[] = []
    if (!undercutOk) hints.push(`将小齿轮齿数增至不少于 ${Math.ceil(zMin)}，或采用正变位`)
    if (!contactOk) {
      const mNext = nextStandardModule(p.m)
      if (mNext) hints.push(`接触强度不足，建议模数升至 m = ${mNext} mm，或改用渗碳淬火材料`)
      else hints.push('接触强度不足，建议增大模数或改用更高接触疲劳极限的材料')
    }
    if (!bend1Ok || !bend2Ok) hints.push('弯曲强度不足，建议增大模数、提高齿宽系数或改用渗碳淬火钢')
    recommendation = hints.join('；') + '。'
  }

  const steps: CalcStep[] = [
    step('T1', '小齿轮转矩', 'T₁ = 9.55×10⁶ × P / n₁', `T₁ = 9.55×10⁶ × ${fmt(p.P, 2)} / ${fmt(p.n1, 0)}`, fmt(T1, 1), 'N·mm'),
    step(
      'geom',
      isBevel ? '锥齿轮大端分度圆' : '分度圆直径',
      isHelical ? 'd₁ = mₙ z₁ / cosβ，d₂ = mₙ z₂ / cosβ' : 'd₁ = m z₁，d₂ = m z₂',
      isHelical
        ? `d₁ = ${fmt(mn, 2)} × ${p.z1} / cos${fmt(beta, 1)}°`
        : `d₁ = ${fmt(mn, 2)} × ${p.z1}，d₂ = ${fmt(mn, 2)} × ${p.z2}`,
      `d₁=${fmt(d1, 2)}，d₂=${fmt(d2, 2)}`,
      'mm',
    ),
    step(
      'addendum',
      '齿顶圆与齿根圆',
      isBevel ? 'dₐ = d + 2 hₐ* m cosδ，d_f = d − 2(hₐ*+c*) m cosδ' : 'dₐ = d + 2 hₐ* m，d_f = d − 2(hₐ*+c*) m',
      `hₐ*=${p.haStar}，c*=${p.cStar}，m=${fmt(mn, 2)}`,
      `dₐ₁=${fmt(da1, 2)}，d_f₁=${fmt(df1, 2)}`,
      'mm',
    ),
    step(
      'width',
      isBevel ? '锥距与齿宽' : '中心距与齿宽',
      isBevel ? 'R = m/2 · √(z₁²+z₂²)，b = φ_R R' : 'a = (d₁+d₂)/2，b = φ_d d₁',
      isBevel ? `R = ${fmt(mn, 2)}/2 · √(${p.z1}²+${p.z2}²)，φ_R=${fmt(p.phiR, 2)}` : `a = (${fmt(d1, 2)}+${fmt(d2, 2)})/2，φ_d=${fmt(p.phiD, 2)}`,
      isBevel ? `R=${fmt(R, 2)}，b=${fmt(b, 2)}` : `a=${fmt(a, 2)}，b=${fmt(b, 2)}`,
      'mm',
    ),
    step(
      'force',
      '啮合作用力',
      isHelical
        ? 'F_t = 2T₁/d₁，F_r = F_t tanαₙ / cosβ，F_a = F_t tanβ'
        : isBevel
          ? 'F_t = 2T₁/d_m1，F_r1 = F_t tanα cosδ₁，F_a1 = F_t tanα sinδ₁'
          : 'F_t = 2T₁/d₁，F_r = F_t tanα',
      `F_t = 2 × ${fmt(T1, 1)} / ${fmt(isBevel ? dm1 : d1, 2)}`,
      `F_t=${fmt(Ft, 1)}，F_r=${fmt(Fr, 1)}，F_a=${fmt(Fa, 1)}`,
      'N',
    ),
    step(
      'undercut',
      '根切校核',
      isHelical ? 'z_min = 2 hₐ* cos³β / sin²αₙ' : isBevel ? 'z_min = 2 hₐ* cosδ₁ / sin²α' : 'z_min = 2 hₐ* / sin²α',
      `z₁ = ${p.z1}，z_min = ${fmt(zMin, 2)}`,
      undercutOk ? '无根切' : '存在根切风险',
      '',
      undercutOk ? 'pass' : 'fail',
    ),
    step(
      'K',
      '载荷系数',
      'K = K_A K_V K_α K_β',
      `K = ${fmt(p.KA, 2)} × ${fmt(KV, 2)} × ${fmt(KHa, 2)} × ${fmt(KHb, 2)}`,
      fmt(K, 3),
      '',
    ),
    step(
      'ZEZH',
      '弹性系数与节点区域系数',
      'Z_E = √{1 / [π((1−ν₁²)/E₁+(1−ν₂²)/E₂)]}，Z_H 按齿形角与螺旋角计算',
      `${mat1.name} 与 ${mat2.name}，α=${p.alphaN}°，β=${fmt(beta, 1)}°`,
      `Z_E=${fmt(ZE, 2)}，Z_H=${fmt(ZH, 3)}，Z_ε=${fmt(Zeps, 3)}`,
      '√MPa',
    ),
    step(
      'sigmaH',
      '齿面接触疲劳强度',
      'σ_H = Z_E Z_H Z_ε Z_β √[K F_t /(b d₁) · (u±1)/u] ≤ [σ_H]',
      `σ_H = ${fmt(ZE, 2)}×${fmt(ZH, 3)}×${fmt(Zeps, 3)}×${fmt(Zbeta, 3)}×√[${fmt(K, 3)}×${fmt(Ft, 1)}/(${fmt(bEff, 2)}×${fmt(dEff, 2)})·(${fmt(uv, 2)}+1)/${fmt(uv, 2)}]`,
      `${fmt(sigmaH, 1)} ≤ ${fmt(allowH, 1)}`,
      'MPa',
      contactOk ? 'pass' : 'fail',
      `[σ_H] = min(σ_Hlim1, σ_Hlim2) / S_H = ${fmt(sigmaHlim, 0)} / ${fmt(p.SH, 2)}`,
    ),
    step(
      'YFa',
      '齿形系数与应力修正系数',
      '按当量齿数 z_v 查表并线性插值',
      `z_v1=${fmt(zv1, 2)}，z_v2=${fmt(zv2, 2)}`,
      `Y_Fa1=${fmt(y1.yFa, 3)}，Y_Sa1=${fmt(y1.ySa, 3)}；Y_Fa2=${fmt(y2.yFa, 3)}，Y_Sa2=${fmt(y2.ySa, 3)}`,
      '',
    ),
    step(
      'sigmaF1',
      '小齿轮齿根弯曲疲劳强度',
      'σ_F = K F_t /(b m) · Y_Fa Y_Sa Y_ε Y_β ≤ [σ_F]',
      `σ_F1 = ${fmt(K, 3)}×${fmt(Ft, 1)}/(${fmt(bEff, 2)}×${fmt(mBend, 3)})×${fmt(y1.yFa, 3)}×${fmt(y1.ySa, 3)}×${fmt(Yeps, 3)}×${fmt(Ybeta, 3)}`,
      `${fmt(sigmaF1, 1)} ≤ ${fmt(allowF1, 1)}`,
      'MPa',
      bend1Ok ? 'pass' : 'fail',
      `[σ_F] = σ_Flim · Y_ST / S_F，Y_ST = 2.0`,
    ),
    step(
      'sigmaF2',
      '大齿轮齿根弯曲疲劳强度',
      'σ_F2 = K F_t /(b m) · Y_Fa2 Y_Sa2 Y_ε Y_β ≤ [σ_F2]',
      `σ_F2 = ${fmt(K, 3)}×${fmt(Ft, 1)}/(${fmt(bEff, 2)}×${fmt(mBend, 3)})×${fmt(y2.yFa, 3)}×${fmt(y2.ySa, 3)}×${fmt(Yeps, 3)}×${fmt(Ybeta, 3)}`,
      `${fmt(sigmaF2, 1)} ≤ ${fmt(allowF2, 1)}`,
      'MPa',
      bend2Ok ? 'pass' : 'fail',
    ),
  ]

  const specs: SpecRow[] = [
    { key: 'T1', label: '小齿轮转矩 T₁', value: fmt(T1 / 1000, 2), unit: 'N·m', group: 'force' },
    { key: 'u', label: '齿数比 u', value: fmt(u, 3), unit: '', group: 'geometry' },
    { key: 'd1', label: '小轮分度圆 d₁', value: fmt(d1, 2), unit: 'mm', group: 'geometry' },
    { key: 'd2', label: '大轮分度圆 d₂', value: fmt(d2, 2), unit: 'mm', group: 'geometry' },
    { key: 'da1', label: '小轮齿顶圆 dₐ₁', value: fmt(da1, 2), unit: 'mm', group: 'geometry' },
    { key: 'df1', label: '小轮齿根圆 d_f₁', value: fmt(df1, 2), unit: 'mm', group: 'geometry' },
    { key: 'da2', label: '大轮齿顶圆 dₐ₂', value: fmt(da2, 2), unit: 'mm', group: 'geometry' },
    { key: 'df2', label: '大轮齿根圆 d_f₂', value: fmt(df2, 2), unit: 'mm', group: 'geometry' },
    { key: 'b', label: '齿宽 b', value: fmt(b, 2), unit: 'mm', group: 'geometry' },
    { key: 'Ft', label: '圆周力 F_t', value: fmt(Ft, 1), unit: 'N', group: 'force' },
    { key: 'Fr', label: '径向力 F_r', value: fmt(Fr, 1), unit: 'N', group: 'force' },
    { key: 'Fa', label: '轴向力 F_a', value: fmt(Fa, 1), unit: 'N', group: 'force' },
    { key: 'sigmaH', label: '接触应力 σ_H', value: fmt(sigmaH, 1), unit: 'MPa', group: 'check' },
    { key: 'allowH', label: '许用接触应力 [σ_H]', value: fmt(allowH, 1), unit: 'MPa', group: 'check' },
    { key: 'sigmaF1', label: '小轮弯曲应力 σ_F1', value: fmt(sigmaF1, 1), unit: 'MPa', group: 'check' },
    { key: 'sigmaF2', label: '大轮弯曲应力 σ_F2', value: fmt(sigmaF2, 1), unit: 'MPa', group: 'check' },
    { key: 'SH', label: '接触安全系数实测', value: fmt(SH_actual, 2), unit: '', group: 'check' },
    { key: 'SF1', label: '小轮弯曲安全系数实测', value: fmt(SF1_actual, 2), unit: '', group: 'check' },
    { key: 'SF2', label: '大轮弯曲安全系数实测', value: fmt(SF2_actual, 2), unit: '', group: 'check' },
  ]

  if (!isBevel) {
    specs.splice(9, 0, { key: 'a', label: '中心距 a', value: fmt(a, 2), unit: 'mm', group: 'geometry' })
  } else {
    specs.splice(3, 0,
      { key: 'delta1', label: '小轮分锥角 δ₁', value: fmt(radToDeg(delta1), 2), unit: '°', group: 'geometry' },
      { key: 'delta2', label: '大轮分锥角 δ₂', value: fmt(radToDeg(delta2), 2), unit: '°', group: 'geometry' },
      { key: 'R', label: '锥距 R', value: fmt(R, 2), unit: 'mm', group: 'geometry' },
      { key: 'dm1', label: '齿宽中点直径 d_m1', value: fmt(dm1, 2), unit: 'mm', group: 'geometry' },
    )
  }
  if (isHelical) {
    specs.splice(3, 0, { key: 'beta', label: '螺旋角 β', value: fmt(beta, 2), unit: '°', group: 'geometry' })
  }

  const notes: FormulaNote[] = [
    {
      title: '转矩与几何尺寸',
      body: '转矩按 T = 9.55×10⁶ × P/n 计算（P 为 kW，n 为 r/min，T 为 N·mm）。直齿轮 d = mz；斜齿轮 d = mₙz/cosβ；正交直齿锥齿轮分锥角 δ₁ = arctan(z₁/z₂)，δ₂ = 90°−δ₁。',
      source: '濮良贵《机械设计》第十版 第10章；GB/T 1357、GB/T 12368',
    },
    {
      title: '齿面接触疲劳强度',
      body: '采用教材简化公式 σ_H = Z_E Z_H Z_ε Z_β √[K F_t /(b d₁)·(u+1)/u]。载荷系数 K = K_A K_V K_α K_β。许用接触应力 [σ_H] = σ_Hlim / S_H，接触疲劳极限取两轮材料的较小值。',
      source: '濮良贵《机械设计》第十版 式(10-21)～(10-24)；GB/T 3480',
    },
    {
      title: '齿根弯曲疲劳强度',
      body: 'σ_F = K F_t /(b m) · Y_Fa Y_Sa Y_ε Y_β。Y_Fa、Y_Sa 按当量齿数查教材齿形系数表并线性插值。许用弯曲应力 [σ_F] = σ_Flim · Y_ST / S_F，试验齿轮应力修正系数 Y_ST = 2.0。',
      source: '濮良贵《机械设计》第十版 式(10-12)～(10-15)；GB/T 3480',
    },
    {
      title: '根切条件',
      body: isBevel
        ? '正交直齿锥齿轮按当量圆柱齿轮校核根切：z_min = 2 hₐ* cosδ₁ / sin²α。当量齿数 z_v = z / cosδ。'
        : isHelical
          ? '斜齿轮按当量齿数校核根切：z_vmin = z_min cos³β，其中 z_min = 2 hₐ* / sin²α。α=20°、hₐ*=1 时，对应直齿轮 z_min = 17。'
          : '标准直齿圆柱齿轮不根切最少齿数 z_min = 2 hₐ* / sin²α。α=20°、hₐ*=1 时 z_min = 17。',
      source: '濮良贵《机械设计》第十版 第10章 根切与最少齿数',
    },
  ]

  const margins: MarginItem[] = [
    { label: '接触安全裕度', value: `${fmt((allowH / sigmaH - 1) * 100, 1)}%`, ok: contactOk },
    { label: '小轮弯曲裕度', value: `${fmt((allowF1 / sigmaF1 - 1) * 100, 1)}%`, ok: bend1Ok },
    { label: '大轮弯曲裕度', value: `${fmt((allowF2 / sigmaF2 - 1) * 100, 1)}%`, ok: bend2Ok },
    { label: '根切', value: undercutOk ? `z₁=${p.z1} ≥ ${fmt(zMin, 1)}` : `z₁=${p.z1} < ${fmt(zMin, 1)}`, ok: undercutOk },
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
      z1: p.z1,
      z2: p.z2,
      m: p.m,
      d1,
      d2,
      da1,
      da2,
      df1,
      df2,
      a,
      b,
      beta,
      R,
      delta1: radToDeg(delta1),
      delta2: radToDeg(delta2),
      Ft,
      Fr,
      Fa,
      u,
    },
  }
}
