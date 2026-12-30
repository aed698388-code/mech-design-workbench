import {
  BALL_BEARINGS,
  HUB_MATERIALS,
  KEY_LENGTHS,
  ROLLER_CHAINS,
  SHAFT_MATERIALS,
  SPRING_MATERIALS,
  VBELT_TYPES,
  WORM_MODULES,
  WORM_Q,
  WORM_WHEEL_MATERIALS,
} from '../engine/moreTables'
import type { WorkbenchState } from '../engine/params'
import { NumberField, SelectField } from './fields'
import { TermText } from './TermText'

interface Props {
  state: WorkbenchState
  onChange: (next: WorkbenchState) => void
  onOpenKA: () => void
  className?: string
}

function KARow({ value, onChange, onOpenKA }: { value: number; onChange: (KA: number) => void; onOpenKA: () => void }) {
  return (
    <div className="field">
      <div className="field-label"><TermText text="工况系数 K_A" /></div>
      <div className="ka-row">
        <input
          type="number"
          aria-label="工况系数 K_A"
          step={0.05}
          min={1}
          max={2.25}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <button type="button" className="btn" onClick={onOpenKA}>查工况系数表</button>
      </div>
    </div>
  )
}

export function MoreInspector({ state, onChange, onOpenKA, className }: Props) {
  const panelClass = className ? `inspector ${className}` : 'inspector'
  const id = state.partId

  if (id === 'shaft') {
    const p = state.shaft
    const set = (patch: Partial<typeof p>) => onChange({ ...state, shaft: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="功率 P (kW)" value={p.P} step={0.1} min={0.1} onChange={(P) => set({ P })} />
          <NumberField label="转速 n (r/min)" value={p.n} step={10} min={1} onChange={(n) => set({ n })} />
          <NumberField label="弯矩 M (N·m)" value={p.M} step={5} min={0} onChange={(M) => set({ M })} />
          <KARow value={p.KA} onChange={(KA) => set({ KA })} onOpenKA={onOpenKA} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <NumberField label="选用直径 d (mm)" value={p.d} step={1} min={8} max={200} onChange={(d) => set({ d })} />
          <NumberField label="轴段长度 L (mm)" value={p.L} step={5} min={20} onChange={(L) => set({ L })} />
          <SelectField
            label="键槽数目"
            value={String(p.keyways)}
            options={[
              { value: '0', label: '无键槽' },
              { value: '1', label: '一个键槽' },
              { value: '2', label: '两个键槽' },
            ]}
            onChange={(keyways) => set({ keyways: Number(keyways) })}
          />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <SelectField
            label="轴材料"
            value={p.mat}
            options={SHAFT_MATERIALS.map((m) => ({ value: m.id, label: m.name }))}
            onChange={(mat) => set({ mat })}
          />
          <NumberField label="许用扭转角 [φ] (°/m)" value={p.phiAllow} step={0.05} min={0.1} max={2} onChange={(phiAllow) => set({ phiAllow })} />
        </section>
      </aside>
    )
  }

  if (id === 'ball-bearing') {
    const p = state.bearing
    const set = (patch: Partial<typeof p>) => onChange({ ...state, bearing: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="径向载荷 F_r (N)" value={p.Fr} step={50} min={0} onChange={(Fr) => set({ Fr })} />
          <NumberField label="轴向载荷 F_a (N)" value={p.Fa} step={50} min={0} onChange={(Fa) => set({ Fa })} />
          <NumberField label="转速 n (r/min)" value={p.n} step={10} min={1} onChange={(n) => set({ n })} />
          <KARow value={p.KA} onChange={(KA) => set({ KA })} onOpenKA={onOpenKA} />
          <NumberField label="要求寿命 (h)" value={p.requiredHours} step={500} min={100} onChange={(requiredHours) => set({ requiredHours })} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="轴承型号"
            value={p.model}
            options={BALL_BEARINGS.map((b) => ({ value: b.model, label: `${b.model}  d=${b.d}  D=${b.D}` }))}
            onChange={(model) => set({ model })}
          />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <NumberField label="静强度安全系数 S_0" value={p.S0} step={0.1} min={1} max={3} onChange={(S0) => set({ S0 })} />
        </section>
      </aside>
    )
  }

  if (id === 'parallel-key') {
    const p = state.key
    const set = (patch: Partial<typeof p>) => onChange({ ...state, key: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="功率 P (kW)" value={p.P} step={0.1} min={0.1} onChange={(P) => set({ P })} />
          <NumberField label="转速 n (r/min)" value={p.n} step={10} min={1} onChange={(n) => set({ n })} />
          <KARow value={p.KA} onChange={(KA) => set({ KA })} onOpenKA={onOpenKA} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <NumberField label="轴径 d (mm)" value={p.d} step={1} min={6} max={120} onChange={(d) => set({ d })} />
          <SelectField
            label="键长 L (mm)"
            value={String(p.L)}
            options={KEY_LENGTHS.map((L) => ({ value: String(L), label: String(L) }))}
            onChange={(L) => set({ L: Number(L) })}
          />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <SelectField
            label="轮毂材料与载荷"
            value={p.hub}
            options={HUB_MATERIALS.map((m) => ({ value: m.id, label: m.name }))}
            onChange={(hub) => set({ hub })}
          />
        </section>
      </aside>
    )
  }

  if (id === 'v-belt') {
    const p = state.belt
    const set = (patch: Partial<typeof p>) => onChange({ ...state, belt: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="功率 P (kW)" value={p.P} step={0.1} min={0.1} onChange={(P) => set({ P })} />
          <NumberField label="小带轮转速 n₁ (r/min)" value={p.n1} step={10} min={1} onChange={(n1) => set({ n1 })} />
          <NumberField label="大带轮转速 n₂ (r/min)" value={p.n2} step={10} min={1} onChange={(n2) => set({ n2 })} />
          <KARow value={p.KA} onChange={(KA) => set({ KA })} onOpenKA={onOpenKA} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="带型"
            value={p.type}
            options={VBELT_TYPES.map((t) => ({ value: t.id, label: `${t.name}  最小直径 ${t.ddMin}` }))}
            onChange={(type) => {
              const spec = VBELT_TYPES.find((item) => item.id === type)
              set({ type, dd1: spec?.ddDefault ?? p.dd1 })
            }}
          />
          <NumberField label="小带轮直径 d_d1 (mm)" value={p.dd1} step={5} min={40} onChange={(dd1) => set({ dd1 })} />
          <NumberField label="初定中心距 a₀ (mm)" value={p.a0} step={10} min={80} onChange={(a0) => set({ a0 })} />
        </section>
      </aside>
    )
  }

  if (id === 'roller-chain') {
    const p = state.chain
    const set = (patch: Partial<typeof p>) => onChange({ ...state, chain: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="功率 P (kW)" value={p.P} step={0.1} min={0.1} onChange={(P) => set({ P })} />
          <NumberField label="小链轮转速 n₁ (r/min)" value={p.n1} step={10} min={1} onChange={(n1) => set({ n1 })} />
          <NumberField label="大链轮转速 n₂ (r/min)" value={p.n2} step={10} min={1} onChange={(n2) => set({ n2 })} />
          <KARow value={p.KA} onChange={(KA) => set({ KA })} onOpenKA={onOpenKA} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="链号"
            value={p.chain}
            options={ROLLER_CHAINS.map((c) => ({ value: c.id, label: `${c.id}  p=${c.p}` }))}
            onChange={(chain) => set({ chain })}
          />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <NumberField label="静强度安全系数 S" value={p.S} step={0.5} min={4} max={12} onChange={(S) => set({ S })} />
        </section>
      </aside>
    )
  }

  if (id === 'worm-gear') {
    const p = state.worm
    const set = (patch: Partial<typeof p>) => onChange({ ...state, worm: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="功率 P (kW)" value={p.P} step={0.1} min={0.1} onChange={(P) => set({ P })} />
          <NumberField label="蜗杆转速 n₁ (r/min)" value={p.n1} step={10} min={1} onChange={(n1) => set({ n1 })} />
          <KARow value={p.KA} onChange={(KA) => set({ KA })} onOpenKA={onOpenKA} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <SelectField
            label="模数 m (mm)"
            value={String(p.m)}
            options={WORM_MODULES.map((m) => ({ value: String(m), label: String(m) }))}
            onChange={(m) => set({ m: Number(m) })}
          />
          <SelectField
            label="直径系数 q"
            value={String(p.q)}
            options={WORM_Q.map((q) => ({ value: String(q), label: String(q) }))}
            onChange={(q) => set({ q: Number(q) })}
          />
          <NumberField label="蜗杆头数 z₁" value={p.z1} step={1} min={1} max={4} onChange={(z1) => set({ z1 })} />
          <NumberField label="蜗轮齿数 z₂" value={p.z2} step={1} min={20} max={80} onChange={(z2) => set({ z2 })} />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <SelectField
            label="蜗轮材料"
            value={p.mat}
            options={WORM_WHEEL_MATERIALS.map((m) => ({ value: m.id, label: m.name }))}
            onChange={(mat) => set({ mat })}
          />
        </section>
      </aside>
    )
  }

  if (id === 'compression-spring') {
    const p = state.spring
    const set = (patch: Partial<typeof p>) => onChange({ ...state, spring: { ...p, ...patch } })
    return (
      <aside className={panelClass} id="inspector-panel">
        <p className="persist-hint">参数自动保存到本机，刷新后不会丢失。</p>
        <section className="group">
          <h2>工况与载荷</h2>
          <NumberField label="工作载荷 F (N)" value={p.F} step={10} min={1} onChange={(F) => set({ F })} />
        </section>
        <section className="group">
          <h2>规格与几何参数</h2>
          <NumberField label="簧丝直径 d (mm)" value={p.d} step={0.5} min={0.5} max={20} onChange={(d) => set({ d })} />
          <NumberField label="弹簧中径 D (mm)" value={p.D} step={1} min={4} max={120} onChange={(D) => set({ D })} />
          <NumberField label="有效圈数 n" value={p.n} step={0.5} min={2} max={30} onChange={(n) => set({ n })} />
          <NumberField label="自由高度 H₀ (mm)" value={p.H0} step={1} min={8} onChange={(H0) => set({ H0 })} />
        </section>
        <section className="group">
          <h2>材料与安全系数</h2>
          <SelectField
            label="弹簧材料"
            value={p.mat}
            options={SPRING_MATERIALS.map((m) => ({ value: m.id, label: m.name }))}
            onChange={(mat) => set({ mat })}
          />
        </section>
      </aside>
    )
  }

  return null
}
