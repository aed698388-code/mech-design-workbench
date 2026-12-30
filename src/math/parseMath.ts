export type MathNode =
  | { type: 'row'; items: MathNode[] }
  | { type: 'ident'; base: string; sub?: string; sup?: string; source: string; upright?: boolean }
  | { type: 'num'; value: string; sup?: string }
  | { type: 'op'; value: string }
  | { type: 'fn'; name: string; sup?: string }
  | { type: 'frac'; num: MathNode; den: MathNode }
  | { type: 'rad'; body: MathNode }
  | { type: 'group'; open: string; close: string; body: MathNode }
  | { type: 'text'; value: string }

export interface RichSegment {
  kind: 'prose' | 'math'
  text: string
}

const SUBSCRIPT: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  ₐ: 'a',
  ₑ: 'e',
  ₕ: 'h',
  ᵢ: 'i',
  ⱼ: 'j',
  ₖ: 'k',
  ₗ: 'l',
  ₘ: 'm',
  ₙ: 'n',
  ₒ: 'o',
  ₚ: 'p',
  ᵣ: 'r',
  ₛ: 's',
  ₜ: 't',
  ᵤ: 'u',
  ᵥ: 'v',
  ₓ: 'x',
}

const SUPERSCRIPT: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '-',
}

const FUNCTIONS = ['arctan', 'sin', 'cos', 'tan', 'min', 'max']
const UNITS = ['MPa', 'min', 'kW', 'kN', 'mm']
const GREEK = 'αβγδεζηθικλμνξοπρστυφχψωΔΣΩ'
const STOP = new Set(['=', '+', '-', '−', '±', '×', '·', '≤', '≥', '≈', '<', '>', ',', ')', ']', '}', '/'])

function isCjkBoundary(ch: string): boolean {
  return /[\u4e00-\u9fff，。；：、（）]/.test(ch)
}

function isLetter(ch: string | undefined): boolean {
  if (!ch) return false
  return /[A-Za-z]/.test(ch) || GREEK.includes(ch)
}

function isSubscriptChar(ch: string | undefined): boolean {
  if (!ch) return false
  return /[A-Za-z0-9]/.test(ch) || GREEK.includes(ch)
}

function looksLikeMath(text: string): boolean {
  return /[=√_^×·≤≥≈°′/A-Za-zα-ω₀-₉⁰-⁹ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ]/.test(text)
}

export function splitRichText(text: string): RichSegment[] {
  const segments: RichSegment[] = []
  let i = 0
  while (i < text.length) {
    const prose = isCjkBoundary(text[i])
    let j = i + 1
    while (j < text.length && isCjkBoundary(text[j]) === prose) j += 1
    const chunk = text.slice(i, j)
    segments.push({ kind: prose || !looksLikeMath(chunk) ? 'prose' : 'math', text: chunk })
    i = j
  }
  return segments
}

function row(items: MathNode[]): MathNode {
  const flat = items.flatMap((item) => (item.type === 'row' ? item.items : [item]))
  return flat.length === 1 ? flat[0] : { type: 'row', items: flat }
}

class Parser {
  i = 0
  src: string
  constructor(src: string) {
    this.src = src
  }

  parse(): MathNode {
    const node = row(this.parseExpr(null))
    if (this.i < this.src.length) {
      const rest = this.src.slice(this.i).trim()
      if (rest) return row([node, { type: 'text', value: rest }])
    }
    return node
  }

  private parseExpr(until: string | null): MathNode[] {
    const items: MathNode[] = []
    while (this.i < this.src.length) {
      this.skipSpaces()
      const ch = this.src[this.i]
      if (!ch || ch === until || ch === ')' || ch === ']' || ch === '}') break
      const left = this.parseJuxtaposition()
      if (!left) break
      this.skipSpaces()
      if (this.src[this.i] === '/') {
        const slashAt = this.i
        this.i += 1
        const right = this.parseJuxtaposition()
        if (!right) {
          items.push(left, { type: 'op', value: '/' })
          break
        }
        if (this.keepSlash(left, right, slashAt)) items.push(left, { type: 'text', value: '/' }, right)
        else {
          const split = splitLeadingPower(left)
          if (split) items.push(split.head, { type: 'frac', num: split.rest, den: right })
          else items.push({ type: 'frac', num: left, den: right })
        }
        if (this.i === slashAt) break
      } else {
        items.push(left)
      }
    }
    return items
  }

