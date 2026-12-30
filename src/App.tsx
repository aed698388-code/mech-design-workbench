import { useEffect, useMemo, useState } from 'react'
import { calculateActive } from './engine'
import { defaultState, type WorkbenchState } from './engine/params'
import { CATEGORIES, PARTS, partMeta, type PartId } from './engine/types'
import { isBoltPart, isGearPart } from './engine'
import { PartDrawing } from './drawings/PartDrawing'
import { PartSilhouette } from './drawings/Silhouettes'
import { loadState, saveState } from './state/persist'
import { Dock } from './ui/Dock'
import { Inspector } from './ui/Inspector'
import { KAModal, StandardsModal } from './ui/Modals'
import { MathText } from './ui/MathText'
import { GlossaryProvider, TermText } from './ui/TermText'

function applyKA(state: WorkbenchState, ka: number, prime: number, driven: number): WorkbenchState {
  const ui = { ...state.ui, kaPrime: prime, kaDriven: driven }
  if (isGearPart(state.partId)) {
    const id = state.partId
    return { ...state, ui, gears: { ...state.gears, [id]: { ...state.gears[id], KA: ka } } }
  }
  if (state.partId === 'ball-screw') return { ...state, ui, ball: { ...state.ball, KA: ka } }
  if (state.partId === 'trapezoidal-screw') return { ...state, ui, trapezoidal: { ...state.trapezoidal, KA: ka } }
  if (isBoltPart(state.partId)) {
    const id = state.partId
    return { ...state, ui, bolts: { ...state.bolts, [id]: { ...state.bolts[id], KA: ka } } }
  }
  if (state.partId === 'shaft') return { ...state, ui, shaft: { ...state.shaft, KA: ka } }
  if (state.partId === 'ball-bearing') return { ...state, ui, bearing: { ...state.bearing, KA: ka } }
  if (state.partId === 'parallel-key') return { ...state, ui, key: { ...state.key, KA: ka } }
  if (state.partId === 'v-belt') return { ...state, ui, belt: { ...state.belt, KA: ka } }
  if (state.partId === 'roller-chain') return { ...state, ui, chain: { ...state.chain, KA: ka } }
  if (state.partId === 'worm-gear') return { ...state, ui, worm: { ...state.worm, KA: ka } }
  return { ...state, ui }
}

function resetCurrent(state: WorkbenchState): WorkbenchState {
  const fresh = defaultState()
  if (isGearPart(state.partId)) {
    const id = state.partId
    return { ...state, gears: { ...state.gears, [id]: fresh.gears[id] } }
  }
  if (state.partId === 'ball-screw') return { ...state, ball: fresh.ball }
  if (state.partId === 'trapezoidal-screw') return { ...state, trapezoidal: fresh.trapezoidal }
  if (isBoltPart(state.partId)) {
    const id = state.partId
    return { ...state, bolts: { ...state.bolts, [id]: fresh.bolts[id] } }
  }
  if (state.partId === 'shaft') return { ...state, shaft: fresh.shaft }
  if (state.partId === 'ball-bearing') return { ...state, bearing: fresh.bearing }
  if (state.partId === 'parallel-key') return { ...state, key: fresh.key }
  if (state.partId === 'v-belt') return { ...state, belt: fresh.belt }
  if (state.partId === 'roller-chain') return { ...state, chain: fresh.chain }
  if (state.partId === 'worm-gear') return { ...state, worm: fresh.worm }
  if (state.partId === 'compression-spring') return { ...state, spring: fresh.spring }
  return state
}

