import type { CalcResult } from '../engine/types'
import { gearOutlinePath, polar } from './gearPath'
import {
  BearingDrawing,
  BeltDrawing,
  ChainDrawing,
  KeyDrawing,
  ShaftDrawing,
  SpringDrawing,
  WormDrawing,
} from './MoreDrawings'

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
  ₐ: 'a', ₑ: 'e', ₕ: 'h', ᵢ: 'i', ⱼ: 'j', ₖ: 'k', ₗ: 'l', ₘ: 'm', ₙ: 'n', ₒ: 'o', ₚ: 'p', ᵣ: 'r', ₛ: 's', ₜ: 't', ᵤ: 'u', ᵥ: 'v', ₓ: 'x',
}
const DRAWING_SUP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
}

function drawingLabel(text: string) {
  const nodes: Array<string | { base: string; sub?: string; sup?: string }> = []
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
    const scripted = /[A-Za-zα-ωΑ-Ω]/.test(ch) && (next === '_' || Boolean(DRAWING_SUB[next ?? '']) || Boolean(DRAWING_SUP[next ?? '']) || next === '*')
    if (!scripted) {
      plain += ch
      i += 1
      continue
    }
    flush()
    i += 1
    let sub = ''
    let sup = ''
    if (text[i] === '_') {
      i += 1
      while (i < text.length && /[A-Za-z0-9α-ω]/.test(text[i])) sub += text[i++]
    }
    while (i < text.length && DRAWING_SUB[text[i]]) sub += DRAWING_SUB[text[i++]]
    while (i < text.length && DRAWING_SUP[text[i]]) sup += DRAWING_SUP[text[i++]]
    if (text[i] === '*') {
      sup += '*'
      i += 1
    }
    nodes.push({ base: ch, sub: sub || undefined, sup: sup || undefined })
  }
  flush()
  return nodes.map((node, index) => {
    if (typeof node === 'string') return node
    return (
      <tspan key={index}>
        <tspan fontStyle="italic">{node.base}</tspan>
        {node.sub && <tspan baselineShift="sub" fontSize="9" dx="-0.6">{node.sub}</tspan>}
        {node.sup && <tspan baselineShift="super" fontSize="9" dx={node.sub ? "-0.4" : "-0.6"}>{node.sup}</tspan>}
      </tspan>
    )
  })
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
    <text
      x={x}
      y={y}
      fill={color}
      fontSize="13"
      textAnchor={anchor}
      stroke="#ffffff"
      strokeWidth="4"
      paintOrder="stroke"
    >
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
      <Label x={lx} y={ly}>
        {label}
      </Label>
    </g>
  )
}

function Center({ x1, y1, x2, y2, show }: { x1: number; y1: number; x2: number; y2: number; show: boolean }) {
  if (!show) return null
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={thin} strokeWidth="0.8" strokeDasharray="7 4 1.5 4" />
}

function n(result: CalcResult, key: string): number {
  return Number(result.drawing[key] ?? 0)
}

function s(result: CalcResult, key: string): string {
  return String(result.drawing[key] ?? '')
}

