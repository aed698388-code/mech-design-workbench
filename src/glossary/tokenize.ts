import { glossaryAliases, type GlossaryTerm } from './terms'

export interface TextToken {
  text: string
  term?: GlossaryTerm
}

function isWordChar(ch: string | undefined): boolean {
  if (!ch) return false
  return /[A-Za-z0-9_]/.test(ch)
}

function canPlace(text: string, start: number, alias: string): boolean {
  const end = start + alias.length
  const before = text[start - 1]
  const after = text[end]
  const aliasStartsWord = isWordChar(alias[0])
  const aliasEndsWord = isWordChar(alias[alias.length - 1])
  if (aliasStartsWord && isWordChar(before)) return false
  if (aliasEndsWord && isWordChar(after)) return false
  return true
}

export function tokenizeTerms(text: string): TextToken[] {
  if (!text) return []
  const aliases = glossaryAliases()
  const tokens: TextToken[] = []
  let i = 0
  let buffer = ''

  const flush = () => {
    if (buffer) {
      tokens.push({ text: buffer })
      buffer = ''
    }
  }

  while (i < text.length) {
    let matched: { alias: string; term: GlossaryTerm } | undefined
    for (const item of aliases) {
      if (text.startsWith(item.alias, i) && canPlace(text, i, item.alias)) {
        matched = item
        break
      }
    }
    if (matched) {
      flush()
      tokens.push({ text: matched.alias, term: matched.term })
      i += matched.alias.length
    } else {
      buffer += text[i]
      i += 1
    }
  }
  flush()
  return tokens
}
