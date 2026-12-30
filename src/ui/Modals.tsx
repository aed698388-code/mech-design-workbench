import { useState } from 'react'
import {
  BALL_BEARINGS,
  KEY_LENGTHS,
  ROLLER_CHAINS,
  SHAFT_MATERIALS,
  SPRING_MATERIALS,
  VBELT_TYPES,
  WORM_WHEEL_MATERIALS,
} from '../engine/moreTables'
import {
  BALL_SCREW_SPECS,
  BOLT_GRADES,
  GEAR_MATERIALS,
  KA_DRIVEN_EXAMPLES,
  KA_DRIVEN_MACHINES,
  KA_PRIME_EXAMPLES,
  KA_PRIME_MOVERS,
  KA_TABLE,
  METRIC_THREADS,
  MODULE_SERIES_I,
  MODULE_SERIES_II,
  TRAPEZOIDAL_SPECS,
  YFA_YSA_TABLE,
} from '../engine/tables'
import type { WorkbenchState } from '../engine/params'
import { isBoltPart, isGearPart } from '../engine'
import { MathText } from './MathText'
import { TermText } from './TermText'

interface KAProps {
  state: WorkbenchState
  onClose: () => void
  onApply: (ka: number, prime: number, driven: number) => void
}

export function KAModal({ state, onClose, onApply }: KAProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-labelledby="ka-title">
        <header>
          <h2 id="ka-title"><TermText text="工况系数 K_A 表" /></h2>
          <button type="button" className="btn" onClick={onClose}>关闭</button>
        </header>
        <div className="body">
          <p className="ka-help">
            <TermText text="按濮良贵《机械设计》第十版，工况系数 K_A 由原动机特性与工作机载荷特性确定。单击单元格即可写入当前计算。" />
          </p>
          <table className="ka-grid">
            <thead>
              <tr>
                <th>原动机 \ 工作机</th>
                {KA_DRIVEN_MACHINES.map((name) => (
                  <th key={name}>{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {KA_PRIME_MOVERS.map((prime, i) => (
                <tr key={prime}>
                  <th>{prime}</th>
                  {KA_TABLE[i].map((ka, j) => (
                    <td
                      key={`${i}-${j}`}
                      className={`cell ${state.ui.kaPrime === i && state.ui.kaDriven === j ? 'active' : ''}`}
                      onClick={() => onApply(ka, i, j)}
                    >
                      {ka.toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="ka-help" style={{ marginTop: 12 }}>
            原动机示例：{KA_PRIME_EXAMPLES.join('；')}。工作机示例：{KA_DRIVEN_EXAMPLES.join('；')}。
          </p>
        </div>
      </div>
    </div>
  )
}

const TABS = [
  { id: 'modules', label: '标准模数' },
  { id: 'materials', label: '齿轮材料' },
  { id: 'yfa', label: 'Y_Fa / Y_Sa' },
  { id: 'ball', label: '滚珠丝杠' },
  { id: 'trap', label: '梯形螺纹' },
  { id: 'grade', label: '螺栓性能等级' },
  { id: 'thread', label: '普通螺纹' },
  { id: 'shaft', label: '轴材料' },
  { id: 'bearing', label: '深沟球轴承' },
  { id: 'key', label: '平键长度' },
  { id: 'belt', label: 'V带带型' },
  { id: 'chain', label: '滚子链' },
  { id: 'worm', label: '蜗轮材料' },
  { id: 'spring', label: '弹簧材料' },
] as const

interface StdProps {
  state: WorkbenchState
  onClose: () => void
  onChange: (next: WorkbenchState) => void
}

export function StandardsModal({ state, onClose, onChange }: StdProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('modules')

  const applyGear = (patch: Record<string, string | number>) => {
    if (!isGearPart(state.partId)) return
    const id = state.partId
    onChange({ ...state, gears: { ...state.gears, [id]: { ...state.gears[id], ...patch } } })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-labelledby="std-title">
        <header>
          <h2 id="std-title">国标参数与材料表</h2>
          <button type="button" className="btn" onClick={onClose}>关闭</button>
        </header>
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              <MathText text={t.label} interactive={false} />
            </button>
          ))}
        </div>
        <div className="body">
          {tab === 'modules' && (
            <table className="lookup">
              <thead><tr><th>系列</th><th>模数 m / mm</th></tr></thead>
              <tbody>
                {MODULE_SERIES_I.map((m) => (
                  <tr key={`i-${m}`} className="clickable" onClick={() => applyGear({ m })}>
                    <td>第 I 系列</td><td>{m}</td>
                  </tr>
                ))}
                {MODULE_SERIES_II.map((m) => (
                  <tr key={`ii-${m}`}><td>第 II 系列</td><td>{m}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'materials' && (
            <table className="lookup">
              <thead><tr><th>材料</th><th>热处理</th><th>硬度</th><th><TermText text="σ_Hlim" /></th><th><TermText text="σ_Flim" /></th></tr></thead>
              <tbody>
                {GEAR_MATERIALS.map((m) => (
                  <tr key={m.id} className="clickable" onClick={() => applyGear({ mat1: m.id })}>
                    <td>{m.name}</td><td>{m.heat}</td><td>{m.hardness}</td><td>{m.sigmaHlim}</td><td>{m.sigmaFlim}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'yfa' && (
            <table className="lookup">
              <thead><tr><th><TermText text="z 或 z_v" /></th><th><TermText text="Y_Fa" /></th><th><TermText text="Y_Sa" /></th></tr></thead>
              <tbody>
                {YFA_YSA_TABLE.map((r) => (
                  <tr key={r.z}><td>{r.z}</td><td>{r.yFa}</td><td>{r.ySa}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'ball' && (
            <table className="lookup">
              <thead><tr><th>型号</th><th><TermText text="d₀" /></th><th><TermText text="P_h" /></th><th><TermText text="D_w" /></th><th><TermText text="C_a / kN" /></th><th><TermText text="C_0a / kN" /></th></tr></thead>
              <tbody>
                {BALL_SCREW_SPECS.map((s) => (
                  <tr
                    key={s.model}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'ball-screw', ball: { ...state.ball, model: s.model } })}
                  >
                    <td>{s.model}</td><td>{s.d0}</td><td>{s.Ph}</td><td>{s.Dw}</td><td>{s.Ca}</td><td>{s.C0a}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'trap' && (
            <table className="lookup">
              <thead><tr><th>标记</th><th><TermText text="d" /></th><th>P</th><th><TermText text="d₂" /></th><th><TermText text="d₃" /></th></tr></thead>
              <tbody>
                {TRAPEZOIDAL_SPECS.map((s) => (
                  <tr
                    key={s.designation}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'trapezoidal-screw', trapezoidal: { ...state.trapezoidal, designation: s.designation } })}
                  >
                    <td>{s.designation}</td><td>{s.d}</td><td>{s.P}</td><td>{s.d2}</td><td>{s.d3.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'grade' && (
            <table className="lookup">
              <thead><tr><th><TermText text="性能等级" /></th><th><TermText text="σ_b / MPa" /></th><th><TermText text="σ_s / MPa" /></th></tr></thead>
              <tbody>
                {BOLT_GRADES.map((g) => (
                  <tr
                    key={g.grade}
                    className="clickable"
                    onClick={() => {
                      if (!isBoltPart(state.partId)) return
                      const id = state.partId
                      onChange({ ...state, bolts: { ...state.bolts, [id]: { ...state.bolts[id], grade: g.grade } } })
                    }}
                  >
                    <td>{g.grade}</td><td>{g.sigmaB}</td><td>{g.sigmaS}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'shaft' && (
            <table className="lookup">
              <thead><tr><th>材料</th><th><TermText text="[τ] / MPa" /></th><th><TermText text="[σ₋₁] / MPa" /></th></tr></thead>
              <tbody>
                {SHAFT_MATERIALS.map((m) => (
                  <tr
                    key={m.id}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'shaft', shaft: { ...state.shaft, mat: m.id } })}
                  >
                    <td>{m.name}</td><td>{m.tau}</td><td>{m.sigma}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'bearing' && (
            <table className="lookup">
              <thead><tr><th>型号</th><th>d</th><th>D</th><th>B</th><th>C / kN</th><th>C₀ / kN</th></tr></thead>
              <tbody>
                {BALL_BEARINGS.map((b) => (
                  <tr
                    key={b.model}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'ball-bearing', bearing: { ...state.bearing, model: b.model } })}
                  >
                    <td>{b.model}</td><td>{b.d}</td><td>{b.D}</td><td>{b.B}</td><td>{b.C}</td><td>{b.C0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'key' && (
            <table className="lookup">
              <thead><tr><th>标准键长 L / mm</th></tr></thead>
              <tbody>
                {KEY_LENGTHS.map((L) => (
                  <tr
                    key={L}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'parallel-key', key: { ...state.key, L } })}
                  >
                    <td>{L}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'belt' && (
            <table className="lookup">
              <thead><tr><th>带型</th><th>最小基准直径</th><th>常用直径</th></tr></thead>
              <tbody>
                {VBELT_TYPES.map((t) => (
                  <tr
                    key={t.id}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'v-belt', belt: { ...state.belt, type: t.id, dd1: t.ddDefault } })}
                  >
                    <td>{t.name}</td><td>{t.ddMin}</td><td>{t.ddDefault}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'chain' && (
            <table className="lookup">
              <thead><tr><th>链号</th><th>节距 p / mm</th><th>极限拉伸载荷 Q / N</th></tr></thead>
              <tbody>
                {ROLLER_CHAINS.map((c) => (
                  <tr
                    key={c.id}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'roller-chain', chain: { ...state.chain, chain: c.id } })}
                  >
                    <td>{c.id}</td><td>{c.p}</td><td>{c.Q}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'worm' && (
            <table className="lookup">
              <thead><tr><th>蜗轮材料</th><th><TermText text="[σ_H] / MPa" /></th><th><TermText text="[σ_F] / MPa" /></th></tr></thead>
              <tbody>
                {WORM_WHEEL_MATERIALS.map((m) => (
                  <tr
                    key={m.id}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'worm-gear', worm: { ...state.worm, mat: m.id } })}
                  >
                    <td>{m.name}</td><td>{m.sigmaH}</td><td>{m.sigmaF}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'spring' && (
            <table className="lookup">
              <thead><tr><th>材料</th><th><TermText text="[τ] / MPa" /></th><th>G / MPa</th></tr></thead>
              <tbody>
                {SPRING_MATERIALS.map((m) => (
                  <tr
                    key={m.id}
                    className="clickable"
                    onClick={() => onChange({ ...state, partId: 'compression-spring', spring: { ...state.spring, mat: m.id } })}
                  >
                    <td>{m.name}</td><td>{m.tau}</td><td>{m.G}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'thread' && (
            <table className="lookup">
              <thead><tr><th>规格</th><th>P</th><th><TermText text="d₂" /></th><th><TermText text="d₁" /></th><th><TermText text="A_s / mm²" /></th></tr></thead>
              <tbody>
                {METRIC_THREADS.map((t) => (
                  <tr
                    key={t.d}
                    className="clickable"
                    onClick={() => {
                      if (!isBoltPart(state.partId)) return
                      if (state.partId === 'countersunk' && t.d > 20) return
                      const id = state.partId
                      onChange({ ...state, bolts: { ...state.bolts, [id]: { ...state.bolts[id], d: t.d } } })
                    }}
                  >
                    <td>M{t.d}</td><td>{t.P}</td><td>{t.d2}</td><td>{t.d1}</td><td>{t.As}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
