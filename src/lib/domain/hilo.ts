// The higher/lower variant (D30–D34, BFS Playtest 2): one measurement a day, always in bananas,
// up to 5 guesses. Every guess gets an arrow and a tier; the round ends on the top tier or after 5.

import { DAYS, type Round } from './days'
import { answerOf, formatFinding } from './measure'
import { measurementNo } from './voice'

export const MAX_GUESSES = 5

export type Tier = 0 | 1 | 2 | 3

// Relative windows, judged on the ratio like the bullseye: within ±w means guess/answer is
// between 1/(1+w) and 1+w. Written as (1000 + n)/1000 so the comparison needs no division.
const TIER_PER_MILLE: [Tier, number][] = [
  [3, 5], // ±0.5%
  [2, 20], // ±2%
  [1, 100], // ±10%
]

export function tierOf(guess: number, answer: number): Tier {
  for (const [tier, n] of TIER_PER_MILLE) {
    if (1000 * guess <= (1000 + n) * answer && (1000 + n) * guess >= 1000 * answer) return tier
  }
  return 0
}

/** Top tier name is open (BFS Open Questions Q21); this is the proposed label. */
export const TIER_NAMES: Record<Tier, string> = {
  0: 'Outside tolerance',
  1: 'Within Tolerance',
  2: 'Certified Match',
  3: 'The Golden Peel',
}

export const TIER_WINDOWS: Record<Tier, string> = { 0: '', 1: '±10%', 2: '±2%', 3: '±0.5%' }

export const TIER_CELLS: Record<Tier, string> = { 0: '⬜', 1: '🟨', 2: '🟩', 3: '🍌' }

/** Where the answer lies from this guess, in the player's terms: "Higher" means guess bigger. */
export function directionOf(guess: number, answer: number): 'higher' | 'lower' | 'exact' {
  return guess < answer ? 'higher' : guess > answer ? 'lower' : 'exact'
}

export const isOver = (guesses: number[], answer: number) =>
  guesses.length >= MAX_GUESSES || guesses.some((g) => tierOf(g, answer) === 3)

/**
 * Area under the curve, 0–15 (D33): each of the 5 guesses earns the best tier reached so far.
 * Reaching the top tier ends the round, and its 3 carries through the unused guesses.
 */
export function areaScore(guesses: number[], answer: number): number {
  let best = 0
  let total = 0
  for (let i = 0; i < MAX_GUESSES; i++) {
    if (i < guesses.length) best = Math.max(best, tierOf(guesses[i], answer))
    total += best
  }
  return total
}

export const bestTierOf = (guesses: number[], answer: number): Tier =>
  guesses.reduce<Tier>((best, g) => Math.max(best, tierOf(g, answer)) as Tier, 0)

/** The guess nearest the answer by ratio, used for the reveal. */
export const closestOf = (guesses: number[], answer: number) =>
  guesses.reduce((a, b) => (Math.abs(Math.log(b / answer)) < Math.abs(Math.log(a / answer)) ? b : a))

// Q22 (proposed): each of the first 7 POC days plays its Round 5 target, the largest, in bananas.
export const HILO_DAYS: Round[] = DAYS.slice(0, 7).map((day) => ({ unit: 'banana', target: day[4].target }))

export const hiloAnswer = (dayIndex: number) => answerOf(HILO_DAYS[dayIndex])

/** Bureau feedback after a guess that didn't end the round. */
export function feedbackLine(guess: number, answer: number): string {
  const dir = directionOf(guess, answer) === 'higher' ? 'Higher.' : 'Lower.'
  switch (tierOf(guess, answer)) {
    case 2:
      return `${dir} Certified Match. The Bureau invites further precision.`
    case 1:
      return `${dir} Within Tolerance. The Bureau requests a revised estimate.`
    default:
      return `${dir} The Bureau requests a revised estimate.`
  }
}

// The other shortlisted names from Q21 rotate as the top tier's finding line.
const GOLDEN_LINES = [
  'You have been inducted into the Order of the Bunch.',
  'Peak Ripeness has been achieved.',
  'A bunch has been named in your honor.',
  'Your estimate is indistinguishable from the Reference.',
]

export function findingLine(dayIndex: number, best: Tier, used: number): string {
  switch (best) {
    case 3:
      return `${GOLDEN_LINES[dayIndex % GOLDEN_LINES.length]} Calibrated in ${used} ${used === 1 ? 'estimate' : 'estimates'}.`
    case 2:
      return 'Certified Match. The Bureau records this with quiet satisfaction.'
    case 1:
      return 'Within Tolerance. The Bureau is satisfied, with reservations.'
    default:
      return 'Estimates inadmissible. The Bureau is disappointed, but not surprised.'
  }
}

export const cellsOf = (guesses: number[], answer: number) =>
  guesses.map((g) => TIER_CELLS[tierOf(g, answer)]).join('')

/** D34: one row of guess cells plus the score. */
export function hiloShareText(dayIndex: number, guesses: number[], link: string) {
  const a = hiloAnswer(dayIndex)
  return [
    `Banana for Scale (higher/lower): Measurement #${measurementNo(dayIndex)}`,
    `${cellsOf(guesses, a)} ${areaScore(guesses, a)}/15`,
    link,
  ].join('\n')
}

export function hiloRawResults(dayIndex: number, guesses: number[], variant: string) {
  const a = hiloAnswer(dayIndex)
  return [
    `BFS POC raw results: higher/lower, day ${dayIndex + 1}, variant ${variant.toUpperCase()}`,
    `${HILO_DAYS[dayIndex].target.name} | answer ${formatFinding(a)} bananas`,
    ...guesses.map((g, i) => `G${i + 1} | guess ${g} | ${directionOf(g, a)} | tier ${tierOf(g, a)}`),
    `score ${areaScore(guesses, a)}/15`,
  ].join('\n')
}
