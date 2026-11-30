// Sort It: six cards to put in size order, smallest to biggest. Swap any two, then check the order:
// the Bureau says only how many are in the right place, never which. Six tries. Knowledge sets up
// the first arrangement; the counts turn the rest into a deduction puzzle (the bottle-matching game,
// where the hidden order is real sizes instead of an arbitrary one).

import type { Target } from './days'
import { VERIFIED, bananasOf, ratio } from './compare'
import { measurementNo } from './voice'
import { mulberry32, shuffle } from './random'

export const SORT_DAY_COUNT = 7
export const SORT_CARDS = 6
export const SORT_TRIES = 6
/** Neighbours in the true order are this far apart: close enough that knowledge alone rarely sorts
 *  all six, far enough that the order is never a technicality. */
export const SORT_STEP_MIN = 1.3
export const SORT_STEP_MAX = 2.0

export interface SortDay {
  /** The true order, smallest first */
  cards: Target[]
  /** The arrangement the day starts in (indices into `cards`, smallest slot first); none in place */
  start: number[]
}

/** A walk up the size range where every step is 1.3–2×; random starts until one is long enough. */
function pickCards(rand: () => number): Target[] {
  for (;;) {
    const first = VERIFIED[Math.floor(rand() * VERIFIED.length)]
    const cards = [first]
    while (cards.length < SORT_CARDS) {
      const last = cards[cards.length - 1]
      const next = VERIFIED.filter((t) => {
        const r = bananasOf(t) / bananasOf(last)
        return r >= SORT_STEP_MIN && r <= SORT_STEP_MAX
      })
      if (next.length === 0) break
      cards.push(next[Math.floor(rand() * next.length)])
    }
    if (cards.length === SORT_CARDS) return cards
  }
}

function makeDay(seed: number): SortDay {
  const rand = mulberry32(seed)
  const cards = pickCards(rand)
  const ids = cards.map((_, i) => i)
  let start = shuffle(ids, rand)
  while (start.some((c, slot) => c === slot)) start = shuffle(ids, rand)
  return { cards, start }
}

export const SORT_DAYS: SortDay[] = Array.from({ length: SORT_DAY_COUNT }, (_, i) => makeDay(20261205 + i * 49157))

/** How many cards sit in their right slot */
export const rightCount = (arrangement: number[]) => arrangement.filter((c, slot) => c === slot).length

/** Tries are saved flat, six numbers each; this splits them back up. */
export function triesOf(flat: number[]): number[][] {
  const tries: number[][] = []
  for (let i = 0; i + SORT_CARDS <= flat.length; i += SORT_CARDS) tries.push(flat.slice(i, i + SORT_CARDS))
  return tries
}

export function swap(arrangement: number[], a: number, b: number): number[] {
  const next = [...arrangement]
  ;[next[a], next[b]] = [next[b], next[a]]
  return next
}

export interface SortState {
  tries: number[][]
  counts: number[]
  solved: boolean
  over: boolean
}

export function playSort(tries: number[][]): SortState {
  const played = tries.slice(0, SORT_TRIES)
  const counts = played.map(rightCount)
  const solved = counts.includes(SORT_CARDS)
  const kept = solved ? played.slice(0, counts.indexOf(SORT_CARDS) + 1) : played
  return {
    tries: kept,
    counts: counts.slice(0, kept.length),
    solved,
    over: solved || kept.length >= SORT_TRIES,
  }
}

/** Refuses an arrangement the player has already checked, so no try is wasted on a repeat. */
export const isRepeat = (tries: number[][], arrangement: number[]) =>
  tries.some((t) => t.every((c, i) => c === arrangement[i]))

export const sortScoreText = (s: SortState) => `${s.solved ? s.tries.length : 'X'}/${SORT_TRIES}`

export function sortLine(s: SortState): string {
  if (!s.solved) return 'The Bureau has sorted it for you. It took the Bureau one try.'
  if (s.tries.length === 1) return 'Sorted at the first attempt. The Bureau is suspicious.'
  if (s.tries.length <= 3) return 'Sorted with time to spare. The Bureau is impressed.'
  if (s.tries.length <= 5) return 'Sorted. The Bureau has filed it in the correct order.'
  return 'Sorted on the final try. The Bureau exhales.'
}

export function sortShareText(dayIndex: number, s: SortState, link: string) {
  return [
    `Banana for Scale: Sort It #${measurementNo(dayIndex)}`,
    `${s.counts.join(' → ')} ${s.solved ? '✅' : '❌'} (${sortScoreText(s)})`,
    link,
  ].join('\n')
}

export function sortRawResults(dayIndex: number, day: SortDay, s: SortState) {
  const short = (i: number) => day.cards[i].name
  return [
    `BFS POC raw results: sort-it, day ${dayIndex + 1}`,
    `order | ${day.cards.map((t) => `${t.name} (${bananasOf(t).toFixed(1)})`).join(' < ')}`,
    ...s.tries.map((t, i) => `T${i + 1} | ${t.map(short).join(' < ')} | ${s.counts[i]} right`),
    `${s.solved ? 'solved' : 'not solved'} | ${sortScoreText(s)}`,
  ].join('\n')
}

/** For tests: the ratio between neighbours in a day's true order */
export const steps = (day: SortDay) => day.cards.slice(1).map((t, i) => ratio(bananasOf(t), bananasOf(day.cards[i])))
