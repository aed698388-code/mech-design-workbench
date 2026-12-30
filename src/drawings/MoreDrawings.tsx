import type { CalcResult } from '../engine/types'

interface Props {
  result: CalcResult
  showDims: boolean
  showCenterlines: boolean
}

const ink = '#0F172A'
const mute = '#475569'
const dim = '#1D4ED8'
const thin = '#94A3B8'
const fill = '#F8FAFC'
const accent = '#0F766E'

const DRAWING_SUB: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
}

function drawingLabel(text: string) {
  const nodes: Array<string | { base: string; sub: string }> = []
  let i = 0
  let plain = ''
  const flush = () => {
    if (!plain) return
    nodes.push(plain)
    plain = ''
  }
  while (i < text.length) {
    const ch = text[i]
    const next = text[i + 1]
    if (!/[A-Za-zα-ωΑ-Ω]/.test(ch) || (next !== '_' && !DRAWING_SUB[next ?? ''])) {
      plain += ch
      i += 1
      continue
    }
    flush()
    i += 1
    let sub = ''
    if (text[i] === '_') {
      i += 1
      while (i < text.length && /[A-Za-z0-9α-ω]/.test(text[i])) sub += text[i++]
    }
    while (i < text.length && DRAWING_SUB[text[i]]) sub += DRAWING_SUB[text[i++]]
    nodes.push({ base: ch, sub })
  }
  flush()
  return nodes.map((node, index) => {
    if (typeof node === 'string') return node
    return (
      <tspan key={index}>
        <tspan fontStyle="italic">{node.base}</tspan>
        <tspan baselineShift="sub" fontSize="9" dx="-0.6">{node.sub}</tspan>
      </tspan>
    )
  })
}

function n(result: CalcResult, key: string): number {
  return Number(result.drawing[key] ?? 0)
}

function s(result: CalcResult, key: string): string {
  return String(result.drawing[key] ?? '')
}

function Label({
  x,
  y,
  children,
  anchor = 'middle',
  fill: color = dim,
}: {
  x: number
  y: number
  children: string
  anchor?: 'start' | 'middle' | 'end'
  fill?: string
}) {
  return (
    <text x={x} y={y} fill={color} fontSize="13" textAnchor={anchor} stroke="#ffffff" strokeWidth="4" paintOrder="stroke">
      {drawingLabel(children)}
    </text>
  )
}

function Dim({
  x1,
  y1,
  x2,
  y2,
  label,
  lx,
  ly,
  show,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  label: string
  lx: number
  ly: number
  show: boolean
}) {
  if (!show) return null
  return (
    <g className="dim">
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={dim} strokeWidth="1" />
      <circle cx={x1} cy={y1} r="1.6" fill={dim} />
      <circle cx={x2} cy={y2} r="1.6" fill={dim} />
      <Label x={lx} y={ly}>{label}</Label>
    </g>
  )
}

function Center({ x1, y1, x2, y2, show }: { x1: number; y1: number; x2: number; y2: number; show: boolean }) {
  if (!show) return null
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={thin} strokeWidth="0.8" strokeDasharray="7 4 1.5 4" />
}

