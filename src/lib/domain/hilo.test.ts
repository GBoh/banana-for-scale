import { describe, expect, it } from 'vitest'
import {
  HILO_DAYS,
  areaScore,
  cellsOf,
  closestOf,
  directionOf,
  hiloAnswer,
  hiloShareText,
  isOver,
  tierOf,
} from './hilo'

describe('tiers (D31)', () => {
  it.each([
    [1, 3],
    [1.005, 3],
    [1 / 1.005, 3],
    [1.0051, 2],
    [1.02, 2],
    [1 / 1.02, 2],
    [1.0201, 1],
    [1.1, 1],
    [1 / 1.1, 1],
    [1.1001, 0],
    [0.5, 0],
  ])('guess %f × answer → tier %i', (ratio, tier) => {
    expect(tierOf(514.29 * ratio, 514.29)).toBe(tier)
  })

  it('works the same for small answers', () => {
    expect(tierOf(4.1, 4.11)).toBe(3)
    expect(tierOf(4, 4.11)).toBe(1)
  })
})

// Builds guesses that land in the given tiers, alternating sides, for an answer of 100.
const RATIO: Record<number, number> = { 0: 1.5, 1: 1.05, 2: 1.01, 3: 1.001 }
const play = (tiers: number[]) => tiers.map((t, i) => 100 * (i % 2 ? 1 / RATIO[t] : RATIO[t]))

describe('area score (D33), the six example players from BFS Playtest 2', () => {
  it.each([
    ['A, close early, stalls', [1, 2, 2, 2, 2], 9],
    ['B, late bloomer', [0, 0, 0, 1, 2], 3],
    ['C, gut sniper', [1, 3], 13],
    ['D, steady climb', [0, 1, 2, 3], 9],
    ['E, stuck at ±10%', [0, 1, 1, 1, 1], 4],
    ['F, never got close', [0, 0, 0, 0, 0], 0],
    ['first-guess top tier', [3], 15],
  ])('%s', (_, tiers, score) => {
    const guesses = play(tiers)
    expect(guesses.map((g) => tierOf(g, 100))).toEqual(tiers)
    expect(areaScore(guesses, 100)).toBe(score)
  })

  it('a worse later guess never lowers the score', () => {
    expect(areaScore(play([2, 0, 0, 0, 0]), 100)).toBe(10)
  })
})

describe('round rules (D30, D32)', () => {
  it('ends on the top tier or after 5 guesses', () => {
    expect(isOver(play([0, 1, 2]), 100)).toBe(false)
    expect(isOver(play([0, 3]), 100)).toBe(true)
    expect(isOver(play([0, 0, 0, 0, 0]), 100)).toBe(true)
  })

  it('says which way the answer lies', () => {
    expect(directionOf(50, 100)).toBe('higher')
    expect(directionOf(150, 100)).toBe('lower')
    expect(directionOf(100, 100)).toBe('exact')
  })

  it('picks the closest guess by ratio', () => {
    expect(closestOf([50, 190, 110], 100)).toBe(110)
    expect(closestOf([50, 190], 100)).toBe(190)
  })
})

describe('days (Q22: each day plays its Round 5 target in bananas)', () => {
  it('has 7 banana days with answers of 2 or more', () => {
    expect(HILO_DAYS).toHaveLength(7)
    HILO_DAYS.forEach((r, i) => {
      expect(r.unit).toBe('banana')
      expect(hiloAnswer(i)).toBeGreaterThanOrEqual(2)
    })
  })
})

describe('share (D34)', () => {
  it('is one row of cells plus the score', () => {
    const a = hiloAnswer(0)
    const guesses = [a * 1.5, a / 1.05, a * 1.01, a * 1.001]
    expect(cellsOf(guesses, a)).toBe('⬜🟨🟩🍌')
    expect(hiloShareText(0, guesses, 'https://x').split('\n')).toEqual([
      'Banana for Scale (higher/lower): Measurement #001',
      '⬜🟨🟩🍌 9/15',
      'https://x',
    ])
  })
})
