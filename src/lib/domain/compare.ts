// Shared by the three comparison games (the Lineup, Over or Under, Which One?): the targets, each
// measured in bananas, and how the games write numbers. They reuse the verified five-round targets.

import { DAYS, type Target } from './days'
import { UNITS } from './units'

/** Every distinct verified target in the POC content, smallest first. */
export const VERIFIED: Target[] = [...new Map(DAYS.flat().map((r) => [r.target.name, r.target])).values()]
  .filter((t) => t.verified)
  .sort((a, b) => a.inches - b.inches)

export const bananasOf = (t: Target) => t.inches / UNITS.banana.inches

/** How far apart two sizes are, as a ratio of at least 1: 2 means one is twice the other. */
export const ratio = (a: number, b: number) => Math.max(a / b, b / a)

/** Two significant figures: 1,516 → 1,500; 72.3 → 72; 8.4 → 8.4. For lines and "about" numbers. */
export function niceRound(n: number): number {
  const step = 10 ** (Math.floor(Math.log10(n)) - 1)
  return Math.round(Math.round(n / step) * step * 10) / 10
}

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const oneDp = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** A count of bananas as the games show it: "1,516", or "8.4" under ten. */
export const fmtBananas = (n: number) => (n < 10 ? oneDp : whole).format(n)

/** "the Saturn V rocket" → "The Saturn V rocket", for the start of a card */
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