export function ShaftDrawing({ result, showDims, showCenterlines }: Props) {
  const d = n(result, 'd')
  const L = n(result, 'L')
  const scale = Math.min(4.2, 520 / Math.max(L, 1), 90 / Math.max(d, 1))
  const length = L * scale
  const height = Math.max(28, d * scale)
  const x0 = 180
  const y = 250
  const journal = Math.max(18, height * 0.72)
  return (
    <g>
      <Center x1={x0 - 70} y1={y} x2={x0 + length + 70} y2={y} show={showCenterlines} />
      <rect x={x0 - 52} y={y - journal / 2} width={52} height={journal} fill="#fff" stroke={ink} strokeWidth="1.2" />
      <rect x={x0} y={y - height / 2} width={length} height={height} fill={fill} stroke={ink} strokeWidth="1.3" />
      <rect x={x0 + length} y={y - journal / 2} width={52} height={journal} fill="#fff" stroke={ink} strokeWidth="1.2" />
      <rect x={x0 + length * 0.38} y={y - height / 2} width={Math.max(36, length * 0.22)} height={Math.max(8, height * 0.22)} fill="#fff" stroke={ink} strokeWidth="1.1" />
      {showDims && (
        <g>
          <Dim x1={x0} y1={y + height / 2 + 36} x2={x0 + length} y2={y + height / 2 + 36} label={`L = ${L.toFixed(0)} mm`} lx={x0 + length / 2} ly={y + height / 2 + 54} show />
          <Dim x1={x0 + length + 78} y1={y - height / 2} x2={x0 + length + 78} y2={y + height / 2} label={`d = ${d.toFixed(1)}`} lx={x0 + length + 112} ly={y + 4} show />
          <Label x={x0 + length * 0.49} y={y - height / 2 - 16}>键槽</Label>
          <Label x={720} y={120} anchor="end" fill={mute}>{`T = ${n(result, 'T').toFixed(2)} N·m`}</Label>
          <Label x={720} y={142} anchor="end" fill={mute}>{`d_min = ${n(result, 'dMin').toFixed(2)} mm`}</Label>
        </g>
      )}
    </g>
  )
}

export function BearingDrawing({ result, showDims, showCenterlines }: Props) {
  const d = n(result, 'd')
  const D = n(result, 'D')
  const B = n(result, 'B')
  const scale = Math.min(2.6, 220 / Math.max(D, 1))
  const cx = 320
  const cy = 260
  const Ro = (D / 2) * scale
  const Ri = (d / 2) * scale
  const balls = 10
  const rb = Math.max(7, (Ro - Ri) * 0.28)
  const rc = (Ro + Ri) / 2
  return (
    <g>
      <Center x1={cx - Ro - 24} y1={cy} x2={cx + Ro + 24} y2={cy} show={showCenterlines} />
      <Center x1={cx} y1={cy - Ro - 24} x2={cx} y2={cy + Ro + 24} show={showCenterlines} />
      <circle cx={cx} cy={cy} r={Ro} fill={fill} stroke={ink} strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r={Ro - 10} fill="#fff" stroke={ink} strokeWidth="1.1" />
      <circle cx={cx} cy={cy} r={Ri + 10} fill="#F1F5F9" stroke={ink} strokeWidth="1.1" />
      <circle cx={cx} cy={cy} r={Ri} fill="#fff" stroke={ink} strokeWidth="1.3" />
      {Array.from({ length: balls }).map((_, i) => {
        const a = (i / balls) * Math.PI * 2
        return <circle key={i} cx={cx + rc * Math.cos(a)} cy={cy + rc * Math.sin(a)} r={rb} fill="#E2E8F0" stroke={ink} strokeWidth="1" />
      })}
      {showDims && (
        <g>
          <Dim x1={cx - Ri} y1={cy + Ro + 28} x2={cx + Ri} y2={cy + Ro + 28} label={`d = ${d.toFixed(0)}`} lx={cx} ly={cy + Ro + 46} show />
          <Dim x1={cx - Ro} y1={78} x2={cx + Ro} y2={78} label={`D = ${D.toFixed(0)}`} lx={cx} ly={60} show />
          <Label x={620} y={150} anchor="start">{s(result, 'model')}</Label>
          <Label x={620} y={174} anchor="start" fill={mute}>{`宽度 B = ${B.toFixed(0)} mm`}</Label>
          <Label x={620} y={198} anchor="start" fill={mute}>深沟球轴承</Label>
        </g>
      )}
    </g>
  )
}

