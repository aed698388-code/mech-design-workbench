import { describe, expect, it } from 'vitest'
import { tokenizeTerms } from './tokenize'

describe('glossary tokenizer', () => {
  it('marks professional symbols and Chinese names in a contact formula', () => {
    const tokens = tokenizeTerms('σ_H = Z_E Z_H Z_ε Z_β √[K F_t /(b d₁) · (u±1)/u] ≤ [σ_H]', 'gear')
    const ids = tokens.filter((t) => t.term).map((t) => t.term?.id)
    expect(ids).toEqual(expect.arrayContaining(['sigma-h', 'ze', 'zh', 'contact-ratio', 'helix-factor', 'k', 'ft', 'pitch-diameter']))
  })

  it('prefers longer names such as 许用接触应力 over 接触应力', () => {
    const tokens = tokenizeTerms('许用接触应力 [σ_H]')
    expect(tokens[0]?.term?.id).toBe('sigma-h')
    expect(tokens.some((t) => t.text === '接触应力' && t.term?.name === '接触应力')).toBe(false)
  })

  it('does not treat ordinary letters inside other words as terms', () => {
    const tokens = tokenizeTerms('GB/T 3480')
    expect(tokens.every((t) => !t.term)).toBe(true)
  })

  it('recognizes KA in both symbol and Chinese forms', () => {
    expect(tokenizeTerms('工况系数 K_A').filter((t) => t.term?.id === 'ka')).toHaveLength(2)
  })

  it('marks unicode subscript symbols used in gear formulas', () => {
    const tokens = tokenizeTerms('T₁ = 9.55×10⁶ P / n₁，d₁ = m z₁', 'gear')
    const marked = tokens.filter((t) => t.term).map((t) => `${t.text}:${t.term?.id}`)
    expect(marked).toEqual(expect.arrayContaining(['T₁:torque', 'n₁:speed', 'd₁:pitch-diameter', 'z₁:teeth']))
  })

  it('treats d₂ as pitch diameter on gears and as screw diameter on screws', () => {
    expect(tokenizeTerms('d₂', 'gear').find((t) => t.term)?.term?.id).toBe('pitch-diameter')
    expect(tokenizeTerms('d₂', 'screw').find((t) => t.term)?.term?.id).toBe('pitch-diameter-screw')
  })

  it('keeps the original subscript text on the clickable term', () => {
    const token = tokenizeTerms('σ_F1 ≤ [σ_F]', 'gear').find((t) => t.term?.id === 'sigma-f')
    expect(token?.text).toBe('σ_F1')
  })
})
