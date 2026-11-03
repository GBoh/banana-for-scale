// BFS Scoring and Rating. Constants here are the tuning knobs (Q4).

export type Band = 0 | 1 | 2 | 3 | 4 | 5

// Bananas come from the rounded score the player sees, so the two never disagree (D29).
const BAND_MIN_SCORE: [Band, number][] = [
  [4, 90],
  [3, 75],
  [2, 55],
  [1, 30],
]

export function isBullseye(guess: number, answer: number) {
  return 100 * guess <= 102 * answer && 102 * guess >= 100 * answer
}

export function bandOf(guess: number, answer: number): Band {
  if (isBullseye(guess, answer)) return 5
  const score = scoreOf(guess, answer)
  for (const [band, min] of BAND_MIN_SCORE) if (score >= min) return band
  return 0
}

export function scoreOf(guess: number, answer: number): number {
  if (isBullseye(guess, answer)) return 100
  return Math.round(100 * Math.max(0, 1 - Math.abs(Math.log(guess / answer)) / Math.LN10))
}

export function arrowOf(guess: number, answer: number) {
  return guess > answer ? '⬆️' : guess < answer ? '⬇️' : '🎯'
}

const RATINGS: [number, string][] = [
  [450, 'Certified Reference Measurer'],
  [350, 'Reliable Measurer'],
  [250, 'Provisional Measurer'],
  [150, 'Measurer Under Review'],
  [0, 'Measurements Inadmissible'],
]

export const ratingOf = (total: number) => RATINGS.find(([min]) => total >= min)![1]