function GearPair({ result, showDims, showCenterlines }: Props) {
  const z1 = n(result, 'z1')
  const z2 = n(result, 'z2')
  const m = n(result, 'm')
  const d1 = n(result, 'd1')
  const d2 = n(result, 'd2')
  const da1 = n(result, 'da1')
  const da2 = n(result, 'da2')
  const df1 = n(result, 'df1')
  const df2 = n(result, 'df2')
  const a = n(result, 'a')
  const beta = n(result, 'beta')
  const Fa = n(result, 'Fa')
  const helical = result.partId === 'helical-gear'
  const maxR = Math.max(da1, da2) / 2
  const scale = Math.min(132 / maxR, 1.45)
  const cx1 = 292
  const cy = 248
  const cx2 = cx1 + a * scale
  const rot2 = 180 - 180 / Math.max(z2, 1)
  const rTip1 = (da1 / 2) * scale
  const rTip2 = (da2 / 2) * scale
  const bottom = cy + Math.max(rTip1, rTip2)

  return (
    <g>
      <Center x1={cx1 - rTip1 - 16} y1={cy} x2={cx2 + rTip2 + 16} y2={cy} show={showCenterlines} />
      <Center x1={cx1} y1={cy - rTip1 - 16} x2={cx1} y2={cy + rTip1 + 16} show={showCenterlines} />
      <Center x1={cx2} y1={cy - rTip2 - 16} x2={cx2} y2={cy + rTip2 + 16} show={showCenterlines} />

      <path d={gearOutlinePath(cx1, cy, z1, m * (d1 / (m * z1)), 0, scale)} fill={fill} stroke={ink} strokeWidth="1.3" />
      <path d={gearOutlinePath(cx2, cy, z2, m * (d2 / (m * z2)), rot2, scale)} fill="#F1F5F9" stroke={ink} strokeWidth="1.3" />

      <circle cx={cx1} cy={cy} r={(d1 / 2) * scale} fill="none" stroke={accent} strokeWidth="1" strokeDasharray="5 3" />
      <circle cx={cx2} cy={cy} r={(d2 / 2) * scale} fill="none" stroke={accent} strokeWidth="1" strokeDasharray="5 3" />
      <circle cx={cx1} cy={cy} r={(df1 / 2) * scale} fill="none" stroke={thin} strokeWidth="0.9" />
      <circle cx={cx2} cy={cy} r={(df2 / 2) * scale} fill="none" stroke={thin} strokeWidth="0.9" />
      <circle cx={cx1} cy={cy} r={Math.max(8, m * scale * 1.1)} fill="#fff" stroke={ink} strokeWidth="1.1" />
      <circle cx={cx2} cy={cy} r={Math.max(8, m * scale * 1.1)} fill="#fff" stroke={ink} strokeWidth="1.1" />

      {helical && (
        <g>
          <Label x={cx1} y={cy + rTip1 + 22} fill={accent}>{`β = ${beta.toFixed(1)}°`}</Label>
          <line
            x1={cx2 + rTip2 + 18}
            y1={cy - 28}
            x2={cx2 + rTip2 + 62}
            y2={cy - 28}
            stroke="#B45309"
            strokeWidth="1.6"
            markerEnd="url(#arrowAmber)"
          />
          <Label x={cx2 + rTip2 + 40} y={cy - 36} fill="#B45309">{`F_a = ${Fa.toFixed(0)} N`}</Label>
        </g>
      )}

      <Dim
        x1={cx1}
        y1={bottom + 28}
        x2={cx2}
        y2={bottom + 28}
        label={`a = ${a.toFixed(2)} mm`}
        lx={(cx1 + cx2) / 2}
        ly={bottom + 46}
        show={showDims}
      />
      <Dim
        x1={cx1 - (d1 / 2) * scale}
        y1={72}
        x2={cx1 + (d1 / 2) * scale}
        y2={72}
        label={`d₁ = ${d1.toFixed(2)}`}
        lx={cx1}
        ly={54}
        show={showDims}
      />
      <Dim
        x1={cx2 - (d2 / 2) * scale}
        y1={72}
        x2={cx2 + (d2 / 2) * scale}
        y2={72}
        label={`d₂ = ${d2.toFixed(2)}`}
        lx={cx2}
        ly={54}
        show={showDims}
      />

      {showDims && (
        <g>
          <Label x={28} y={112} anchor="start" fill={mute}>{`dₐ₁ = ${da1.toFixed(2)}`}</Label>
          <Label x={28} y={138} anchor="start" fill={mute}>{`d_f₁ = ${df1.toFixed(2)}`}</Label>
          <Label x={28} y={164} anchor="start" fill={mute}>{`z₁ = ${z1}`}</Label>
          <Label x={872} y={112} anchor="end" fill={mute}>{`dₐ₂ = ${da2.toFixed(2)}`}</Label>
          <Label x={872} y={138} anchor="end" fill={mute}>{`d_f₂ = ${df2.toFixed(2)}`}</Label>
          <Label x={872} y={164} anchor="end" fill={mute}>{`z₂ = ${z2}`}</Label>
          <Label x={450} y={bottom + 72} fill={mute}>{`m = ${m.toFixed(2)} mm    齿宽 b = ${n(result, 'b').toFixed(2)} mm`}</Label>
        </g>
      )}
    </g>
  )
}

