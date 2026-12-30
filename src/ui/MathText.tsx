import { useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { tokenizeTerms } from '../glossary/tokenize'
import { parseMath, splitRichText, type MathNode } from '../math/parseMath'
import { GlossaryUiContext } from './glossaryContext'

function gluePunctuation(segments: { kind: 'prose' | 'math'; text: string }[]) {
  const glued: { kind: 'prose' | 'math'; text: string; punct?: string }[] = []
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]
    const next = segments[index + 1]
    if (segment.kind === 'math' && next?.kind === 'prose' && /^[，。；、：:,.;]+$/.test(next.text)) {
      glued.push({ kind: 'math', text: segment.text, punct: next.text })
      index += 1
      continue
    }
    glued.push(segment)
  }
  return glued
}

function needsTallFence(node: MathNode): boolean {
  if (node.type === 'frac' || node.type === 'rad') return true
  if (node.type === 'row') return node.items.some(needsTallFence)
  if (node.type === 'group') return needsTallFence(node.body)
  return false
}

function hasScript(node: MathNode): boolean {
  if (node.type === 'ident') return Boolean(node.sub || node.sup)
  if (node.type === 'num' || node.type === 'fn') return Boolean(node.sup)
  if (node.type === 'row') return node.items.some(hasScript)
  if (node.type === 'group') return hasScript(node.body)
  if (node.type === 'frac') return hasScript(node.num) || hasScript(node.den)
  if (node.type === 'rad') return hasScript(node.body)
  return false
}

function Radical({ children }: { children: ReactNode }) {
  const bodyRef = useRef<HTMLSpanElement>(null)
  const [box, setBox] = useState({ signW: 13, bodyW: 28, height: 22 })

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const update = () => {
      const rect = body.getBoundingClientRect()
      let top = rect.top
      let bottom = rect.bottom
      let right = rect.right
      for (const el of body.querySelectorAll('*')) {
        const box = el.getBoundingClientRect()
        if (box.width === 0 && box.height === 0) continue
        top = Math.min(top, box.top)
        bottom = Math.max(bottom, box.bottom)
        right = Math.max(right, box.right)
      }
      const height = Math.max(18, Math.ceil(bottom - top + 3))
      const bodyW = Math.max(8, Math.ceil(Math.max(rect.width, right - rect.left)))
      const signW = Math.max(13, Math.min(24, Math.round(11 + height * 0.11)))
      setBox((prev) =>
        prev.signW === signW && prev.bodyW === bodyW && prev.height === height ? prev : { signW, bodyW, height },
      )
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(body)
    let cancelled = false
    void document.fonts?.ready.then(() => {
      if (!cancelled) update()
    })
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [])

  const { signW, bodyW, height } = box
  const stroke = Math.max(1.15, Math.min(1.55, 1.05 + height * 0.004))
  const top = stroke * 0.55
  const width = signW + bodyW + 2
  const path = [
    `M ${stroke * 0.4} ${height * 0.62}`,
    `L ${signW * 0.36} ${height - stroke * 0.7}`,
    `L ${signW * 0.68} ${top}`,
    `L ${width - 0.35} ${top}`,
  ].join(' ')

  return (
    <span className="rad" style={{ paddingLeft: signW, minHeight: height }}>
      <svg className="rad-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinejoin="miter"
          strokeLinecap="butt"
          strokeMiterlimit={8}
        />
      </svg>
      <span className="rad-body" ref={bodyRef}>
        {children}
      </span>
    </span>
  )
}

function Scripted({ base, sub, sup }: { base: ReactNode; sub?: string; sup?: string }) {
  if (!sub && !sup) return <>{base}</>
  if (sub && sup) {
    return (
      <span className="mscript">
        <span className="mscript-base">{base}</span>
        <span className="mscript-scripts">
          <sup>{sup}</sup>
          <sub>{sub}</sub>
        </span>
      </span>
    )
  }
  return (
    <>
      {base}
      {sup && <sup>{sup}</sup>}
      {sub && <sub>{sub}</sub>}
    </>
  )
}

