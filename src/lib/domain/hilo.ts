// The higher/lower game (D35–D47, BFS Playtest 3): one measurement a day, always in whole
// bananas, up to 6 guesses. A guess within ±5% solves the round; the player may keep going for the
// Golden Peel (±0.5%, or the nearest whole banana). Before solving, every guess gets an arrow and a
// distance band; from the solving guess on, no direction is given (D47).

import { DAYS, type Round, type Target } from './days'
import { answerOf } from './measure'
import { measurementNo } from './voice'

export const MAX_GUESSES = 6

// Relative windows, judged on the ratio: within ±w means guess/answer is between 1/(1+w) and 1+w.
// Written per mille, (1000 + n)/1000, so 1005 against 1000 isn't lost to floating point.
const within = (guess: number, answer: number, perMille: number) =>
  1000 * guess <= (1000 + perMille) * answer && (1000 + perMille) * guess >= 1000 * answer

export const SOLVE_WINDOW = 0.05
export const PEEL_WINDOW = 0.005

export const isSolved = (guess: number, answer: number) => within(guess, answer, 50)

/** D37: ±0.5%, and the nearest whole banana always counts. */
export const isPeel = (guess: number, answer: number) => within(guess, answer, 5) || guess === Math.round(answer)

export type Band = 1 | 2 | 3

/** D39, by ratio: 3 = more than 3× off, 2 = 1.5–3×, 1 = within 1.5×. */
export function bandOf(guess: number, answer: number): Band {
  const r = Math.max(guess / answer, answer / guess)
  return r > 3 ? 3 : r > 1.5 ? 2 : 1
}

export type Feedback =
  | { kind: 'miss'; dir: 'higher' | 'lower'; band: Band }
  /** The first guess within ±5% that isn't the Golden Peel */
  | { kind: 'solved' }
  | { kind: 'peel' }
  /** After solving: not the Golden Peel. No direction (D47). */
  | { kind: 'not-quite' }

/** Whole bananas the next guess may be, inclusive. `max` is null while there is no upper bound. */
export interface Range {
  min: number
  max: number | null
}

export interface RoundState {
  feedback: Feedback[]
  /** 1-based guess that first landed within ±5%, or null */
  solvedAt: number | null
  peeled: boolean
  over: boolean
  range: Range
}

/**
 * Replays the guesses. The range lock (D40, D45) comes from what the player has been told:
 * before solving, the arrows' direction only (not the bands); after solving, ±5% around the
 * solving guess. It is never built from the answer itself, which would give the answer away.
 */
export function play(guesses: number[], answer: number): RoundState {
  const feedback: Feedback[] = []
  let solvedAt: number | null = null
  let peeled = false
  let min = 1
  let max: number | null = null

  guesses.forEach((g, i) => {
    if (peeled) return
    if (solvedAt === null && isSolved(g, answer)) {
      solvedAt = i + 1
      // The player now knows the answer is within ±5% of g. Widened a little so the whole banana
      // that earns the Golden Peel is always inside the range, whichever way it rounds.
      const w = (1 + SOLVE_WINDOW) * (1 + PEEL_WINDOW)
      min = Math.max(min, Math.ceil(g / w) - 1)
      max = Math.min(max ?? Infinity, Math.floor(g * w) + 1)
    }
    if (isPeel(g, answer)) {
      peeled = true
      feedback.push({ kind: 'peel' })
    } else if (solvedAt === i + 1) {
      feedback.push({ kind: 'solved' })
    } else if (solvedAt !== null) {
      feedback.push({ kind: 'not-quite' })
    } else if (g < answer) {
      feedback.push({ kind: 'miss', dir: 'higher', band: bandOf(g, answer) })
      min = Math.max(min, g + 1)
    } else {
      feedback.push({ kind: 'miss', dir: 'lower', band: bandOf(g, answer) })
      max = Math.min(max ?? Infinity, g - 1)
    }
  })

  return {
    feedback,
    solvedAt,
    peeled,
    over: peeled || feedback.length >= MAX_GUESSES,
    range: { min, max },
  }
}

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
export const fmt = (n: number) => whole.format(n)

export const rangeText = ({ min, max }: Range) =>
  max === null ? `${fmt(min)} or more` : min === max ? `exactly ${fmt(min)}` : `${fmt(min)} to ${fmt(max)}`

/** Validates typed input against the range lock. Refusals don't use up a guess (D40). */
export function checkGuess(
  text: string,
  guesses: number[],
  answer: number,
): { ok: true; guess: number } | { ok: false; reason: string } {
  const cleaned = text.replace(/[,\s]/g, '')
  if (!/^\d+(\.\d*)?$|^\.\d+$/.test(cleaned) || Number(cleaned) <= 0) {
    return { ok: false, reason: 'The Bureau requires a positive number of bananas.' }
  }
  const n = Number(cleaned)
  if (!Number.isInteger(n)) return { ok: false, reason: 'The Bureau accepts whole bananas only.' }
  const { range } = play(guesses, answer)
  if (n < range.min || (range.max !== null && n > range.max)) {
    return {
      ok: false,
      reason: `Inadmissible. Your earlier estimates have narrowed this to ${rangeText(range)} bananas.`,
    }
  }
  if (guesses.includes(n)) return { ok: false, reason: 'That estimate is already on file.' }
  return { ok: true, guess: n }
}