export function KeyDrawing({ result, showDims, showCenterlines }: Props) {
  const d = n(result, 'd')
  const b = n(result, 'b')
  const h = n(result, 'h')
  const L = n(result, 'L')
  const scale = Math.min(5.4, 180 / Math.max(d, 1))
  const cx = 280
  const cy = 270
  const r = (d / 2) * scale
  const kw = b * scale
  const kh = (h / 2) * scale
  return (
    <g>
      <Center x1={cx - r - 24} y1={cy} x2={cx + r + 24} y2={cy} show={showCenterlines} />
      <Center x1={cx} y1={cy - r - 24} x2={cx} y2={cy + r + 24} show={showCenterlines} />
      <circle cx={cx} cy={cy} r={r + 28} fill="#F1F5F9" stroke={ink} strokeWidth="1.3" />
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={ink} strokeWidth="1.3" />
      <rect x={cx - kw / 2} y={cy - r - kh} width={kw} height={kh * 2} fill="#fff" stroke={ink} strokeWidth="1.2" />
      <rect x={560} y={168} width={Math.max(80, L * 2.2)} height={Math.max(18, h * 3.2)} rx={Math.max(8, h * 1.4)} fill={fill} stroke={ink} strokeWidth="1.3" />
      {showDims && (
        <g>
          <Dim x1={cx - r} y1={cy + r + 52} x2={cx + r} y2={cy + r + 52} label={`d = ${d.toFixed(1)}`} lx={cx} ly={cy + r + 70} show />
          <Dim x1={cx - kw / 2} y1={cy - r - kh - 18} x2={cx + kw / 2} y2={cy - r - kh - 18} label={`b = ${b}`} lx={cx} ly={cy - r - kh - 28} show />
          <Label x={560} y={148} anchor="start">{`A 型平键  ${b}×${h}×${L}`}</Label>
          <Label x={560} y={230} anchor="start" fill={mute}>{`工作长度 l = ${n(result, 'l').toFixed(1)} mm`}</Label>
        </g>
      )}
    </g>
  )
}

export function BeltDrawing({ result, showDims, showCenterlines }: Props) {
  const dd1 = n(result, 'dd1')
  const dd2 = n(result, 'dd2')
  const a = n(result, 'a')
  const maxR = Math.max(dd1, dd2) / 2
  const scale = Math.min(0.72, 150 / Math.max(maxR, 1), 420 / Math.max(a + dd1 / 2 + dd2 / 2, 1))
  const r1 = (dd1 / 2) * scale
  const r2 = (dd2 / 2) * scale
  const cx1 = 210
  const cy = 260
  const cx2 = cx1 + a * scale
  return (
    <g>
      <Center x1={cx1 - r1 - 20} y1={cy} x2={cx2 + r2 + 20} y2={cy} show={showCenterlines} />
      <Center x1={cx1} y1={cy - r1 - 20} x2={cx1} y2={cy + r1 + 20} show={showCenterlines} />
      <Center x1={cx2} y1={cy - r2 - 20} x2={cx2} y2={cy + r2 + 20} show={showCenterlines} />
      <path
        d={`M ${cx1} ${cy - r1} L ${cx2} ${cy - r2} A ${r2} ${r2} 0 0 1 ${cx2} ${cy + r2} L ${cx1} ${cy + r1} A ${r1} ${r1} 0 0 1 ${cx1} ${cy - r1}`}
        fill="none"
        stroke={accent}
        strokeWidth="7"
      />
      <circle cx={cx1} cy={cy} r={r1} fill={fill} stroke={ink} strokeWidth="1.3" />
      <circle cx={cx2} cy={cy} r={r2} fill="#F1F5F9" stroke={ink} strokeWidth="1.3" />
      <circle cx={cx1} cy={cy} r={Math.max(8, r1 * 0.22)} fill="#fff" stroke={ink} strokeWidth="1.1" />
      <circle cx={cx2} cy={cy} r={Math.max(8, r2 * 0.18)} fill="#fff" stroke={ink} strokeWidth="1.1" />
      {showDims && (
        <g>
          <Dim x1={cx1} y1={cy + Math.max(r1, r2) + 36} x2={cx2} y2={cy + Math.max(r1, r2) + 36} label={`a = ${a.toFixed(0)} mm`} lx={(cx1 + cx2) / 2} ly={cy + Math.max(r1, r2) + 54} show />
          <Label x={cx1} y={cy - r1 - 16}>{`d_d1 = ${dd1.toFixed(0)}`}</Label>
          <Label x={cx2} y={cy - r2 - 16}>{`d_d2 = ${dd2.toFixed(0)}`}</Label>
          <Label x={760} y={110} anchor="end" fill={mute}>{`${s(result, 'type')} 型 V 带`}</Label>
          <Label x={760} y={132} anchor="end" fill={mute}>{`L_d = ${n(result, 'Ld')} mm`}</Label>
          <Label x={760} y={154} anchor="end" fill={mute}>{`z = ${n(result, 'z')} 根`}</Label>
        </g>
      )}
    </g>
  )
}

