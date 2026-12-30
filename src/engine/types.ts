export type PartId =
  | 'spur-gear'
  | 'helical-gear'
  | 'bevel-gear'
  | 'worm-gear'
  | 'ball-screw'
  | 'trapezoidal-screw'
  | 'v-belt'
  | 'roller-chain'
  | 'shaft'
  | 'ball-bearing'
  | 'parallel-key'
  | 'hex-bolt'
  | 'socket-cap'
  | 'countersunk'
  | 'compression-spring'

export type PartCategory = 'gears' | 'worms' | 'screws' | 'flexible' | 'shafting' | 'bolts' | 'springs'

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
  { id: 'worm-gear', category: 'worms', name: '圆柱蜗杆传动', gb: 'GB/T 10085', short: '蜗杆' },
  { id: 'ball-screw', category: 'screws', name: '滚珠丝杠', gb: 'GB/T 17587', short: '滚珠' },
  { id: 'trapezoidal-screw', category: 'screws', name: '梯形丝杠', gb: 'GB/T 5796', short: '梯形' },
  { id: 'v-belt', category: 'flexible', name: '普通V带传动', gb: 'GB/T 13575.1', short: 'V带' },
  { id: 'roller-chain', category: 'flexible', name: '滚子链传动', gb: 'GB/T 1243', short: '链' },
  { id: 'shaft', category: 'shafting', name: '传动轴', gb: 'GB/T 6403', short: '轴' },
  { id: 'ball-bearing', category: 'shafting', name: '深沟球轴承', gb: 'GB/T 276', short: '轴承' },
  { id: 'parallel-key', category: 'shafting', name: '普通平键', gb: 'GB/T 1096', short: '平键' },
  { id: 'hex-bolt', category: 'bolts', name: '外六角头螺栓', gb: 'GB/T 5782/5783', short: '六角' },
  { id: 'socket-cap', category: 'bolts', name: '内六角圆柱头螺钉', gb: 'GB/T 70.1', short: '圆柱头' },
  { id: 'countersunk', category: 'bolts', name: '内六角沉头螺钉', gb: 'GB/T 70.3', short: '沉头' },
  { id: 'compression-spring', category: 'springs', name: '圆柱螺旋压缩弹簧', gb: 'GB/T 23935', short: '弹簧' },
]

export const CATEGORIES: { id: PartCategory; name: string }[] = [
  { id: 'gears', name: '齿轮传动' },
  { id: 'worms', name: '蜗杆传动' },
  { id: 'screws', name: '丝杠传动' },
  { id: 'flexible', name: '带传动与链传动' },
  { id: 'shafting', name: '轴、轴承与键' },
  { id: 'bolts', name: '螺栓与螺钉' },
  { id: 'springs', name: '弹簧' },
]

export function partMeta(id: PartId): PartMeta {
  const found = PARTS.find((p) => p.id === id)
  if (!found) throw new Error(`未知零件: ${id}`)
  return found
}
