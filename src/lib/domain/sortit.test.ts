import { describe, expect, test } from 'vitest'
import {
  SORT_CARDS,
  SORT_DAYS,
  SORT_STEP_MAX,
  SORT_STEP_MIN,
  SORT_TRIES,
  isRepeat,
  playSort,
  rightCount,
  sortShareText,
  steps,
  swap,
  triesOf,
} from './sortit'

describe('Sort It', () => {
  test('every day: six cards, smallest first, each 1.3–2× the one before', () => {
    for (const day of SORT_DAYS) {
      expect(day.cards).toHaveLength(SORT_CARDS)
      for (const r of steps(day)) {
        expect(r).toBeGreaterThanOrEqual(SORT_STEP_MIN)
        expect(r).toBeLessThanOrEqual(SORT_STEP_MAX)
      }
      for (let i = 1; i < SORT_CARDS; i++) expect(day.cards[i].inches).toBeGreaterThan(day.cards[i - 1].inches)
    }
  })

  test('every day starts with no card in its right place', () => {
    for (const day of SORT_DAYS) {
      expect([...day.start].sort()).toEqual([0, 1, 2, 3, 4, 5])
      expect(rightCount(day.start)).toBe(0)
    }
  })

  test('the days are not all the same size range', () => {
    expect(new Set(SORT_DAYS.map((d) => d.cards[0].name)).size).toBeGreaterThan(4)
  })

  test('swap trades two slots', () => {
    expect(swap([2, 0, 1], 0, 2)).toEqual([1, 0, 2])
  })

  test('only the count is reported; six right solves it and ends the day', () => {
    const tries = [
      [1, 0, 2, 3, 5, 4],
      [0, 1, 2, 3, 4, 5],
      [5, 4, 3, 2, 1, 0],
    ]
    const s = playSort(tries)
    expect(s.counts).toEqual([2, 6])
    expect(s.solved).toBe(true)
    expect(s.over).toBe(true)
    expect(s.tries).toHaveLength(2)
    expect(sortShareText(0, s, 'x')).toBe('Banana for Scale: Sort It #001\n2 → 6 ✅ (2/6)\nx')
  })

  test('six tries without sorting ends the day unsolved', () => {
    const wrong = [1, 0, 2, 3, 4, 5]
    const s = playSort(Array.from({ length: SORT_TRIES + 2 }, () => wrong))
    expect(s.tries).toHaveLength(SORT_TRIES)
    expect(s.solved).toBe(false)
    expect(s.over).toBe(true)
    expect(sortShareText(0, s, 'x').split('\n')[1]).toBe('4 → 4 → 4 → 4 → 4 → 4 ❌ (X/6)')
  })

  test('tries are saved flat and read back in sixes; repeats are spotted', () => {
    const tries = triesOf([1, 0, 2, 3, 5, 4, 0, 1, 2, 3, 4, 5])
    expect(tries).toEqual([
      [1, 0, 2, 3, 5, 4],
      [0, 1, 2, 3, 4, 5],
    ])
    expect(isRepeat(tries, [0, 1, 2, 3, 4, 5])).toBe(true)
    expect(isRepeat(tries, [0, 1, 2, 3, 5, 4])).toBe(false)
  })
})