function Bevel({ result, showDims, showCenterlines }: Props) {
  const delta1 = n(result, 'delta1')
  const delta2 = n(result, 'delta2')
  const R = n(result, 'R')
  const d1 = n(result, 'd1')
  const d2 = n(result, 'd2')
  const b = n(result, 'b')
  const d1r = (delta1 * Math.PI) / 180
  const d2r = (delta2 * Math.PI) / 180
  const scale = Math.min(168 / Math.max(R, 1), 2.05)
  const ox = 338
  const oy = 318
  const len = R * scale
  const face = Math.max(10, b * scale * 0.55)

  const pTop = polar(ox, oy, len, -d1r)
  const pBot = polar(ox, oy, len, d1r)
  const gLeft = polar(ox, oy, len, -Math.PI / 2 - d2r)
  const gRight = polar(ox, oy, len, -Math.PI / 2 + d2r)
  const pBack: [number, number] = [(pTop[0] + pBot[0]) / 2, (pTop[1] + pBot[1]) / 2]
  const gBack: [number, number] = [(gLeft[0] + gRight[0]) / 2, (gLeft[1] + gRight[1]) / 2]

  const shaft1a = polar(pBack[0], pBack[1], 6, 0)
  const shaft1b = polar(pBack[0], pBack[1], 62, 0)
  const shaft2a = polar(gBack[0], gBack[1], 6, -Math.PI / 2)
  const shaft2b = polar(gBack[0], gBack[1], 62, -Math.PI / 2)

  return (
    <g>
      <Center x1={ox - 24} y1={oy} x2={shaft1b[0] + 16} y2={oy} show={showCenterlines} />
      <Center x1={ox} y1={oy + 24} x2={ox} y2={shaft2b[1] - 16} show={showCenterlines} />

      <polygon
        points={`${ox},${oy} ${pTop[0]},${pTop[1]} ${pBot[0]},${pBot[1]}`}
        fill={fill}
        stroke={ink}
        strokeWidth="1.3"
      />
      <polygon
        points={`${ox},${oy} ${gLeft[0]},${gLeft[1]} ${gRight[0]},${gRight[1]}`}
        fill="#F1F5F9"
        stroke={ink}
        strokeWidth="1.3"
      />
      <line x1={ox} y1={oy} x2={pTop[0]} y2={pTop[1]} stroke={accent} strokeDasharray="5 3" />
      <line x1={pTop[0]} y1={pTop[1]} x2={pBot[0]} y2={pBot[1]} stroke={ink} strokeWidth="1.2" />
      <line x1={gLeft[0]} y1={gLeft[1]} x2={gRight[0]} y2={gRight[1]} stroke={ink} strokeWidth="1.2" />

      {Array.from({ length: 5 }).map((_, i) => {
        const t = 0.18 + i * 0.14
        const x = pTop[0] + (pBot[0] - pTop[0]) * t
        const y = pTop[1] + (pBot[1] - pTop[1]) * t
        return <line key={`t1-${i}`} x1={x} y1={y} x2={x + face * 0.35} y2={y} stroke={mute} strokeWidth="1" />
      })}
      {Array.from({ length: 5 }).map((_, i) => {
        const t = 0.18 + i * 0.14
        const x = gLeft[0] + (gRight[0] - gLeft[0]) * t
        const y = gLeft[1] + (gRight[1] - gLeft[1]) * t
        return <line key={`t2-${i}`} x1={x} y1={y} x2={x} y2={y - face * 0.35} stroke={mute} strokeWidth="1" />
      })}

      <rect
        x={shaft1a[0]}
        y={oy - 10}
        width={shaft1b[0] - shaft1a[0]}
        height={20}
        fill="#fff"
        stroke={ink}
        strokeWidth="1.2"
      />
      <rect
        x={ox - 10}
        y={shaft2b[1]}
        width={20}
        height={shaft2a[1] - shaft2b[1]}
        fill="#fff"
        stroke={ink}
        strokeWidth="1.2"
      />

      {showDims && (
        <g>
          <Label x={ox + 36} y={pBot[1] + 28}>{`δ₁ = ${delta1.toFixed(2)}°`}</Label>
          <Label x={gLeft[0] - 16} y={oy - 8} anchor="end">{`δ₂ = ${delta2.toFixed(2)}°`}</Label>
          <Label x={pTop[0] + 18} y={pTop[1] - 18} anchor="start">{`R = ${R.toFixed(2)} mm`}</Label>
          <Label x={shaft1b[0] + 8} y={oy + 28} anchor="start">{`d₁ = ${d1.toFixed(2)} mm`}</Label>
          <Label x={gBack[0] - 28} y={shaft2b[1] + 4} anchor="end">{`d₂ = ${d2.toFixed(2)} mm`}</Label>
          <Label x={700} y={120} anchor="start" fill={mute}>正交轴交角 Σ = 90°</Label>
          <Label x={700} y={142} anchor="start" fill={mute}>{`齿宽 b = ${b.toFixed(2)} mm`}</Label>
        </g>
      )}
    </g>
  )
}