  private parseJuxtaposition(): MathNode | null {
    const factors: MathNode[] = []
    while (this.i < this.src.length) {
      this.skipSpaces()
      const ch = this.src[this.i]
      if (!ch || STOP.has(ch)) break
      const atom = this.parseAtom()
      if (!atom) break
      factors.push(atom)
    }
    if (factors.length === 0) {
      const ch = this.src[this.i]
      if (ch && STOP.has(ch) && ch !== '/' && ch !== ')' && ch !== ']' && ch !== '}') {
        this.i += 1
        return { type: 'op', value: ch }
      }
      return null
    }
    return row(factors)
  }

  private parseAtom(): MathNode | null {
    this.skipSpaces()
    const ch = this.src[this.i]
    if (!ch) return null

    if (ch === '√') {
      this.i += 1
      this.skipSpaces()
      const body = this.parseAtom()
      return { type: 'rad', body: unwrapRadicand(body ?? { type: 'text', value: '' }) }
    }

    if (ch === '(' || ch === '[' || ch === '{') {
      const close = ch === '(' ? ')' : ch === '[' ? ']' : '}'
      this.i += 1
      const body = row(this.parseExpr(close))
      if (this.src[this.i] === close) this.i += 1
      return this.attachScripts({ type: 'group', open: ch, close, body })
    }

    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(this.src[this.i + 1] ?? ''))) {
      return this.parseNumber()
    }

    const fn = FUNCTIONS.find((name) => this.src.startsWith(name, this.i) && !/[A-Za-z]/.test(this.src[this.i + name.length] ?? ''))
    if (fn) {
      this.i += fn.length
      return this.attachScripts({ type: 'fn', name: fn })
    }

    const unit = UNITS.find((name) => this.src.startsWith(name, this.i) && !isLetter(this.src[this.i + name.length]))
    if (unit) {
      this.i += unit.length
      const node: MathNode = { type: 'ident', base: unit, source: unit, upright: true }
      const scripted = this.attachScripts(node)
      if (scripted.type === 'ident' && scripted.sup) scripted.source = `${unit}${scripted.sup}`
      return scripted
    }

    if (this.src.startsWith('GB/T', this.i)) {
      this.i += 4
      if (this.src[this.i] === ' ') {
        this.i += 1
        return { type: 'text', value: 'GB/T ' }
      }
      return { type: 'text', value: 'GB/T' }
    }

    if (this.src.startsWith('GB', this.i)) {
      this.i += 2
      return { type: 'ident', base: 'GB', source: 'GB', upright: true }
    }

    if (/[A-Za-z]/.test(ch) && this.followsNumber()) {
      const run = this.peekLatinRun()
      if (run.length >= 2) {
        this.i += run.length
        return { type: 'ident', base: run, source: run, upright: true }
      }
    }

    if (isLetter(ch)) return this.parseIdent()

    if (ch === '°') {
      this.i += 1
      return { type: 'op', value: '°' }
    }

    return null
  }

  private parseNumber(): MathNode {
    const start = this.i
    while (this.i < this.src.length && /[0-9.]/.test(this.src[this.i])) this.i += 1
    const value = this.src.slice(start, this.i)
    const sup = this.readSuperscript()
    return sup ? { type: 'num', value, sup } : { type: 'num', value }
  }

  private parseIdent(): MathNode {
    const start = this.i
    const base = this.src[this.i]
    this.i += 1
    let sub = ''
    if (this.src[this.i] === '_') {
      this.i += 1
      while (this.i < this.src.length && isSubscriptChar(this.src[this.i])) {
        sub += this.src[this.i]
        this.i += 1
      }
    }
    while (this.i < this.src.length && SUBSCRIPT[this.src[this.i]]) {
      sub += SUBSCRIPT[this.src[this.i]]
      this.i += 1
    }
    if (base === 'L' && /^\d+$/.test(sub) && this.src[this.i] === 'h' && !/[A-Za-z]/.test(this.src[this.i + 1] ?? '')) {
      sub += 'h'
      this.i += 1
    }
    const node: MathNode = {
      type: 'ident',
      base,
      sub: sub || undefined,
      source: this.src.slice(start, this.i),
      upright: this.isUnitLetter(base, start) || undefined,
    }
    const scripted = this.attachScripts(node)
    if (scripted.type === 'ident') {
      scripted.source = this.src.slice(start, this.i)
    }
    return scripted
  }

  private attachScripts(node: MathNode): MathNode {
    let sup = ''
    if (this.src[this.i] === '′' || this.src[this.i] === "'") {
      sup += '′'
      this.i += 1
    }
    const more = this.readSuperscript()
    if (more) sup += more
    if (this.src[this.i] === '*') {
      sup += '*'
      this.i += 1
    }
    if (!sup) return node
    if (node.type === 'ident' || node.type === 'fn' || node.type === 'num') return { ...node, sup }
    if (node.type === 'group') {
      return row([node, { type: 'num', value: '', sup }])
    }
    return node
  }

  private readSuperscript(): string | undefined {
    let sup = ''
    if (this.src[this.i] === '^') {
      this.i += 1
      while (this.i < this.src.length && /[0-9+\-−]/.test(this.src[this.i])) {
        sup += this.src[this.i]
        this.i += 1
      }
    }
    while (this.i < this.src.length && SUPERSCRIPT[this.src[this.i]]) {
      sup += SUPERSCRIPT[this.src[this.i]]
      this.i += 1
    }
    return sup || undefined
  }

  private keepSlash(left: MathNode, right: MathNode, slashAt: number): boolean {
    const a = plain(left)
    const b = plain(right)
    if ((a === 'GB' && b === 'T') || (a === 'r' && b === 'min')) return true
    if (right.type !== 'num' || !/^\d{2,}$/.test(right.value)) return false
    return /GB\/T\s*\d+$/.test(this.src.slice(Math.max(0, slashAt - 20), slashAt))
  }

  private skipSpaces() {
    while (this.src[this.i] === ' ') this.i += 1
  }

  private followsNumber(): boolean {
    let j = this.i - 1
    while (j >= 0 && this.src[j] === ' ') j -= 1
    return j >= 0 && /[0-9]/.test(this.src[j])
  }

  private peekLatinRun(): string {
    let j = this.i
    while (j < this.src.length && /[A-Za-z]/.test(this.src[j])) j += 1
    return this.src.slice(this.i, j)
  }

  private isUnitLetter(base: string, start: number): boolean {
    if (base !== 'N' && base !== 'h') return false
    let j = start - 1
    while (j >= 0 && this.src[j] === ' ') j -= 1
    const prev = j >= 0 ? this.src[j] : ''
    const next = this.src[this.i] ?? ''
    if (base === 'h') return /[0-9]/.test(prev) && (next === '' || next === ' ' || next === ',' || next === '。')
    return (prev === '' || /[0-9]/.test(prev) || prev === '·') && (next === '·' || next === '' || next === ' ')
  }
}

function plain(node: MathNode): string {
  if (node.type === 'ident') return node.base
  if (node.type === 'num') return node.value
  if (node.type === 'fn') return node.name
  if (node.type === 'text') return node.value
  if (node.type === 'row' && node.items.length === 1) return plain(node.items[0])
  return ''
}

export function parseMath(text: string): MathNode {
  return new Parser(text).parse()
}

export function unwrapRadicand(node: MathNode): MathNode {
  if (node.type === 'group' && (node.open === '[' || node.open === '{')) return node.body
  return node
}

function splitLeadingPower(node: MathNode): { head: MathNode; rest: MathNode } | null {
  if (node.type !== 'row' || node.items.length < 2) return null
  const first = node.items[0]
  if (first.type !== 'num' || !first.sup) return null
  return { head: first, rest: row(node.items.slice(1)) }
}
