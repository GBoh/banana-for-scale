import { describe, expect, it } from 'vitest'
import { bananasOf, clueFor, library, scaleCard } from './clues'
import type { System } from './length'
import {
  HILO_DAYS,
  HILO_DAY_COUNT,
  MAX_GUESSES,
  POOL,
  bandOf,
  cellsOf,
  checkGuess,
  closestOf,
  findingText,
  hiloAnswer,
  hiloShareText,
  isPeel,
  isSolved,
  play,
  ripenessOf,
  scoreText,
} from './hilo'

describe('tiers (D37)', () => {
  // Judged on the ratio: 1000/953 = 1.0493 is in, 1000/952 = 1.0504 is out.
  it.each([
    [1050, true],
    [1051, false],
    [953, true],
    [952, false],
  ])('solved: %i against 1000 → %s', (g, solved) => {
    expect(isSolved(g, 1000)).toBe(solved)
  })

  it('the Golden Peel is ±0.5% at large sizes', () => {
    expect(isPeel(1005, 1000)).toBe(true)
    expect(isPeel(996, 1000)).toBe(true)
    expect(isPeel(1006, 1000)).toBe(false)
    expect(isPeel(995, 1000)).toBe(false)
  })

  it('the nearest whole banana always earns the Golden Peel', () => {
    expect(isPeel(28, 28.12)).toBe(true)
    expect(isPeel(29, 28.12)).toBe(false)
    expect(isPeel(13, 12.5)).toBe(true) // Math.round(12.5) = 13
  })
})

describe('distance bands (D39)', () => {
  it.each([
    [301, 3],
    [300, 2],
    [151, 2],
    [150, 1],
    [106, 1],
    [33, 3],
    [34, 2],
    [67, 1],
  ])('guess %i against 100 → band %i', (g, band) => {
    expect(bandOf(g, 100)).toBe(band)
  })
})

describe('a round (D37, D38, D40, D45, D47)', () => {
  const answer = 952.21 // the Washington Monument

  it('gives ripeness before solving, then no direction', () => {
    const s = play([100, 400, 800, 930, 960], answer)
    expect(s.feedback).toEqual([
      { kind: 'miss', dir: 'higher', band: 3 },
      { kind: 'miss', dir: 'higher', band: 2 },
      { kind: 'miss', dir: 'higher', band: 1 },
      { kind: 'solved' },
      { kind: 'not-quite' },
    ])
    expect(s.solvedAt).toBe(4)
    expect(s.over).toBe(false)
    expect(scoreText(s)).toBe('Solved 4/6')
    expect(cellsOf(s)).toBe('🟩🟩🟩🟨⬜')
    expect(s.feedback.map(ripenessOf)).toEqual(['green', 'greenish', 'tipped', 'ripe', 'unknown'])
  })

  it('ends on the Golden Peel, keeping the solving guess as the score', () => {
    const s = play([400, 930, 952], answer)
    expect(s.feedback.map((f) => f.kind)).toEqual(['miss', 'solved', 'peel'])
    expect(s).toMatchObject({ solvedAt: 2, peeled: true, over: true })
  })

  it('a Golden Peel on the solving guess counts as both', () => {
    const s = play([700, 950], answer)
    expect(s).toMatchObject({ solvedAt: 2, peeled: true, over: true })
    expect(cellsOf(s)).toBe('🟩🍌')
  })

  it('ends after 6 guesses, unsolved', () => {
    const s = play([10, 20, 40, 80, 160, 320], answer)
    expect(s).toMatchObject({ solvedAt: null, over: true })
    expect(scoreText(s)).toBe(`Unsolved X/${MAX_GUESSES}`)
  })

  it('locks the range by direction only, not by the bands (D45)', () => {
    expect(play([100], answer).range).toEqual({ min: 101, max: null })
    expect(play([100, 2000], answer).range).toEqual({ min: 101, max: 1999 })
  })

  it('after solving, locks to about ±5% of the solving guess, not of the answer (D47)', () => {
    const { range } = play([930], answer)
    expect(range.min).toBeLessThanOrEqual(Math.ceil(930 / 1.05))
    expect(range.max).toBeGreaterThanOrEqual(Math.floor(930 * 1.05))
    expect(range.max! - range.min).toBeLessThan(110)
  })

  it('the Golden Peel is always reachable inside the range', () => {
    // Every answer in the pool, every whole guess that solves it.
    for (const t of POOL) {
      const a = t.inches / 7
      for (let g = Math.floor(a / 1.06); g <= Math.ceil(a * 1.06); g++) {
        if (!isSolved(g, a) || isPeel(g, a)) continue
        const { range } = play([g], a)
        expect(Math.round(a)).toBeGreaterThanOrEqual(range.min)
        expect(Math.round(a)).toBeLessThanOrEqual(range.max!)
      }
    }
  })
})

describe('ripeness (D49)', () => {
  it('green is too low, spotted and brown too high, further from yellow the further off', () => {
    const stage = (g: number) => ripenessOf(play([g], 1000).feedback[0])
    expect([100, 500, 800, 1000, 1030, 1200, 2000, 5000].map(stage)).toEqual([
      'green', 'greenish', 'tipped', 'perfect', 'ripe', 'speckled', 'spotted', 'brown',
    ])
  })

  it('over-ripe guesses share as brown cells', () => {
    expect(cellsOf(play([5000, 1200, 1030], 1000))).toBe('🟫🟫🟨')
  })
})