export function ChainDrawing({ result, showDims, showCenterlines }: Props) {
  const p = n(result, 'p')
  const z1 = n(result, 'z1')
  const z2 = n(result, 'z2')
  const d1 = (p / Math.sin(Math.PI / Math.max(z1, 3)))
  const d2 = (p / Math.sin(Math.PI / Math.max(z2, 3)))
  const a = 40 * p
  const maxR = Math.max(d1, d2) / 2
  const scale = Math.min(0.55, 140 / Math.max(maxR, 1), 400 / Math.max(a + maxR, 1))
  const r1 = (d1 / 2) * scale
  const r2 = (d2 / 2) * scale
  const cx1 = 200
  const cy = 260
  const cx2 = cx1 + a * scale
  const teeth = (cx: number, r: number, z: number) =>
    Array.from({ length: Math.min(z, 36) }).map((_, i) => {
      const ang = (i / Math.min(z, 36)) * Math.PI * 2
      return <line key={`${cx}-${i}`} x1={cx + (r - 6) * Math.cos(ang)} y1={cy + (r - 6) * Math.sin(ang)} x2={cx + (r + 5) * Math.cos(ang)} y2={cy + (r + 5) * Math.sin(ang)} stroke={ink} strokeWidth="1.2" />
    })
  return (
    <g>
      <Center x1={cx1 - r1 - 18} y1={cy} x2={cx2 + r2 + 18} y2={cy} show={showCenterlines} />
      <path
        d={`M ${cx1} ${cy - r1} L ${cx2} ${cy - r2} A ${r2} ${r2} 0 0 1 ${cx2} ${cy + r2} L ${cx1} ${cy + r1} A ${r1} ${r1} 0 0 1 ${cx1} ${cy - r1}`}
        fill="none"
        stroke={accent}
        strokeWidth="4"
        strokeDasharray="8 5"
      />
      <circle cx={cx1} cy={cy} r={r1} fill={fill} stroke={ink} strokeWidth="1.3" />
      <circle cx={cx2} cy={cy} r={r2} fill="#F1F5F9" stroke={ink} strokeWidth="1.3" />
      {teeth(cx1, r1, z1)}
      {teeth(cx2, r2, z2)}
      <circle cx={cx1} cy={cy} r={Math.max(7, r1 * 0.2)} fill="#fff" stroke={ink} strokeWidth="1.1" />
      <circle cx={cx2} cy={cy} r={Math.max(7, r2 * 0.16)} fill="#fff" stroke={ink} strokeWidth="1.1" />
      {showDims && (
        <g>
          <Label x={cx1} y={cy + r1 + 24}>{`z₁ = ${z1}`}</Label>
          <Label x={cx2} y={cy + r2 + 24}>{`z₂ = ${z2}`}</Label>
          <Label x={760} y={110} anchor="end" fill={mute}>{`${s(result, 'chain')} 滚子链`}</Label>
          <Label x={760} y={132} anchor="end" fill={mute}>{`p = ${p} mm`}</Label>
          <Label x={760} y={154} anchor="end" fill={mute}>{`L_p = ${n(result, 'Lp')} 节`}</Label>
        </g>
      )}
    </g>
  )
}

