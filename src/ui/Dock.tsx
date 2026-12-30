import type { CalcResult } from '../engine/types'
import type { WorkbenchState } from '../engine/params'
import { TermText } from './TermText'

interface Props {
  state: WorkbenchState
  result: CalcResult
  onChange: (next: WorkbenchState) => void
}

export function Dock({ state, result, onChange }: Props) {
  const tab = state.ui.dockTab
  return (
    <section className="dock" style={{ height: state.ui.dockHeight }}>
      <div className="dock-tabs">
        <button type="button" className={`tab ${tab === 'steps' ? 'active' : ''}`} onClick={() => onChange({ ...state, ui: { ...state.ui, dockTab: 'steps' } })}>
          分步计算书
        </button>
        <button type="button" className={`tab ${tab === 'specs' ? 'active' : ''}`} onClick={() => onChange({ ...state, ui: { ...state.ui, dockTab: 'specs' } })}>
          几何尺寸与受力汇总
        </button>
        <button type="button" className={`tab ${tab === 'notes' ? 'active' : ''}`} onClick={() => onChange({ ...state, ui: { ...state.ui, dockTab: 'notes' } })}>
          公式依据与说明
        </button>
        <span className="dock-hint">公式符号和虚线名词可单击或右键查看解释</span>
      </div>
      <div className="dock-body">
        {tab === 'steps' &&
          result.steps.map((step) => (
            <article key={step.id} className="step">
              <h3><TermText text={step.title} /></h3>
              <div className="formula"><TermText text={step.formula} mode="display" /></div>
              <div className="subst"><TermText text={step.substitution} mode="display" /></div>
              <div className={`result-line ${step.status === 'pass' ? 'pass' : step.status === 'fail' ? 'fail' : ''}`}>
                <TermText text={`${step.result} ${step.unit}`} />
              </div>
              {step.note && <div className="note"><TermText text={step.note} mode="display" /></div>}
            </article>
          ))}
        {tab === 'specs' && (
          <table className="spec-table">
            <thead>
              <tr><th>项目</th><th>数值</th><th>单位</th></tr>
            </thead>
            <tbody>
              {result.specs.map((row) => (
                <tr key={row.key}>
                  <td><TermText text={row.label} /></td>
                  <td>{row.value}</td>
                  <td>{row.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'notes' &&
          result.notes.map((note) => (
            <article key={note.title} className="note-card">
              <h3><TermText text={note.title} /></h3>
              <p><TermText text={note.body} mode="display" /></p>
              <div className="src">{note.source}</div>
            </article>
          ))}
      </div>
    </section>
  )
}