export default function App() {
  const [state, setState] = useState<WorkbenchState>(() => loadState())
  const [kaOpen, setKaOpen] = useState(false)
  const [stdOpen, setStdOpen] = useState(false)
  const [leftOpen, setLeftOpen] = useState(false)
  const [rightOpen, setRightOpen] = useState(false)
  const [openCats, setOpenCats] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CATEGORIES.map((cat) => [cat.id, true])),
  )
  const result = useMemo(() => calculateActive(state), [state])
  const meta = partMeta(state.partId)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setKaOpen(false)
        setStdOpen(false)
        setLeftOpen(false)
        setRightOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const setPart = (partId: PartId) => {
    setState((prev) => ({ ...prev, partId }))
    const category = partMeta(partId).category
    setOpenCats((prev) => ({ ...prev, [category]: true }))
    setLeftOpen(false)
  }

  const zoom = state.ui.zoom
  const glossaryContext = isGearPart(state.partId) || state.partId === 'worm-gear'
    ? 'gear'
    : isBoltPart(state.partId)
      ? 'bolt'
      : state.partId === 'ball-screw' || state.partId === 'trapezoidal-screw'
        ? 'screw'
        : 'any'

  return (
    <GlossaryProvider context={glossaryContext}>
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="icon-btn" onClick={() => setLeftOpen(true)} aria-label="打开零件库">☰</button>
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            <svg viewBox="0 0 24 24" width="16" height="16">
              <circle cx="12" cy="12" r="4.2" fill="none" stroke="#0F172A" strokeWidth="1.4" />
              <path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4" stroke="#0F172A" strokeWidth="1.4" />
            </svg>
          </div>
          <h1>机械设计计算选型工作台</h1>
          <span className="badge">{meta.name}</span>
          <span className="gb-tag">{meta.gb}</span>
        </div>
        <div className="top-actions">
          <button type="button" className="btn" onClick={() => setKaOpen(true)}><span className="long">工况系数表</span><span className="short"><MathText text="K_A" interactive={false} /></span></button>
          <button type="button" className="btn" onClick={() => setStdOpen(true)}><span className="long">国标参数与材料表</span><span className="short">国标</span></button>
          <button type="button" className="btn" onClick={() => setState((prev) => resetCurrent(prev))}><span className="long">重置参数</span><span className="short">重置</span></button>
          <button type="button" className="btn primary" onClick={() => window.print()}><span className="long">打印/导出计算书</span><span className="short">打印</span></button>
          <button type="button" className="icon-btn" onClick={() => setRightOpen(true)} aria-label="打开参数面板">⚙</button>
        </div>
      </header>

      <div className="workspace">
        <nav className={`sidebar ${leftOpen ? 'open' : ''}`}>
          <div className="side-title">零件库</div>
          {CATEGORIES.map((cat) => {
            const open = openCats[cat.id] !== false
            const parts = PARTS.filter((p) => p.category === cat.id)
            return (
              <div key={cat.id} className="cat-block">
                <button
                  type="button"
                  className="cat-toggle"
                  aria-expanded={open}
                  onClick={() => setOpenCats((prev) => ({ ...prev, [cat.id]: !open }))}
                >
                  <span>{cat.name}</span>
                  <span className="cat-count">{parts.length}</span>
                  <span className="cat-chevron" aria-hidden>{open ? '▾' : '▸'}</span>
                </button>
                {open && parts.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    className={`part-item ${state.partId === part.id ? 'active' : ''}`}
                    onClick={() => setPart(part.id)}
                  >
                    <PartSilhouette id={part.id} />
                    <span>
                      <div className="name">{part.name}</div>
                      <div className="code">{part.gb}</div>
                    </span>
                  </button>
                ))}
              </div>
            )
          })}
        </nav>

        <main className="center">
          <div className="status-bar">
            <span className={`pill ${result.pass ? 'ok' : 'bad'}`}>{result.statusText}</span>
            <div className="margins">
              {result.margins.map((m) => (
                <span key={m.label} className={`margin ${m.ok ? '' : 'bad'}`}>
                  <TermText text={`${m.label} ${m.value}`} />
                </span>
              ))}
            </div>
            <div className="recommend" title={result.recommendation}><TermText text={result.recommendation} /></div>
          </div>

          <div className="viewport-wrap">
            <div className="viewport-tools">
              <button type="button" className="btn" onClick={() => setState((p) => ({ ...p, ui: { ...p.ui, zoom: Math.max(0.5, Number((p.ui.zoom - 0.1).toFixed(2))) } }))}>−</button>
              <button type="button" className="btn" onClick={() => setState((p) => ({ ...p, ui: { ...p.ui, zoom: 1 } }))}>{Math.round(zoom * 100)}%</button>
              <button type="button" className="btn" onClick={() => setState((p) => ({ ...p, ui: { ...p.ui, zoom: Math.min(2.2, Number((p.ui.zoom + 0.1).toFixed(2))) } }))}>+</button>
              <button type="button" className="btn" onClick={() => setState((p) => ({ ...p, ui: { ...p.ui, zoom: 1 } }))}>适应视图</button>
              <button type="button" className="btn" onClick={() => setState((p) => ({ ...p, ui: { ...p.ui, showDims: !p.ui.showDims } }))}>
                {state.ui.showDims ? '隐藏尺寸' : '显示尺寸'}
              </button>
              <button type="button" className="btn" onClick={() => setState((p) => ({ ...p, ui: { ...p.ui, showCenterlines: !p.ui.showCenterlines } }))}>
                {state.ui.showCenterlines ? '隐藏中心线' : '显示中心线'}
              </button>
            </div>
            <div className="cad-stage" style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}>
              <PartDrawing result={result} showDims={state.ui.showDims} showCenterlines={state.ui.showCenterlines} />
            </div>
          </div>

          <Dock state={state} result={result} onChange={setState} />
        </main>

        <Inspector
          state={state}
          onChange={setState}
          onOpenKA={() => setKaOpen(true)}
          className={rightOpen ? 'open' : ''}
        />
      </div>

      <div
        className={`drawer-mask ${leftOpen || rightOpen ? 'show' : ''}`}
        onClick={() => {
          setLeftOpen(false)
          setRightOpen(false)
        }}
      />

      {kaOpen && (
        <KAModal
          state={state}
          onClose={() => setKaOpen(false)}
          onApply={(ka, prime, driven) => {
            setState((prev) => applyKA(prev, ka, prime, driven))
            setKaOpen(false)
          }}
        />
      )}
      {stdOpen && <StandardsModal state={state} onClose={() => setStdOpen(false)} onChange={setState} />}

      <div className="print-only">
        <h1>机械设计计算选型工作台 · 计算书</h1>
        <p>{meta.name}　{meta.gb}　{result.statusText}</p>
        <p><TermText text={result.recommendation} /></p>
        {result.steps.map((step) => (
          <p key={step.id}>
            <strong>{step.title}</strong>　<TermText text={step.formula} mode="display" />　<TermText text={step.substitution} mode="display" />　→ <TermText text={`${step.result} ${step.unit}`} />
          </p>
        ))}
      </div>
    </div>
    </GlossaryProvider>
  )
}