function BallScrew({ result, showDims, showCenterlines }: Props) {
  const d0 = n(result, 'd0')
  const Ph = n(result, 'Ph')
  const Dw = n(result, 'Dw')
  const Lb = n(result, 'Lb')
  const y = 236
  const x0 = 90
  const shaftW = 620
  const r = 28
  const nutX = 348
  const nutW = 150
  const nutH = 92

  const helix: string[] = []
  for (let i = 0; i < 18; i += 1) {
    const x = x0 + 16 + i * 32
    helix.push(`M ${x} ${y - r + 4} Q ${x + 16} ${y} ${x + 32} ${y + r - 4}`)
  }

  return (
    <g>
      <Center x1={x0 - 20} y1={y} x2={x0 + shaftW + 30} y2={y} show={showCenterlines} />
      <rect x={x0} y={y - r} width={shaftW} height={r * 2} rx="4" fill={fill} stroke={ink} strokeWidth="1.3" />
      <path d={helix.join(' ')} fill="none" stroke={accent} strokeWidth="1.2" />
      <rect x={nutX} y={y - nutH / 2} width={nutW} height={nutH} rx="4" fill="#fff" stroke={ink} strokeWidth="1.4" />
      <rect x={nutX - 16} y={y - nutH / 2 - 10} width={18} height={nutH + 20} fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={nutX + 28 + i * 22} cy={y - 10} r={7} fill="#E2E8F0" stroke={ink} strokeWidth="1" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <circle key={`b${i}`} cx={nutX + 40 + i * 22} cy={y + 16} r={7} fill="#E2E8F0" stroke={ink} strokeWidth="1" />
      ))}
      <rect x={x0 - 18} y={y - 40} width="18" height="80" fill="#F1F5F9" stroke={ink} strokeWidth="1.2" />
      <rect x={x0 + shaftW} y={y - 40} width="18" height="80" fill="#F1F5F9" stroke={ink} strokeWidth="1.2" />

      {showDims && (
        <g>
          <Dim
            x1={x0}
            y1={y + 118}
            x2={x0 + shaftW}
            y2={y + 118}
            label={`支承距 L_b = ${Lb.toFixed(0)} mm`}
            lx={x0 + shaftW / 2}
            ly={y + 138}
            show
          />
          <Dim x1={x0 + 48} y1={y - r} x2={x0 + 48} y2={y + r} label="" lx={0} ly={0} show />
          <Label x={x0 + 58} y={y - r - 12} anchor="start">{`d₀ = ${d0.toFixed(1)} mm`}</Label>
          <Label x={nutX + nutW / 2} y={y - nutH / 2 - 18}>{`法兰螺母    钢球 D_w = ${Dw.toFixed(3)} mm`}</Label>
          <Label x={x0 + 168} y={y + r + 28}>{`导程 P_h = ${Ph.toFixed(1)} mm`}</Label>
          <Label x={820} y={96} anchor="end" fill={mute}>{s(result, 'model')}</Label>
          <Label x={820} y={118} anchor="end" fill={mute}>{`ψ = ${n(result, 'psi').toFixed(2)}°`}</Label>
        </g>
      )}
    </g>
  )
}

