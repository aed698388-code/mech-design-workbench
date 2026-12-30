import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { tokenizeTerms } from '../glossary/tokenize'
import type { GlossaryTerm } from '../glossary/terms'

interface OpenTerm {
  term: GlossaryTerm
  x: number
  y: number
  detail: boolean
}

interface GlossaryApi {
  open: (term: GlossaryTerm, x: number, y: number) => void
}

const GlossaryContext = createContext<GlossaryApi | null>(null)

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const [openTerm, setOpenTerm] = useState<OpenTerm | null>(null)

  useEffect(() => {
    if (!openTerm) return
    const close = (event: Event) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('.term-pop') || target?.closest('.term')) return
      setOpenTerm(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenTerm(null)
    }
    window.addEventListener('mousedown', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [openTerm])

  const api = useMemo<GlossaryApi>(
    () => ({
      open: (term, x, y) => setOpenTerm({ term, x, y, detail: false }),
    }),
    [],
  )

  const popWidth = Math.min(340, window.innerWidth - 24)
  const popHeight = openTerm?.detail ? 360 : 190
  const left = openTerm ? Math.min(Math.max(12, openTerm.x), window.innerWidth - popWidth - 12) : 0
  const below = openTerm ? openTerm.y + 12 : 0
  const top = openTerm
    ? below + popHeight > window.innerHeight - 12
      ? Math.max(12, openTerm.y - popHeight - 8)
      : below
    : 0

  return (
    <GlossaryContext.Provider value={api}>
      {children}
      {openTerm && (
        <div className="term-pop" style={{ left: Math.max(12, left), top: Math.max(12, top) }} role="dialog" aria-label={`${openTerm.term.name}解释`}>
          <div className="term-pop-head">
            <strong>{openTerm.term.name}</strong>
            {openTerm.term.symbol && <span>{openTerm.term.symbol}</span>}
            <button type="button" className="btn" onClick={() => setOpenTerm(null)}>
              关闭
            </button>
          </div>
          <p>{openTerm.term.short}</p>
          {!openTerm.detail ? (
            <button type="button" className="btn primary" onClick={() => setOpenTerm({ ...openTerm, detail: true })}>
              查看详细解释与示例
            </button>
          ) : (
            <div className="term-pop-detail">
              <h3>详细解释</h3>
              <p>{openTerm.term.detail}</p>
              <h3>示例</h3>
              <p>{openTerm.term.example}</p>
            </div>
          )}
        </div>
      )}
    </GlossaryContext.Provider>
  )
}

export function TermText({ text }: { text: string }) {
  const api = useContext(GlossaryContext)
  const tokens = tokenizeTerms(text)
  return (
    <>
      {tokens.map((token, index) =>
        token.term ? (
          <button
            key={`${token.text}-${index}`}
            type="button"
            className="term"
            title="单击或右键查看简短解释"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              api?.open(token.term!, event.clientX, event.clientY)
            }}
            onContextMenu={(event) => {
              event.preventDefault()
              event.stopPropagation()
              api?.open(token.term!, event.clientX, event.clientY)
            }}
          >
            {token.text}
          </button>
        ) : (
          <span key={`${token.text}-${index}`}>{token.text}</span>
        ),
      )}
    </>
  )
}
