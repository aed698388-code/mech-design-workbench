import {
  BALL_SCREW_SPECS,
  BOLT_GRADES,
  GEAR_MATERIALS,
  METRIC_THREADS,
  MODULE_SERIES_I,
  NUT_MATERIALS,
  RELATIVE_STIFFNESS,
  SCREW_SHAFT_MATERIALS,
  SUPPORT_MODES,
  TRAPEZOIDAL_SPECS,
} from '../engine/tables'
import type { WorkbenchState } from '../engine/params'
import { isBoltPart, isGearPart } from '../engine'
import { CheckField, NumberField, SelectField } from './fields'
import { TermText } from './TermText'
import { MoreInspector } from './InspectorMore'

interface Props {
  state: WorkbenchState
  onChange: (next: WorkbenchState) => void
  onOpenKA: () => void
  className?: string
}

export function Inspector({ state, onChange, onOpenKA, className }: Props) {
  const id = state.partId
  const panelClass = className ? `inspector ${className}` : 'inspector'

  if (isGearPart(id)) {
    const p = state.gears[id]
    const set = (patch: Partial<typeof p>) =>
      onChange({ ...state, gears: { ...state.gears, [id]: { ...p, ...patch } } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="功率 P (kW)" value={p.P} step={0.1} min={0.1} onChange={(P) => set({ P })} />
          <NumberField label="转速 n₁ (r/min)" value={p.n1} step={10} min={1} onChange={(n1) => set({ n1 })} />
          <div className="field">
            <div className="field-label"><TermText text="工况系数 K_A" /></div>
            <div className="ka-row">
              <input
                type="number"
                aria-label="工况系数 K_A"
                step={0.05}
                min={1}
                max={2.25}
                value={p.KA}
                onChange={(e) => set({ KA: Number(e.target.value) })}
              />
              <button type="button" className="btn" onClick={onOpenKA}>
                查工况系数表
              </button>
            </div>
          </div>
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="模数 m (mm)"
            value={String(p.m)}
            options={MODULE_SERIES_I.map((m) => ({ value: String(m), label: String(m) }))}
            onChange={(m) => set({ m: Number(m) })}
          />
          <NumberField label="小齿轮齿数 z₁" value={p.z1} step={1} min={8} max={200} onChange={(z1) => set({ z1 })} />
          <NumberField label="大齿轮齿数 z₂" value={p.z2} step={1} min={8} max={300} onChange={(z2) => set({ z2 })} />
          {id === 'helical-gear' && (
            <NumberField label="螺旋角 β (°)" value={p.beta} step={0.5} min={8} max={30} onChange={(beta) => set({ beta })} />
          )}
          {id === 'bevel-gear' ? (
            <NumberField label="齿宽系数 φ_R" value={p.phiR} step={0.05} min={0.2} max={0.35} onChange={(phiR) => set({ phiR })} />
          ) : (
            <NumberField label="齿宽系数 φ_d" value={p.phiD} step={0.05} min={0.4} max={1.6} onChange={(phiD) => set({ phiD })} />
          )}
          <SelectField
            label="精度等级"
            value={String(p.accuracy)}
            options={[6, 7, 8, 9].map((n) => ({ value: String(n), label: `${n} 级` }))}
            onChange={(accuracy) => set({ accuracy: Number(accuracy) })}
          />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <SelectField
            label="小齿轮材料"
            value={p.mat1}
            options={GEAR_MATERIALS.map((m) => ({ value: m.id, label: `${m.name} ${m.heat}` }))}
            onChange={(mat1) => set({ mat1 })}
          />
          <SelectField
            label="大齿轮材料"
            value={p.mat2}
            options={GEAR_MATERIALS.map((m) => ({ value: m.id, label: `${m.name} ${m.heat}` }))}
            onChange={(mat2) => set({ mat2 })}
          />
          <NumberField label="接触安全系数 S_H" value={p.SH} step={0.05} min={1} max={2} onChange={(SH) => set({ SH })} />
          <NumberField label="弯曲安全系数 S_F" value={p.SF} step={0.05} min={1} max={2.5} onChange={(SF) => set({ SF })} />
        </section>
      </aside>
    )
  }

  if (id === 'ball-screw') {
    const p = state.ball
    const set = (patch: Partial<typeof p>) => onChange({ ...state, ball: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="轴向载荷 F (N)" value={p.F} step={50} min={1} onChange={(F) => set({ F })} />
          <NumberField label="转速 n (r/min)" value={p.n} step={10} min={1} onChange={(n) => set({ n })} />
          <div className="field">
            <div className="field-label"><TermText text="工况系数 K_A" /></div>
            <div className="ka-row">
              <input type="number" aria-label="工况系数 K_A" step={0.05} min={1} max={2.25} value={p.KA} onChange={(e) => set({ KA: Number(e.target.value) })} />
              <button type="button" className="btn" onClick={onOpenKA}>查工况系数表</button>
            </div>
          </div>
          <NumberField label="要求寿命 (h)" value={p.requiredHours} step={500} min={100} onChange={(requiredHours) => set({ requiredHours })} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="丝杠型号"
            value={p.model}
            options={BALL_SCREW_SPECS.map((s) => ({ value: s.model, label: `${s.model}  d₀=${s.d0}  导程 ${s.Ph}` }))}
            onChange={(model) => set({ model })}
          />
          <NumberField label="支承距 L_b (mm)" value={p.Lb} step={10} min={50} onChange={(Lb) => set({ Lb })} />
          <SelectField
            label="支承方式"
            value={p.support}
            options={SUPPORT_MODES.map((s) => ({ value: s.id, label: s.name }))}
            onChange={(support) => set({ support: support as typeof p.support })}
          />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <NumberField label="滚动摩擦系数 f′" value={p.friction} step={0.001} min={0.002} max={0.02} onChange={(friction) => set({ friction })} />
          <NumberField label="压杆安全系数 S" value={p.safetyBuckle} step={0.5} min={2} max={5} onChange={(safetyBuckle) => set({ safetyBuckle })} />
        </section>
      </aside>
    )
  }

  if (id === 'trapezoidal-screw') {
    const p = state.trapezoidal
    const set = (patch: Partial<typeof p>) => onChange({ ...state, trapezoidal: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="轴向载荷 F (N)" value={p.F} step={100} min={1} onChange={(F) => set({ F })} />
          <NumberField label="转速 n (r/min)" value={p.n} step={5} min={1} onChange={(n) => set({ n })} />
          <div className="field">
            <div className="field-label"><TermText text="工况系数 K_A" /></div>
            <div className="ka-row">
              <input type="number" aria-label="工况系数 K_A" step={0.05} min={1} max={2.25} value={p.KA} onChange={(e) => set({ KA: Number(e.target.value) })} />
              <button type="button" className="btn" onClick={onOpenKA}>查工况系数表</button>
            </div>
          </div>
          <CheckField label="要求自锁" checked={p.requireSelfLock} onChange={(requireSelfLock) => set({ requireSelfLock })} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="螺纹规格"
            value={p.designation}
            options={TRAPEZOIDAL_SPECS.map((s) => ({ value: s.designation, label: s.designation }))}
            onChange={(designation) => set({ designation })}
          />
          <NumberField label="螺母高度 H (mm)" value={p.nutHeight} step={1} min={8} onChange={(nutHeight) => set({ nutHeight })} />
          <NumberField label="支承距 L_b (mm)" value={p.Lb} step={10} min={50} onChange={(Lb) => set({ Lb })} />
          <SelectField
            label="支承方式"
            value={p.support}
            options={SUPPORT_MODES.map((s) => ({ value: s.id, label: s.name }))}
            onChange={(support) => set({ support: support as typeof p.support })}
          />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <SelectField
            label="螺母材料"
            value={p.nutMat}
            options={NUT_MATERIALS.map((m) => ({ value: m.id, label: m.name }))}
            onChange={(nutMat) => set({ nutMat })}
          />
          <SelectField
            label="螺杆材料"
            value={p.shaftMat}
            options={SCREW_SHAFT_MATERIALS.map((m) => ({ value: m.id, label: m.name }))}
            onChange={(shaftMat) => set({ shaftMat })}
          />
          <NumberField label="强度安全系数 S" value={p.S} step={0.5} min={2} max={8} onChange={(S) => set({ S })} />
        </section>
      </aside>
    )
  }

  if (isBoltPart(id)) {
    const p = state.bolts[id]
    const set = (patch: Partial<typeof p>) =>
      onChange({ ...state, bolts: { ...state.bolts, [id]: { ...p, ...patch } } })
    const threads = id === 'countersunk' ? METRIC_THREADS.filter((t) => t.d <= 20) : METRIC_THREADS
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <SelectField
            label="载荷工况"
            value={p.loadCase}
            options={[
              { value: 'axial', label: '轴向工作载荷紧螺栓' },
              { value: 'transverse', label: '横向载荷普通螺栓' },
            ]}
            onChange={(loadCase) => set({ loadCase: loadCase as typeof p.loadCase })}
          />
          {p.loadCase === 'axial' ? (
            <>
              <NumberField label="工作载荷 F (N)" value={p.F} step={50} min={1} onChange={(F) => set({ F })} />
              <NumberField label="残余预紧系数 κ" value={p.F1Ratio} step={0.05} min={0.2} max={1.8} onChange={(F1Ratio) => set({ F1Ratio })} />
              <SelectField
                label="相对刚度垫片"
                value={p.stiffnessId}
                options={RELATIVE_STIFFNESS.map((s) => ({ value: s.id, label: `${s.name}  C=${s.C}` }))}
                onChange={(stiffnessId) => set({ stiffnessId })}
              />
            </>
          ) : (
            <>
              <NumberField label="横向载荷 F_R (N)" value={p.FR} step={50} min={1} onChange={(FR) => set({ FR })} />
              <NumberField label="可靠性系数 K_f" value={p.Kf} step={0.05} min={1.1} max={1.5} onChange={(Kf) => set({ Kf })} />
              <NumberField label="摩擦系数 μ" value={p.mu} step={0.01} min={0.05} max={0.4} onChange={(mu) => set({ mu })} />
              <NumberField label="接合面数 m" value={p.m} step={1} min={1} max={4} onChange={(m) => set({ m })} />
              <NumberField label="螺栓数目 z" value={p.z} step={1} min={1} max={24} onChange={(z) => set({ z })} />
            </>
          )}
          <div className="field">
            <div className="field-label"><TermText text="工况系数 K_A" /></div>
            <div className="ka-row">
              <input type="number" aria-label="工况系数 K_A" step={0.05} min={1} max={2.25} value={p.KA} onChange={(e) => set({ KA: Number(e.target.value) })} />
              <button type="button" className="btn" onClick={onOpenKA}>查工况系数表</button>
            </div>
          </div>
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="螺纹规格"
            value={String(p.d)}
            options={threads.map((t) => ({ value: String(t.d), label: `M${t.d}` }))}
            onChange={(d) => set({ d: Number(d) })}
          />
          <NumberField label="公称长度 L (mm)" value={p.L} step={5} min={16} max={200} onChange={(L) => set({ L })} />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <SelectField
            label="性能等级"
            value={p.grade}
            options={BOLT_GRADES.map((g) => ({ value: g.grade, label: `${g.grade}  屈服 ${g.sigmaS}` }))}
            onChange={(grade) => set({ grade })}
          />
          <CheckField label="控制预紧力" checked={p.controlled} onChange={(controlled) => set({ controlled })} />
          <NumberField label="安全系数 S" value={p.S} step={0.1} min={1.2} max={4} onChange={(S) => set({ S })} />
        </section>
      </aside>
    )
  }

  return <MoreInspector state={state} onChange={onChange} onOpenKA={onOpenKA} className={className} />
}