function Trapezoidal({ result, showDims, showCenterlines }: Props) {
  const d = n(result, 'd')
  const P = n(result, 'P')
  const d2 = n(result, 'd2')
  const d3 = n(result, 'd3')
  const H = n(result, 'nutHeight')
  const y = 268
  const x0 = 56
  const shaftW = 430
  const r = 26

  const teeth: string[] = []
  for (let i = 0; i < 12; i += 1) {
    const x = x0 + 20 + i * 28
    teeth.push(`M ${x} ${y - r} L ${x + 8} ${y - r - 10} L ${x + 18} ${y - r - 10} L ${x + 26} ${y - r}`)
    teeth.push(`M ${x} ${y + r} L ${x + 8} ${y + r + 10} L ${x + 18} ${y + r + 10} L ${x + 26} ${y + r}`)
  }

  const zx = 690
  const zy = 268
  return (
    <g>
      <Center x1={x0 - 16} y1={y} x2={x0 + shaftW + 20} y2={y} show={showCenterlines} />
      <rect x={x0} y={y - r} width={shaftW} height={r * 2} fill={fill} stroke={ink} strokeWidth="1.3" />
      <path d={teeth.join(' ')} fill="none" stroke={ink} strokeWidth="1.2" />
      <rect x={236} y={y - 58} width={120} height={116} fill="#FEF3C7" stroke={ink} strokeWidth="1.3" />
      <Label x={296} y={y + 4} fill={mute}>青铜螺母</Label>

      <rect x={548} y={128} width={300} height={292} fill="#fff" stroke="#E2E8F0" />
      <Label x={698} y={152} fill={ink}>30° 牙型放大</Label>
      <Center x1={zx} y1={176} x2={zx} y2={392} show={showCenterlines} />
      <path
        d={`M ${zx - 70} ${zy + 50} L ${zx - 38} ${zy - 46} L ${zx + 38} ${zy - 46} L ${zx + 70} ${zy + 50} Z`}
        fill="#F8FAFC"
        stroke={ink}
        strokeWidth="1.3"
      />
      <path d={`M ${zx - 54} ${zy + 8} L ${zx + 54} ${zy + 8}`} stroke={accent} strokeDasharray="4 3" />
      {showDims && (
        <g>
          <Label x={zx} y={zy - 58}>牙顶</Label>
          <Label x={zx + 92} y={zy + 8} anchor="start">15°</Label>
          <Dim x1={zx - 70} y1={zy + 68} x2={zx + 70} y2={zy + 68} label={`P = ${P.toFixed(1)} mm`} lx={zx} ly={zy + 86} show />
          <Label x={x0} y={y - r - 28} anchor="start">{`d = ${d.toFixed(1)}    d₂ = ${d2.toFixed(2)}    d₃ = ${d3.toFixed(2)}`}</Label>
          <Label x={x0} y={y + r + 36} anchor="start">{`螺母高度 H = ${H.toFixed(0)} mm`}</Label>
          <Label x={x0} y={y + r + 56} anchor="start">{`${s(result, 'designation')}    ψ = ${n(result, 'psi').toFixed(2)}°`}</Label>
        </g>
      )}
    </g>
  )
}

