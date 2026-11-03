import { describe, expect, it } from 'vitest'
import { DAYS } from './days'
import { ft, m } from './length'
import { answerOf, describeMiss, formatFinding, parseGuess } from './measure'
import { bandOf, scoreOf } from './scoring'
import { shareText } from './share'
import { UNITS } from './units'
import { questionOf } from './voice'

describe('golden values (BFS Measurement Math)', () => {
  it.each([
    ['football field in bananas', ft(300), 'banana', '514.29'],
    ['giraffe in bananas', m(5), 'banana', '28.12'],
    ['Statue of Liberty in bananas', ft(305, 1), 'banana', '523.00'],
  ] as const)('%s', (_, inches, unit, shown) => {
    expect(formatFinding(inches / UNITS[unit].inches)).toBe(shown)
  })
})

describe('scoring check values (BFS Scoring and Rating)', () => {
  it.each([
    [1.02, 100],
    [1.021, 99],
    [1.1, 96],
    [1.5, 82],
    [2, 70],
    [3, 52],
    [5, 30],
    [10, 0],
    [40, 0],
  ])('off by %f scores %i, high or low', (f, score) => {
    expect(scoreOf(100 * f, 100)).toBe(score)
    expect(scoreOf(100 / f, 100)).toBe(score)
  })

  it('bands follow the rounded score', () => {
    expect(bandOf(102, 100)).toBe(5)
    expect(bandOf(500, 3600 / 7)).toBe(4) // 99
    expect(bandOf(120, 156)).toBe(3) // 89: the tennis court
    expect(bandOf(200, 100)).toBe(2) // 70
    expect(bandOf(500, 100)).toBe(1) // 30
    expect(bandOf(1000, 100)).toBe(0) // 0
  })

  it.each([
    [4, 90],
    [3, 75],
    [2, 55],
    [1, 30],
  ] as const)('band %i starts at score %i, high or low', (band, min) => {
    // Largest f that still rounds to `min`, and a hair past it.
    const edge = 10 ** ((100 - min + 0.5) / 100) / 1.000001
    const past = 10 ** ((100 - min + 0.5) / 100) * 1.000001
    for (const g of [100 * edge, 100 / edge]) {
      expect(scoreOf(g, 100)).toBe(min)
      expect(bandOf(g, 100)).toBe(band)
    }
    for (const g of [100 * past, 100 / past]) {
      expect(scoreOf(g, 100)).toBe(min - 1)
      expect(bandOf(g, 100)).toBe(band - 1)
    }
  })

  it('the GDD example: 500 on the football field', () => {
    const a = 3600 / 7
    expect(scoreOf(500, a)).toBe(99)
    expect(describeMiss(500, a)).toBe('2.8% under')
  })
})

describe('describeMiss', () => {
  it.each([
    [100, 100, 'exact'],
    [137, 100, '37% over'],
    [32, 100, '3.1× under'],
  ])('%f vs %f', (g, a, text) => expect(describeMiss(g, a)).toBe(text))
})

describe('parseGuess', () => {
  it.each([
    ['500', 500],
    ['1,234.5', 1234.5],
    [' 7 ', 7],
    ['.5', 0.5],
    ['', null],
    ['0', null],
    ['-3', null],
    ['abc', null],
    ['1.2.3', null],
  ])('%j', (text, value) => expect(parseGuess(text)).toBe(value))
})

describe('hand-coded days', () => {
  it('there are 14 days (two sets of 7) of 5 rounds', () => {
    expect(DAYS).toHaveLength(14)
    for (const day of DAYS) expect(day).toHaveLength(5)
  })

  DAYS.forEach((day, d) => {
    describe(`day ${d + 1}`, () => {
      it('round 1 is the banana and rounds 2–5 use four other units', () => {
        expect(day[0].unit).toBe('banana')
        const rest = day.slice(1).map((r) => r.unit)
        expect(rest).not.toContain('banana')
        expect(new Set(rest).size).toBe(4)
      })

      it('every answer is between 2 and 5,000', () => {
        for (const round of day) {
          const a = answerOf(round)
          expect(a, round.target.name).toBeGreaterThanOrEqual(2)
          expect(a, round.target.name).toBeLessThanOrEqual(5000)
        }
      })

      it('round 5 has the largest target', () => {
        const sizes = day.map((r) => r.target.inches)
        expect(Math.max(...sizes)).toBe(sizes[4])
      })
    })
  })

  it('every target has a descriptor (D27)', () => {
    for (const round of DAYS.flat()) expect(round.target.descriptor.trim(), round.target.name).not.toBe('')
  })

  it('no target appears twice', () => {
    const names = DAYS.flat().map((r) => r.target.name)
    expect(new Set(names).size).toBe(names.length)
  })
})

it('share text is spoiler-free', () => {
  const text = shareText(0, DAYS[0], [500, 20, 8, 4, 170], 'https://example.test')
  expect(text).toContain('Measurement #001')
  expect(text).not.toMatch(/514/)
  expect(text.split('\n')[1]).toBe('🍌🍌🍌🍌⬜ ⬇️')
})

it('the request asks a plain question (D26)', () => {
  expect(questionOf(DAYS[0][2])).toBe('How many school buses, end to end, make the height of Big Ben?')
})
