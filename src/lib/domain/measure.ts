import type { Round } from './days'
import { UNITS } from './units'

export const answerOf = (round: Round) => round.target.inches / UNITS[round.unit].inches

const fixed2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fixed1 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/** The Bureau's absurd precision: 514.29 */
export const formatFinding = (n: number) => fixed2.format(n)

/** Accepts "1,234.5" and " 500 "; returns null for anything that isn't a positive number. */
export function parseGuess(text: string): number | null {
  const cleaned = text.replace(/[,\s]/g, '')
  if (!/^\d*\.?\d+$|^\d+\.$/.test(cleaned)) return null
  const n = Number(cleaned)
  return Number.isFinite(n) && n > 0 ? n : null
}

/** "2.8% under", "37% over", "3.2× under" or "exact" (BFS Measurement Math, display rules). */
export function describeMiss(guess: number, answer: number): string {
  if (guess === answer) return 'exact'
  const side = guess > answer ? 'over' : 'under'
  const f = Math.max(guess / answer, answer / guess)
  const pct = (Math.abs(guess - answer) / answer) * 100
  if (f < 1.1) return `${fixed1.format(pct)}% ${side}`
  if (f < 2) return `${whole.format(pct)}% ${side}`
  return `${fixed1.format(f)}× ${side}`
}