function Bolt({ result, showDims, showCenterlines }: Props) {
  const kind = result.partId
  const d = n(result, 'd')
  const L = n(result, 'L')
  const b = n(result, 'b')
  const sDim = n(result, 's')
  const k = n(result, 'k')
  const dk = n(result, 'dk')
  const P = n(result, 'P')
  const scale = Math.min(6.2, 360 / (k + L + 6))
  const cx = 280
  const top = 70
  const shankW = Math.max(18, d * scale)
  const headH = Math.max(16, k * scale)
  const headW = Math.max(shankW + 10, dk * scale)
  const length = L * scale
  const threadH = Math.min(length - 8, b * scale)

  return (
    <g>
      <Center x1={cx} y1={top - 16} x2={cx} y2={top + headH + length + 28} show={showCenterlines} />
      {kind === 'hex-bolt' && (
        <polygon
          points={`${cx - headW / 2},${top + headH} ${cx - headW / 2},${top + 10} ${cx - headW / 2 + 14},${top} ${cx + headW / 2 - 14},${top} ${cx + headW / 2},${top + 10} ${cx + headW / 2},${top + headH}`}
          fill={fill}
          stroke={ink}
          strokeWidth="1.3"
        />
      )}
      {kind === 'socket-cap' && (
        <g>
          <rect x={cx - headW / 2} y={top} width={headW} height={headH} rx="2" fill={fill} stroke={ink} strokeWidth="1.3" />
          <rect
            x={cx - Math.max(10, sDim * scale * 0.55)}
            y={top + 8}
            width={Math.max(20, sDim * scale * 1.1)}
            height={Math.max(10, headH * 0.42)}
            fill="#fff"
            stroke={ink}
            strokeWidth="1"
          />
        </g>
      )}
      {kind === 'countersunk' && (
        <g>
          <polygon
            points={`${cx - headW / 2},${top} ${cx + headW / 2},${top} ${cx + shankW / 2},${top + headH} ${cx - shankW / 2},${top + headH}`}
            fill={fill}
            stroke={ink}
            strokeWidth="1.3"
          />
          <rect
            x={cx - Math.max(9, sDim * scale * 0.5)}
            y={top + 5}
            width={Math.max(18, sDim * scale)}
            height={Math.max(8, headH * 0.38)}
            fill="#fff"
            stroke={ink}
            strokeWidth="1"
          />
        </g>
      )}
      <rect x={cx - shankW / 2} y={top + headH} width={shankW} height={Math.max(8, length - threadH)} fill="#fff" stroke={ink} strokeWidth="1.2" />
      <rect x={cx - shankW / 2} y={top + headH + length - threadH} width={shankW} height={threadH} fill={fill} stroke={ink} strokeWidth="1.2" />
      {Array.from({ length: Math.max(5, Math.round(threadH / 9)) }).map((_, i) => {
        const y = top + headH + length - threadH + 7 + i * 9
        if (y > top + headH + length - 4) return null
        return <line key={i} x1={cx - shankW / 2} y1={y} x2={cx + shankW / 2} y2={y + 3} stroke={mute} strokeWidth="0.9" />
      })}

      {showDims && (
        <g>
          <Dim
            x1={cx + headW / 2 + 26}
            y1={top}
            x2={cx + headW / 2 + 26}
            y2={top + headH}
            label={`k = ${k.toFixed(1)}`}
            lx={cx + headW / 2 + 68}
            ly={top + headH / 2 + 4}
            show
          />
          <Dim
            x1={cx + shankW / 2 + 54}
            y1={top + headH}
            x2={cx + shankW / 2 + 54}
            y2={top + headH + length}
            label={`L = ${L.toFixed(0)}`}
            lx={cx + shankW / 2 + 92}
            ly={top + headH + length / 2}
            show
          />
          <Dim
            x1={cx - shankW / 2 - 28}
            y1={top + headH + length - threadH}
            x2={cx - shankW / 2 - 28}
            y2={top + headH + length}
            label={`b = ${b.toFixed(1)}`}
            lx={cx - shankW / 2 - 68}
            ly={top + headH + length - threadH / 2}
            show
          />
          <Dim
            x1={cx - shankW / 2}
            y1={top + headH + length + 22}
            x2={cx + shankW / 2}
            y2={top + headH + length + 22}
            label={`d = ${d.toFixed(0)}`}
            lx={cx}
            ly={top + headH + length + 40}
            show
          />
          <Label x={560} y={150} anchor="start">{`s = ${sDim.toFixed(1)} mm`}</Label>
          <Label x={560} y={174} anchor="start">{kind === 'hex-bolt' ? `e = ${dk.toFixed(2)} mm` : `d_k = ${dk.toFixed(2)} mm`}</Label>
          <Label x={560} y={198} anchor="start">{`P = ${P.toFixed(2)} mm`}</Label>
          <Label x={560} y={222} anchor="start">{`M${d.toFixed(0)}`}</Label>
          {kind === 'countersunk' && <Label x={560} y={246} anchor="start">沉头角 90°</Label>}
        </g>
      )}
    </g>
  )
}

export function PartDrawing({ result, showDims, showCenterlines }: Props) {
  return (
    <svg viewBox="0 0 900 540" className="cad-svg" role="img" aria-label="参数化工程图">
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill={accent} />
        </marker>
        <marker id="arrowAmber" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#B45309" />
        </marker>
      </defs>
      {(result.partId === 'spur-gear' || result.partId === 'helical-gear') && (
        <GearPair result={result} showDims={showDims} showCenterlines={showCenterlines} />
      )}
      {result.partId === 'bevel-gear' && <Bevel result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'ball-screw' && <BallScrew result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'trapezoidal-screw' && <Trapezoidal result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {(result.partId === 'hex-bolt' || result.partId === 'socket-cap' || result.partId === 'countersunk') && (
        <Bolt result={result} showDims={showDims} showCenterlines={showCenterlines} />
      )}
      {result.partId === 'shaft' && <ShaftDrawing result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'ball-bearing' && <BearingDrawing result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'parallel-key' && <KeyDrawing result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'v-belt' && <BeltDrawing result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'roller-chain' && <ChainDrawing result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'worm-gear' && <WormDrawing result={result} showDims={showDims} showCenterlines={showCenterlines} />}
      {result.partId === 'compression-spring' && <SpringDrawing result={result} showDims={showDims} showCenterlines={showCenterlines} />}
    </svg>
  )
}