export const arrowsOf = (f: Feedback) =>
  f.kind === 'miss' ? (f.dir === 'higher' ? '⬆' : '⬇').repeat(f.band) : ''

const BAND_TEXT: Record<Band, string> = {
  3: 'More than 3× off.',
  2: 'Between 1.5× and 3× off.',
  1: 'Within 1.5×, but outside tolerance.',
}

/** The Bureau's line after a guess that didn't end the round. */
export function feedbackLine(f: Feedback): string {
  switch (f.kind) {
    case 'miss':
      return `${f.dir === 'higher' ? 'Higher' : 'Lower'}. ${BAND_TEXT[f.band]}`
    case 'solved':
      return 'Solved: within 5%. The Golden Peel requires ±0.5%. From here the Bureau gives no direction.'
    case 'not-quite':
      return 'Not the Golden Peel. The Bureau gives no direction.'
    case 'peel':
      return 'The Golden Peel.'
  }
}

export const FEEDBACK_LABEL = (f: Feedback) =>
  ({ miss: '', solved: 'Solved', peel: 'Golden Peel', 'not-quite': 'Not quite' })[f.kind]

/** D44: 🟥 more than 3× off, 🟧 1.5–3×, 🟨 within 1.5×, 🟩 solved, 🍌 Golden Peel, ⬜ not quite. */
export function cellOf(f: Feedback): string {
  switch (f.kind) {
    case 'miss':
      return ({ 3: '🟥', 2: '🟧', 1: '🟨' } as const)[f.band]
    case 'solved':
      return '🟩'
    case 'peel':
      return '🍌'
    case 'not-quite':
      return '⬜'
  }
}

export const cellsOf = (s: RoundState) => s.feedback.map(cellOf).join('')

/** D38: "Solved 4/6", or "Unsolved X/6". */
export const scoreText = (s: RoundState) =>
  s.solvedAt === null ? `Unsolved X/${MAX_GUESSES}` : `Solved ${s.solvedAt}/${MAX_GUESSES}`

// The other Q21 shortlist names rotate as the Golden Peel's finding line.
const GOLDEN_LINES = [
  'You have been inducted into the Order of the Bunch.',
  'Peak Ripeness has been achieved.',
  'A bunch has been named in your honor.',
  'Your estimate is indistinguishable from the Reference.',
]

export function findingLine(dayIndex: number, s: RoundState): string {
  if (s.peeled) return GOLDEN_LINES[dayIndex % GOLDEN_LINES.length]
  if (s.solvedAt !== null) {
    return `Solved in ${s.solvedAt}. The Bureau is satisfied. The Golden Peel remains unclaimed.`
  }
  return 'Estimates inadmissible. The Bureau is disappointed, but not surprised.'
}

// ── Targets (D43): random from the whole pool, giraffe-sized to Everest ──

/** Every distinct target in the POC content, each measured in bananas. */
export const POOL: Target[] = [...new Map(DAYS.flat().map((r) => [r.target.name, r.target])).values()]

export const HILO_DAY_COUNT = 14

// A fixed seed so every player gets the same measurement for the same day number.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(items: T[], count: number, seed: number): T[] {
  const rand = mulberry32(seed)
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, count)
}

export const HILO_DAYS: Round[] = pick(POOL, HILO_DAY_COUNT, 20261103).map((target) => ({
  unit: 'banana',
  target,
}))

export const hiloAnswer = (dayIndex: number) => answerOf(HILO_DAYS[dayIndex])

/** D36: the finding is rounded to a whole banana too. */
export const findingText = (answer: number) => fmt(Math.round(answer))

/** The guess nearest the answer by ratio, used for the reveal. */
export const closestOf = (guesses: number[], answer: number) =>
  guesses.reduce((a, b) => (Math.abs(Math.log(b / answer)) < Math.abs(Math.log(a / answer)) ? b : a))

/** D44: one row of cells, the score, and the Golden Peel when earned. */
export function hiloShareText(dayIndex: number, guesses: number[], link: string) {
  const s = play(guesses, hiloAnswer(dayIndex))
  return [
    `Banana for Scale: Measurement #${measurementNo(dayIndex)}`,
    `${cellsOf(s)} ${scoreText(s)}${s.peeled ? ' · Golden Peel' : ''}`,
    link,
  ].join('\n')
}

export function hiloRawResults(dayIndex: number, guesses: number[], variant: string) {
  const a = hiloAnswer(dayIndex)
  const s = play(guesses, a)
  return [
    `BFS POC raw results: higher/lower v2, day ${dayIndex + 1}, variant ${variant.toUpperCase()}`,
    `${HILO_DAYS[dayIndex].target.name} | answer ${a.toFixed(2)} bananas`,
    ...guesses.map((g, i) => {
      const f = s.feedback[i]
      return `G${i + 1} | guess ${g} | ${f.kind}${f.kind === 'miss' ? ` ${f.dir} ${f.band}` : ''}`
    }),
    `${scoreText(s)}${s.peeled ? ' | Golden Peel' : ''}`,
  ].join('\n')
}
