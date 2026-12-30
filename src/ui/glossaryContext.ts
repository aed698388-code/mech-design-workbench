import { createContext } from 'react'
import type { GlossaryContext, GlossaryTerm } from '../glossary/terms'

export interface GlossaryApi {
  context: GlossaryContext
  open: (term: GlossaryTerm, x: number, y: number) => void
}

export const GlossaryUiContext = createContext<GlossaryApi | null>(null)
