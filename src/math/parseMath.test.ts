import { describe, expect, it } from 'vitest'
import { parseMath, splitRichText } from './parseMath'

describe('formula parser', () => {
  it('turns underscore symbols into subscript nodes', () => {
    const node = parseMath('K_A')
    expect(node).toMatchObject({ type: 'ident', base: 'K', sub: 'A', source: 'K_A' })
  })

  it('keeps Greek letters inside subscripts', () => {
    expect(parseMath('K_α')).toMatchObject({ type: 'ident', base: 'K', sub: 'α', source: 'K_α' })
    expect(parseMath('Z_ε')).toMatchObject({ type: 'ident', base: 'Z', sub: 'ε', source: 'Z_ε' })
    expect(parseMath('Y_β')).toMatchObject({ type: 'ident', base: 'Y', sub: 'β', source: 'Y_β' })
    expect(parseMath('ε_α')).toMatchObject({ type: 'ident', base: 'ε', sub: 'α', source: 'ε_α' })
  })

  it('reads unicode subscripts and superscripts', () => {
    expect(parseMath('d₁')).toMatchObject({ type: 'ident', base: 'd', sub: '1' })
    expect(parseMath('10⁷')).toMatchObject({ type: 'num', value: '10', sup: '7' })
    expect(parseMath('z₁²')).toMatchObject({ type: 'ident', base: 'z', sub: '1', sup: '2' })
  })

  it('builds a stacked fraction and a radical that covers the radicand', () => {
    const node = parseMath('√[K F_t /(b d₁)]')
    expect(node.type).toBe('rad')
    if (node.type !== 'rad') return
    expect(node.body.type).toBe('frac')
  })

  it('keeps a scientific coefficient outside the following fraction', () => {
    const node = parseMath('9.55×10⁶ P / n₁')
    expect(node.type).toBe('row')
    if (node.type !== 'row') return
    const frac = node.items.find((item) => item.type === 'frac')
    expect(frac).toMatchObject({ type: 'frac', num: { type: 'ident', base: 'P' }, den: { type: 'ident', base: 'n', sub: '1' } })
    expect(node.items.some((item) => item.type === 'num' && item.value === '10' && item.sup === '6')).toBe(true)
  })

  it('keeps a numeric coefficient inside the numerator', () => {
    expect(parseMath('2T₁/d₁')).toMatchObject({
      type: 'frac',
      num: { type: 'row' },
      den: { type: 'ident', base: 'd', sub: '1' },
    })
  })

  it('attaches a superscript to a unit and covers a unit radical', () => {
    expect(parseMath('mm²')).toMatchObject({ type: 'ident', base: 'mm', sup: '2', upright: true })
    const radical = parseMath('√MPa')
    expect(radical).toMatchObject({ type: 'rad', body: { type: 'ident', base: 'MPa', upright: true } })
  })

  it('keeps GB/T and r/min as plain slashes', () => {
    const gb = parseMath('GB/T')
    expect(JSON.stringify(gb)).toContain('GB/T')
    expect(JSON.stringify(gb)).not.toContain('"frac"')
    const speed = parseMath('r/min')
    expect(JSON.stringify(speed)).not.toContain('"frac"')
    const pair = parseMath('GB/T 5782/5783')
    expect(JSON.stringify(pair)).not.toContain('"frac"')
    expect(JSON.stringify(pair)).toContain('GB/T ')
    expect(JSON.stringify(pair)).toContain('5782')
    expect(JSON.stringify(pair)).toContain('5783')
    expect(JSON.stringify(parseMath('5.50/960'))).toContain('"frac"')
  })

  it('keeps hour suffixes inside the life subscript and stops subscripts at commas', () => {
    expect(parseMath('L₁₀h')).toMatchObject({ type: 'ident', base: 'L', sub: '10h' })
    const node = parseMath('min(σ_Hlim1, σ_Hlim2)')
    expect(JSON.stringify(node)).toContain('"sub":"Hlim1"')
    expect(JSON.stringify(node)).toContain('"sub":"Hlim2"')
    expect(JSON.stringify(node)).not.toContain('Hlim1,')
  })

  it('sets function names before Greek arguments and keeps material names upright', () => {
    expect(parseMath('cosδ')).toMatchObject({ type: 'row', items: [{ type: 'fn', name: 'cos' }, { type: 'ident', base: 'δ' }] })
    expect(parseMath('tanα')).toMatchObject({ type: 'row', items: [{ type: 'fn', name: 'tan' }, { type: 'ident', base: 'α' }] })
    expect(parseMath('40Cr')).toMatchObject({ type: 'row', items: [{ type: 'num', value: '40' }, { type: 'ident', base: 'Cr', upright: true }] })
    expect(parseMath('8000h')).toMatchObject({ type: 'row', items: [{ type: 'num', value: '8000' }, { type: 'ident', base: 'h', upright: true }] })
  })

  it('splits Chinese notes away from formula spans', () => {
    const segments = splitRichText('采用公式 σ_H = Z_E。')
    expect(segments.some((segment) => segment.kind === 'math' && segment.text.includes('σ_H'))).toBe(true)
    expect(segments.some((segment) => segment.kind === 'prose' && segment.text.includes('采用公式'))).toBe(true)
  })
})
