// Over or Under: five targets a day, each with a line in bananas. The player calls over or under
// and bets 1–3 bananas from a bunch that starts at 10. Knowing the answer pays off as bet sizing;
// not knowing it is a coin flip with something on it, which is fun in its own right.

import type { Target } from './days'
import { VERIFIED, bananasOf, niceRound, ratio } from './compare'
import { measurementNo } from './voice'
import { mulberry32, shuffle } from './random'

export const OU_DAY_COUNT = 7
export const OU_ROUNDS = 5
export const OU_START = 10
export const OU_MAX_BET = 3
/** Every line is this far from the answer: close enough to be tense, far enough to be fair. */
export const OU_LINE_MIN = 1.12
export const OU_LINE_MAX = 1.5

export interface OUQuestion {
  target: Target
  /** In bananas, two significant figures */
  line: number
}

function makeLine(answer: number, rand: () => number): number {
  for (;;) {
    const f = 1.15 + rand() * 0.3
    const line = niceRound(rand() < 0.5 ? answer * f : answer / f)
    const r = ratio(line, answer)
    if (r >= OU_LINE_MIN && r <= OU_LINE_MAX) return line
  }
}

function makeDay(seed: number): OUQuestion[] {
  const rand = mulberry32(seed)
  const chosen: Target[] = []
  for (const t of shuffle(VERIFIED, rand)) {
    if (chosen.every((c) => ratio(bananasOf(c), bananasOf(t)) >= 1.5)) chosen.push(t)
    if (chosen.length === OU_ROUNDS) break
  }
  return chosen
    .sort((a, b) => a.inches - b.inches)
    .map((target) => ({ target, line: makeLine(bananasOf(target), rand) }))
}

export const OU_DAYS: OUQuestion[][] = Array.from({ length: OU_DAY_COUNT }, (_, i) =>
  makeDay(20261201 + i * 104729),
)

/** A call is stored as one number: +bet for over, −bet for under. */
export type Call = number
export const callOf = (side: 'over' | 'under', bet: number): Call => (side === 'over' ? bet : -bet)

export interface OUResult {
  side: 'over' | 'under'
  bet: number
  ok: boolean
  answer: number
  /** The bunch after this call */
  bunch: number
}

export interface OUState {
  results: OUResult[]
  bunch: number
  /** The most the next call may bet */
  maxBet: number
  /** Out of bananas before the last question */
  bust: boolean
  over: boolean
}

export function playOU(day: OUQuestion[], calls: Call[]): OUState {
  const results: OUResult[] = []
  let bunch = OU_START
  for (const [i, call] of calls.slice(0, day.length).entries()) {
    if (bunch <= 0) break
    const side = call > 0 ? 'over' : 'under'
    const bet = Math.min(Math.abs(call), OU_MAX_BET, bunch)
    const answer = bananasOf(day[i].target)
    const ok = side === 'over' ? answer > day[i].line : answer < day[i].line
    bunch += ok ? bet : -bet
    results.push({ side, bet, ok, answer, bunch })
  }
  const bust = bunch <= 0 && results.length < day.length
  return {
    results,
    bunch,
    maxBet: Math.min(OU_MAX_BET, bunch),
    bust,
    over: bust || results.length >= day.length,
  }
}

export const ouCells = (s: OUState) => s.results.map((r) => (r.ok ? '🟩' : '🟥')).join('')

export function ouLine(s: OUState): string {
  if (s.bunch <= 0) return 'Your bunch has been confiscated. The Bureau will hold it until further notice.'
  if (s.bunch >= 22) return 'An enormous bunch. The Bureau suspects inside knowledge.'
  if (s.bunch > OU_START) return 'You leave with more bananas than you came with. The Bureau notes this.'
  if (s.bunch === OU_START) return 'You leave with exactly the bananas you came with.'
  return 'You leave with fewer bananas. The Bureau thanks you for your contribution.'
}

export function ouShareText(dayIndex: number, s: OUState, link: string) {
  const bets = s.results.map((r) => `${r.side === 'over' ? '⬆️' : '⬇️'}${r.bet}`).join(' ')
  return [
    `Banana for Scale: Over or Under #${measurementNo(dayIndex)}`,
    `${ouCells(s)} 🍌 ${s.bunch}`,
    bets,
    link,
  ].join('\n')
}

export function ouRawResults(dayIndex: number, day: OUQuestion[], s: OUState) {
  return [
    `BFS POC raw results: over-under, day ${dayIndex + 1}`,
    ...s.results.map(
      (r, i) =>
        `Q${i + 1} | ${day[i].target.name} | line ${day[i].line} | answer ${r.answer.toFixed(1)} | ${r.side} ${r.bet} | ${r.ok ? 'won' : 'lost'} | bunch ${r.bunch}`,
    ),
    `bunch ${s.bunch}${s.bust ? ' (bust)' : ''}`,
  ].join('\n')
}