describe('checking input (D36, D40)', () => {
  const answer = 952.21

  it('accepts whole bananas, with commas', () => {
    expect(checkGuess('1,000', [], answer)).toEqual({ ok: true, guess: 1000 })
  })

  it('refuses decimals, nonsense and zero', () => {
    expect(checkGuess('12.5', [], answer)).toMatchObject({ ok: false, reason: expect.stringContaining('whole') })
    expect(checkGuess('abc', [], answer).ok).toBe(false)
    expect(checkGuess('0', [], answer).ok).toBe(false)
  })

  it('refuses guesses outside the known range, saying what it is', () => {
    const r = checkGuess('90', [100, 2000], answer)
    expect(r).toMatchObject({ ok: false, reason: expect.stringContaining('101 to 1,999') })
    expect(checkGuess('2000', [100, 2000], answer).ok).toBe(false)
    expect(checkGuess('1500', [100, 2000], answer).ok).toBe(true)
  })

  it('refuses a repeat after solving', () => {
    expect(checkGuess('930', [930], answer)).toMatchObject({ ok: false, reason: expect.stringContaining('on file') })
  })
})

describe('days (D43: random from the whole pool)', () => {
  it('has distinct targets, the same for everyone', () => {
    expect(HILO_DAYS).toHaveLength(HILO_DAY_COUNT)
    expect(new Set(HILO_DAYS.map((r) => r.target.name)).size).toBe(HILO_DAY_COUNT)
    HILO_DAYS.forEach((r) => expect(r.unit).toBe('banana'))
  })

  it('rounds the finding to a whole banana (D36)', () => {
    expect(findingText(49769.43)).toBe('49,769')
  })

  it('picks the closest guess by ratio', () => {
    expect(closestOf([50, 190, 110], 100)).toBe(110)
  })
})

describe('clues (D41, D46)', () => {
  it('cites a landmark near the guess', () => {
    const c = clueFor(523, 2000, 'x', 0, 'imperial')
    expect(c.kind).toBe('landmark')
    expect(c.text).toMatch(/^523 bananas is about the height of /)
  })

  it('falls back to a multiple, then an anchor', () => {
    // Over 4 million bananas: no landmark and no multiple is that big.
    expect(clueFor(5_000_000, 10, 'x', 0, 'metric').kind).toBe('anchor')
  })

  it.each<System>(['imperial', 'metric'])('never cites the target or anything within ±10%% of the answer (%s)', (system) => {
    HILO_DAYS.forEach((r, day) => {
      const a = hiloAnswer(day)
      for (let g = 2; g < 100_000; g = Math.ceil(g * 1.07)) {
        const c = clueFor(g, a, r.target.name, g, system)
        expect(c.text).not.toContain(r.target.name)
        for (const o of library(system)) {
          const b = bananasOf(o)
          if (b <= 1.1 * a && 1.1 * b >= a) expect(c.text).not.toContain(o.name)
        }
      }
      for (const line of scaleCard(a, r.target.name, system)) {
        const cited = Number(line.match(/about ([\d,]+) bananas/)![1].replace(/,/g, ''))
        expect(Math.max(cited / a, a / cited)).toBeGreaterThan(1.09)
      }
    })
  })

  it('the scale card shows three anchors', () => {
    expect(scaleCard(952, 'the Washington Monument', 'imperial')).toEqual([
      'A 6-foot person is about 10 bananas tall.',
      'A school bus is about 69 bananas long.',
      'A football field is about 514 bananas long.',
    ])
    expect(scaleCard(952, 'the Washington Monument', 'metric')[0]).toBe('A 1.8-meter person is about 10 bananas tall.')
  })

  it('names that state a length follow the unit system (D48)', () => {
    const names = (system: System) => library(system).map((o) => o.name).join(' | ')
    expect(names('imperial')).toMatch(/6-foot/)
    expect(names('imperial')).not.toMatch(/meter|kilomet/)
    expect(names('metric')).toMatch(/1\.8-meter/)
    expect(names('metric')).not.toMatch(/\b(foot|feet|miles?)\b/)
    for (let g = 2; g < 100_000; g = Math.ceil(g * 1.07)) {
      expect(clueFor(g, 3, 'x', g, 'metric').text).not.toMatch(/\b(foot|feet|miles?)\b/)
      expect(clueFor(g, 3, 'x', g, 'imperial').text).not.toMatch(/meter|kilomet/)
    }
  })

  it('a football-field day swaps out the football field and the Statue of Liberty', () => {
    const card = scaleCard(514.29, 'an American football field', 'imperial')
    expect(card.join(' ')).not.toMatch(/football|Liberty/)
    expect(card).toHaveLength(3)
  })
})

describe('share (D44, D49)', () => {
  it('is one row of cells, the score and the Golden Peel', () => {
    const a = hiloAnswer(0)
    const guesses = [Math.round(a / 4), Math.round(a / 2), Math.round(a * 0.97), Math.round(a)]
    const text = hiloShareText(0, guesses, 'https://x').split('\n')
    expect(text[0]).toBe('Banana for Scale: Measurement #001')
    expect(text[1]).toMatch(/^🟩🟩🟨🍌 Solved 3\/6 · Golden Peel$/)
    expect(text[2]).toBe('https://x')
  })
})