export function WormDrawing({ result, showDims, showCenterlines }: Props) {
  const d1 = n(result, 'd1')
  const d2 = n(result, 'd2')
  const a = n(result, 'a')
  const scale = Math.min(1.15, 120 / Math.max(d2 / 2, 1), 280 / Math.max(a, 1))
  const r1 = Math.max(16, (d1 / 2) * scale)
  const r2 = Math.max(36, (d2 / 2) * scale)
  const cx = 300
  const cy = 300
  const wormY = cy - a * scale
  return (
    <g>
      <Center x1={cx - r2 - 24} y1={cy} x2={cx + r2 + 24} y2={cy} show={showCenterlines} />
      <Center x1={80} y1={wormY} x2={620} y2={wormY} show={showCenterlines} />
      <Center x1={cx} y1={wormY - r1 - 18} x2={cx} y2={cy + r2 + 18} show={showCenterlines} />
      <circle cx={cx} cy={cy} r={r2} fill="#F1F5F9" stroke={ink} strokeWidth="1.3" />
      <circle cx={cx} cy={cy} r={r2 * 0.78} fill="none" stroke={accent} strokeDasharray="5 3" />
      <circle cx={cx} cy={cy} r={Math.max(10, r2 * 0.16)} fill="#fff" stroke={ink} strokeWidth="1.1" />
      <rect x={90} y={wormY - r1} width={500} height={r1 * 2} rx="3" fill={fill} stroke={ink} strokeWidth="1.3" />
      {Array.from({ length: 10 }).map((_, i) => {
        const x = 120 + i * 42
        return <path key={i} d={`M ${x} ${wormY - r1 + 3} Q ${x + 16} ${wormY} ${x + 32} ${wormY + r1 - 3}`} fill="none" stroke={accent} strokeWidth="1.2" />
      })}
      {showDims && (
        <g>
          <Dim x1={cx + r2 + 28} y1={wormY} x2={cx + r2 + 28} y2={cy} label={`a = ${a.toFixed(1)}`} lx={cx + r2 + 62} ly={(wormY + cy) / 2} show />
          <Label x={120} y={wormY - r1 - 14} anchor="start">{`d₁ = ${d1.toFixed(1)} mm`}</Label>
          <Label x={cx} y={cy + r2 + 28}>{`d₂ = ${d2.toFixed(1)} mm`}</Label>
          <Label x={760} y={110} anchor="end" fill={mute}>{`z₁ = ${n(result, 'z1')}    z₂ = ${n(result, 'z2')}`}</Label>
          <Label x={760} y={132} anchor="end" fill={mute}>{`m = ${n(result, 'm')} mm`}</Label>
          <Label x={760} y={154} anchor="end" fill={mute}>{`γ = ${n(result, 'gamma').toFixed(2)}°`}</Label>
        </g>
      )}
    </g>
  )
}

export function SpringDrawing({ result, showDims, showCenterlines }: Props) {
  const d = n(result, 'd')
  const D = n(result, 'D')
  const turns = n(result, 'n')
  const H0 = n(result, 'H0')
  const scale = Math.min(3.4, 280 / Math.max(H0, 1), 140 / Math.max(D, 1))
  const height = H0 * scale
  const radius = (D / 2) * scale
  const wire = Math.max(4, d * scale)
  const cx = 320
  const top = 110
  const coils = Math.max(4, Math.round(turns))
  const pitch = height / (coils + 1)
  return (
    <g>
      <Center x1={cx} y1={top - 20} x2={cx} y2={top + height + 24} show={showCenterlines} />
      <line x1={cx - radius - 8} y1={top} x2={cx + radius + 8} y2={top} stroke={ink} strokeWidth="2" />
      <line x1={cx - radius - 8} y1={top + height} x2={cx + radius + 8} y2={top + height} stroke={ink} strokeWidth="2" />
      {Array.from({ length: coils }).map((_, i) => {
        const y = top + pitch * (i + 0.7)
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={y}
            rx={radius}
            ry={Math.max(6, pitch * 0.38)}
            fill="none"
            stroke={ink}
            strokeWidth={Math.max(1.4, wire * 0.28)}
          />
        )
      })}
      {showDims && (
        <g>
          <Dim x1={cx + radius + 36} y1={top} x2={cx + radius + 36} y2={top + height} label={`H₀ = ${H0.toFixed(0)}`} lx={cx + radius + 78} ly={top + height / 2} show />
          <Dim x1={cx - radius} y1={top + height + 28} x2={cx + radius} y2={top + height + 28} label={`D = ${D.toFixed(1)}`} lx={cx} ly={top + height + 46} show />
          <Label x={620} y={150} anchor="start">{`d = ${d.toFixed(1)} mm`}</Label>
          <Label x={620} y={174} anchor="start" fill={mute}>{`有效圈数 n = ${turns}`}</Label>
          <Label x={620} y={198} anchor="start" fill={mute}>{`工作变形 f = ${n(result, 'f').toFixed(2)} mm`}</Label>
        </g>
      )}
    </g>
  )
}
