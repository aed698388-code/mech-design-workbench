import { glossaryAliases, type GlossaryContext, type GlossaryTerm } from './terms'

export interface TextToken {
  text: string
  term?: GlossaryTerm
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

interface NormalizedText {
  norm: string
  startMap: number[]
  endMap: number[]
}

export function normalizeGlossaryText(text: string): string {
  return [...text].map((ch) => SUBSCRIPT[ch] ?? ch).join('')
}

function normalizeWithMap(text: string): NormalizedText {
  let norm = ''
  const startMap: number[] = []
  const endMap: number[] = []
  for (let i = 0; i < text.length; i += 1) {
    const mapped = SUBSCRIPT[text[i]] ?? text[i]
    for (let k = 0; k < mapped.length; k += 1) {
      norm += mapped[k]
      startMap.push(i)
      endMap.push(i + 1)
    }
  }
  return { norm, startMap, endMap }
}

function isWordChar(ch: string | undefined): boolean {
  if (!ch) return false
  return /[A-Za-z0-9_]/.test(ch)
}

function hasCjk(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text)
}

function canPlace(text: string, start: number, alias: string): boolean {
  const end = start + alias.length
  const before = text[start - 1]
  const after = text[end]
  const aliasStartsWord = isWordChar(alias[0])
  const aliasEndsWord = isWordChar(alias[alias.length - 1])
  if (aliasStartsWord && isWordChar(before)) return false
  if (aliasEndsWord && isWordChar(after) && !/[0-9]/.test(after ?? '')) return false
  return true
}

function extendSymbolEnd(norm: string, end: number, alias: string): number {
  if (hasCjk(alias)) return end
  let next = end
  while (next < norm.length && /[0-9]/.test(norm[next])) next += 1
  return next
}

export function tokenizeTerms(text: string, context: GlossaryContext = 'any'): TextToken[] {
  if (!text) return []
  const aliases = glossaryAliases(context)
  const { norm, startMap, endMap } = normalizeWithMap(text)
  const tokens: TextToken[] = []
  let i = 0
  let buffer = ''

  const flush = () => {
    if (buffer) {
      tokens.push({ text: buffer })
      buffer = ''
    }
  }

  while (i < norm.length) {
    let matched: { alias: string; term: GlossaryTerm } | undefined
    for (const item of aliases) {
      if (norm.startsWith(item.alias, i) && canPlace(norm, i, item.alias)) {
        matched = item
        break
      }
    }
    if (matched) {
      flush()
      const rawEnd = i + matched.alias.length
      const end = extendSymbolEnd(norm, rawEnd, matched.alias)
      const origStart = startMap[i]
      const origEnd = endMap[end - 1]
      tokens.push({ text: text.slice(origStart, origEnd), term: matched.term })
      i = end
    } else {
      buffer += text[startMap[i]]
      i += 1
    }
  }
  flush()
  return tokens
}
