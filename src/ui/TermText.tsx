import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { tokenizeTerms } from '../glossary/tokenize'
import type { GlossaryContext, GlossaryTerm } from '../glossary/terms'

interface OpenTerm {
  term: GlossaryTerm
  x: number
  y: number
  detail: boolean
}

interface GlossaryApi {
  context: GlossaryContext
  open: (term: GlossaryTerm, x: number, y: number) => void
}

const GlossaryContext = createContext<GlossaryApi | null>(null)

export function GlossaryProvider({ context = 'any', children }: { context?: GlossaryContext; children: ReactNode }) {
  const [openTerm, setOpenTerm] = useState<OpenTerm | null>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ left: 12, top: 12 })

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
      context,
      open: (term, x, y) => {
        setPos({ left: x, top: y + 12 })
        setOpenTerm({ term, x, y, detail: false })
      },
    }),
    [context],
  )

  useLayoutEffect(() => {
    if (!openTerm || !popRef.current) return
    const rect = popRef.current.getBoundingClientRect()
    const left = Math.min(Math.max(12, openTerm.x), window.innerWidth - rect.width - 12)
    const below = openTerm.y + 12
    const top =
      below + rect.height > window.innerHeight - 12
        ? Math.max(12, openTerm.y - rect.height - 8)
        : below
    setPos({
      left: Math.max(12, left),
      top: Math.max(12, Math.min(top, window.innerHeight - rect.height - 12)),
    })
  }, [openTerm])

  return (
    <GlossaryContext.Provider value={api}>
      {children}
      {openTerm && (
        <div
          ref={popRef}
          className="term-pop"
          style={{ left: pos.left, top: pos.top }}
          role="dialog"
          aria-label={`${openTerm.term.name}解释`}
        >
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
  const tokens = tokenizeTerms(text, api?.context ?? 'any')
  return (
    <>
      {tokens.map((token, index) =>
        token.term ? (
          <button
            key={`${token.text}-${index}`}
            type="button"
            className="term"
            aria-label={`${token.text}，查看解释`}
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
