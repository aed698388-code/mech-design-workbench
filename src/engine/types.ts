export type PartId =
  | 'spur-gear'
  | 'helical-gear'
  | 'bevel-gear'
  | 'ball-screw'
  | 'trapezoidal-screw'
  | 'hex-bolt'
  | 'socket-cap'
  | 'countersunk'

export type PartCategory = 'gears' | 'screws' | 'bolts'

export type CheckStatus = 'pass' | 'fail' | 'info'

export interface CalcStep {
  id: string
  title: string
  formula: string
  substitution: string
  result: string
  unit: string
  status: CheckStatus
  note?: string
}

export interface SpecRow {
  key: string
  label: string
  value: string
  unit: string
  group: 'geometry' | 'force' | 'check'
}

export interface FormulaNote {
  title: string
  body: string
  source: string
}

export interface MarginItem {
  label: string
  value: string
  ok: boolean
}

export interface CalcResult {
  partId: PartId
  pass: boolean
  statusText: string
  recommendation: string
  margins: MarginItem[]
  steps: CalcStep[]
  specs: SpecRow[]
  notes: FormulaNote[]
  drawing: Record<string, number | string | boolean>
}

export interface PartMeta {
  id: PartId
  category: PartCategory
  name: string
  gb: string
  short: string
}

export const PARTS: PartMeta[] = [
  { id: 'spur-gear', category: 'gears', name: '直齿圆柱齿轮', gb: 'GB/T 3480', short: '直齿' },
  { id: 'helical-gear', category: 'gears', name: '斜齿圆柱齿轮', gb: 'GB/T 3480', short: '斜齿' },
  { id: 'bevel-gear', category: 'gears', name: '直齿锥齿轮', gb: 'GB/T 10062', short: '锥齿' },
  { id: 'ball-screw', category: 'screws', name: '滚珠丝杠', gb: 'GB/T 17587', short: '滚珠' },
  { id: 'trapezoidal-screw', category: 'screws', name: '梯形丝杠', gb: 'GB/T 5796', short: '梯形' },
  { id: 'hex-bolt', category: 'bolts', name: '外六角头螺栓', gb: 'GB/T 5782/5783', short: '六角' },
  { id: 'socket-cap', category: 'bolts', name: '内六角圆柱头螺钉', gb: 'GB/T 70.1', short: '圆柱头' },
  { id: 'countersunk', category: 'bolts', name: '内六角沉头螺钉', gb: 'GB/T 70.3', short: '沉头' },
]

export const CATEGORIES: { id: PartCategory; name: string }[] = [
  { id: 'gears', name: '齿轮传动' },
  { id: 'screws', name: '丝杠传动' },
  { id: 'bolts', name: '螺栓与螺钉' },
]

export function partMeta(id: PartId): PartMeta {
  const found = PARTS.find((p) => p.id === id)
  if (!found) throw new Error(`未知零件: ${id}`)
  return found
}