function MathNodeView({
  node,
  mode,
  interactive,
}: {
  node: MathNode
  mode: 'inline' | 'display'
  interactive: boolean
}) {
  const api = useContext(GlossaryUiContext)

  if (node.type === 'row') {
    return (
      <>
        {node.items.map((item, index) => (
          <MathNodeView key={index} node={item} mode={mode} interactive={interactive} />
        ))}
      </>
    )
  }

  if (node.type === 'frac') {
    if (mode === 'inline') {
      return (
        <span className="mfrac-inline">
          <MathNodeView node={node.num} mode={mode} interactive={interactive} />
          <span className="mop">/</span>
          <MathNodeView node={node.den} mode={mode} interactive={interactive} />
        </span>
      )
    }
    return (
      <span className="mfrac">
        <span className="mfrac-num">
          <MathNodeView node={node.num} mode={mode} interactive={interactive} />
        </span>
        <span className="mfrac-den">
          <MathNodeView node={node.den} mode={mode} interactive={interactive} />
        </span>
      </span>
    )
  }

  if (node.type === 'rad') {
    return (
      <Radical>
        <MathNodeView node={node.body} mode={mode} interactive={interactive} />
      </Radical>
    )
  }

  if (node.type === 'group') {
    const tall = mode === 'display' && needsTallFence(node.body)
    const scripted = !tall && mode === 'display' && hasScript(node.body)
    return (
      <span className={tall ? 'mgroup mgroup-tall' : scripted ? 'mgroup mgroup-script' : 'mgroup'}>
        <span className="mfence">{node.open}</span>
        <MathNodeView node={node.body} mode={mode} interactive={interactive} />
        <span className="mfence">{node.close}</span>
      </span>
    )
  }

  if (node.type === 'fn') {
    return (
      <span className="mfn">
        <Scripted base={node.name} sup={node.sup} />
      </span>
    )
  }

  if (node.type === 'num') {
    return (
      <span className="mnum">
        <Scripted base={node.value} sup={node.sup} />
      </span>
    )
  }

  if (node.type === 'op' || node.type === 'text') {
    return <span className={node.type === 'op' ? (node.value === ',' ? 'mop mop-punct' : 'mop') : 'mtext'}>{node.value}</span>
  }

  const term = interactive ? tokenizeTerms(node.source, api?.context ?? 'any').find((token) => token.term)?.term : undefined
  const symbol = (
    <span className={node.upright ? 'mup' : 'mi'}>
      <Scripted base={node.base} sub={node.sub} sup={node.sup} />
    </span>
  )
  if (!term) return symbol
  return (
    <button
      type="button"
      className="term math-term"
      aria-label={`${node.source}，查看解释`}
      title="单击或右键查看简短解释"
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        api?.open(term, event.clientX, event.clientY)
      }}
      onContextMenu={(event) => {
        event.preventDefault()
        event.stopPropagation()
        api?.open(term, event.clientX, event.clientY)
      }}
    >
      {symbol}
    </button>
  )
}

export function MathText({
  text,
  mode = 'inline',
  interactive = true,
}: {
  text: string
  mode?: 'inline' | 'display'
  interactive?: boolean
}) {
  const api = useContext(GlossaryUiContext)
  const segments = gluePunctuation(splitRichText(text))
  return (
    <span className={mode === 'display' ? 'math math-display' : 'math math-inline'}>
      {segments.map((segment, index) => {
        if (segment.kind === 'prose') {
          const tokens = tokenizeTerms(segment.text, api?.context ?? 'any')
          return (
            <span key={index} className="mprose">
              {tokens.map((token, tokenIndex) =>
                interactive && token.term ? (
                  <button
                    key={`${token.text}-${tokenIndex}`}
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
                  <span key={`${token.text}-${tokenIndex}`}>{token.text}</span>
                ),
              )}
            </span>
          )
        }
        return (
          <span key={index} className="math-run">
            <MathNodeView node={parseMath(segment.text)} mode={mode} interactive={interactive} />
            {segment.punct ? <span className="mprose">{segment.punct}</span> : null}
          </span>
        )
      })}
    </span>
  )
}
