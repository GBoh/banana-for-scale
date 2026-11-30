// The Lineup: a banana and one anchor card sit on a size line; eight more cards are dealt one at a
// time and the player puts each where it belongs. A wrong placement still lands in the right spot,
// and every placed card shows its size in bananas, so each card helps the player read the next.

import type { Target } from './days'
import { VERIFIED, bananasOf, ratio } from './compare'
import { measurementNo } from './voice'
import { mulberry32, shuffle } from './random'

export const LINEUP_DAY_COUNT = 7
export const LINEUP_CARDS = 8
/** No two cards on a day are closer than this, so every placement has a right answer worth arguing. */
export const LINEUP_MIN_RATIO = 1.25

export interface LineupDay {
  /** Placed for free at the start, so the first card has something to be compared with */
  anchor: Target
  /** In the order they are dealt */
  cards: Target[]
}

function makeDay(seed: number): LineupDay {
  const rand = mulberry32(seed)
  const chosen: Target[] = []
  for (const t of shuffle(VERIFIED, rand)) {
    if (chosen.every((c) => ratio(bananasOf(c), bananasOf(t)) >= LINEUP_MIN_RATIO)) chosen.push(t)
    if (chosen.length === LINEUP_CARDS + 1) break
  }
  // The middle-sized card is the anchor, so the first deal can go either side of it.
  const bySize = [...chosen].sort((a, b) => a.inches - b.inches)
  const anchor = bySize[Math.floor(bySize.length / 2)]
  return { anchor, cards: chosen.filter((t) => t !== anchor) }
}

export const LINEUP_DAYS: LineupDay[] = Array.from({ length: LINEUP_DAY_COUNT }, (_, i) =>
  makeDay(20261130 + i * 7919),
)

export interface Placement {
  card: Target
  /** The gap the player chose: 0 is "smaller than every card on the line" (still above the banana) */
  gap: number
  correctGap: number
  ok: boolean
}

export interface LineupState {
  /** The cards on the line, smallest first (the banana is drawn before them) */
  line: Target[]
  placements: Placement[]
  /** The card to place next, or null when the day is over */
  next: Target | null
  score: number
  over: boolean
}

/** Where a card belongs on a line: the number of cards smaller than it. */
export const correctGapOf = (line: Target[], card: Target) => line.filter((t) => t.inches < card.inches).length

export function playLineup(day: LineupDay, gaps: number[]): LineupState {
  const line = [day.anchor]
  const placements: Placement[] = []
  gaps.slice(0, day.cards.length).forEach((gap, i) => {
    const card = day.cards[i]
    const correctGap = correctGapOf(line, card)
    placements.push({ card, gap, correctGap, ok: gap === correctGap })
    line.splice(correctGap, 0, card)
  })
  const over = placements.length >= day.cards.length
  return {
    line,
    placements,
    next: over ? null : day.cards[placements.length],
    score: placements.filter((p) => p.ok).length,
    over,
  }
}

export const lineupCells = (s: LineupState) => s.placements.map((p) => (p.ok ? '🟩' : '🟥')).join('')

const LINES: [number, string][] = [
  [8, 'A perfect lineup. The Bureau has framed it.'],
  [6, 'A fine lineup. The Bureau has filed it without comment.'],
  [4, 'The lineup is admissible, with corrections in red ink.'],
  [0, 'The Bureau has rearranged your lineup. It was not asked to.'],
]
export const lineupLine = (score: number) => LINES.find(([min]) => score >= min)![1]

export function lineupShareText(dayIndex: number, s: LineupState, link: string) {
  return [
    `Banana for Scale: The Lineup #${measurementNo(dayIndex)}`,
    `${lineupCells(s)} ${s.score}/${LINEUP_CARDS}`,
    link,
  ].join('\n')
}

export function lineupRawResults(dayIndex: number, day: LineupDay, s: LineupState) {
  return [
    `BFS POC raw results: lineup, day ${dayIndex + 1}`,
    `anchor | ${day.anchor.name} | ${bananasOf(day.anchor).toFixed(1)} bananas`,
    ...s.placements.map(
      (p, i) =>
        `C${i + 1} | ${p.card.name} | ${bananasOf(p.card).toFixed(1)} bananas | gap ${p.gap} | correct ${p.correctGap} | ${p.ok ? 'ok' : 'miss'}`,
    ),
    `score ${s.score}/${LINEUP_CARDS}`,
  ].join('\n')
}
