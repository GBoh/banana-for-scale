import { describe, expect, test } from 'vitest'
import { VERIFIED, bananasOf, niceRound, ratio } from './compare'
import { LINEUP_CARDS, LINEUP_DAYS, LINEUP_MIN_RATIO, correctGapOf, lineupShareText, playLineup } from './lineup'
import {
  OU_LINE_MAX,
  OU_LINE_MIN,
  OU_DAYS,
  OU_MAX_BET,
  OU_ROUNDS,
  OU_START,
  callOf,
  ouShareText,
  playOU,
} from './overunder'
import { WO_DAYS, WO_DECOY_WINDOWS, WO_OPTIONS, WO_ROUNDS, playWO, woShareText } from './whichone'

describe('shared', () => {
  test('only verified targets, smallest first', () => {
    expect(VERIFIED.length).toBeGreaterThan(60)
    expect(VERIFIED.every((t) => t.verified)).toBe(true)
    for (let i = 1; i < VERIFIED.length; i++) expect(VERIFIED[i].inches).toBeGreaterThanOrEqual(VERIFIED[i - 1].inches)
  })

  test('two significant figures', () => {
    expect(niceRound(1516)).toBe(1500)
    expect(niceRound(72.3)).toBe(72)
    expect(niceRound(8.44)).toBe(8.4)
    expect(niceRound(49768)).toBe(50000)
  })
})

describe('the Lineup', () => {
  test('every day: an anchor and 8 distinct cards, no two too close in size', () => {
    for (const day of LINEUP_DAYS) {
      const all = [day.anchor, ...day.cards]
      expect(day.cards).toHaveLength(LINEUP_CARDS)
      expect(new Set(all.map((t) => t.name)).size).toBe(all.length)
      for (const a of all)
        for (const b of all) if (a !== b) expect(ratio(bananasOf(a), bananasOf(b))).toBeGreaterThanOrEqual(LINEUP_MIN_RATIO)
    }
  })

  test('the anchor is the middle card, so the first deal can go either way', () => {
    for (const day of LINEUP_DAYS) {
      const smaller = day.cards.filter((c) => c.inches < day.anchor.inches).length
      expect(smaller).toBe(LINEUP_CARDS / 2)
    }
  })

  test('playing perfectly scores 8, and the line ends sorted', () => {
    const day = LINEUP_DAYS[0]
    const gaps: number[] = []
    let s = playLineup(day, gaps)
    while (!s.over) {
      gaps.push(correctGapOf(s.line, s.next!))
      s = playLineup(day, gaps)
    }
    expect(s.score).toBe(LINEUP_CARDS)
    expect(s.line.map((t) => t.inches)).toEqual([...s.line.map((t) => t.inches)].sort((a, b) => a - b))
    expect(lineupShareText(0, s, 'x')).toBe('Banana for Scale: The Lineup #001\n🟩🟩🟩🟩🟩🟩🟩🟩 8/8\nx')
  })

  test('a wrong placement is marked red and the card still lands in its right place', () => {
    const day = LINEUP_DAYS[0]
    const first = day.cards[0]
    const right = first.inches > day.anchor.inches ? 1 : 0
    const s = playLineup(day, [1 - right])
    expect(s.placements[0].ok).toBe(false)
    expect(s.line.indexOf(first)).toBe(right)
    expect(s.score).toBe(0)
  })
})

describe('Over or Under', () => {
  test('every day: five distinct targets, smallest first, lines within the window and never exact', () => {
    for (const day of OU_DAYS) {
      expect(day).toHaveLength(OU_ROUNDS)
      expect(new Set(day.map((q) => q.target.name)).size).toBe(OU_ROUNDS)
      for (let i = 1; i < day.length; i++) expect(day[i].target.inches).toBeGreaterThan(day[i - 1].target.inches)
      for (const q of day) {
        const r = ratio(q.line, bananasOf(q.target))
        expect(r).toBeGreaterThanOrEqual(OU_LINE_MIN)
        expect(r).toBeLessThanOrEqual(OU_LINE_MAX)
      }
    }
  })

  test('lines fall on both sides of the answer across the days', () => {
    const overs = OU_DAYS.flat().filter((q) => bananasOf(q.target) > q.line).length
    expect(overs).toBeGreaterThan(5)
    expect(overs).toBeLessThan(OU_DAYS.flat().length - 5)
  })

  test('right calls win the bet, wrong calls lose it', () => {
    const day = OU_DAYS[0]
    const right = day.map((q) => callOf(bananasOf(q.target) > q.line ? 'over' : 'under', 3))
    expect(playOU(day, right).bunch).toBe(OU_START + 3 * OU_ROUNDS)
    const wrongFirst = [-right[0], ...right.slice(1)]
    expect(playOU(day, wrongFirst).bunch).toBe(OU_START - 3 + 3 * (OU_ROUNDS - 1))
  })

  test('bets are capped at 3 and at the bunch; an empty bunch ends the day', () => {
    const day = OU_DAYS[0]
    const wrong = day.map((q) => callOf(bananasOf(q.target) > q.line ? 'under' : 'over', 9))
    const s = playOU(day, wrong)
    expect(s.results[0].bet).toBe(OU_MAX_BET)
    // 10 → 7 → 4 → 1 → 0 (the fourth bet is capped at the 1 banana left)
    expect(s.results.map((r) => r.bunch)).toEqual([7, 4, 1, 0])
    expect(s.bust).toBe(true)
    expect(s.over).toBe(true)
  })

  test('share line', () => {
    const day = OU_DAYS[0]
    const right = day.map((q) => callOf(bananasOf(q.target) > q.line ? 'over' : 'under', 1))
    const text = ouShareText(0, playOU(day, right), 'x')
    expect(text.split('\n')[0]).toBe('Banana for Scale: Over or Under #001')
    expect(text.split('\n')[1]).toBe('🟩🟩🟩🟩🟩 🍌 15')
  })
})

describe('Which One?', () => {
  test('every day: five questions, four distinct options, climbing in size', () => {
    for (const day of WO_DAYS) {
      expect(day).toHaveLength(WO_ROUNDS)
      for (let i = 1; i < day.length; i++) expect(day[i].about).toBeGreaterThan(day[i - 1].about)
      for (const q of day) {
        expect(q.options).toHaveLength(WO_OPTIONS)
        expect(new Set(q.options.map((t) => t.name)).size).toBe(WO_OPTIONS)
      }
    }
  })

  test('the right option is within 5% of the "about" number; decoys sit in their window', () => {
    for (const day of WO_DAYS)
      day.forEach((q, k) => {
        const [lo, hi] = WO_DECOY_WINDOWS[k]
        q.options.forEach((t, i) => {
          const r = ratio(bananasOf(t), q.about)
          if (i === q.correct) expect(r).toBeLessThan(1.05)
          else {
            expect(r).toBeGreaterThanOrEqual(lo)
            expect(r).toBeLessThanOrEqual(hi)
          }
        })
      })
  })

  test('the right answer is not always in the same slot', () => {
    const slots = new Set(WO_DAYS.flat().map((q) => q.correct))
    expect(slots.size).toBe(WO_OPTIONS)
  })

  test('scoring and share', () => {
    const day = WO_DAYS[0]
    const picks = day.map((q, i) => (i === 2 ? (q.correct + 1) % WO_OPTIONS : q.correct))
    const s = playWO(day, picks)
    expect(s.score).toBe(4)
    expect(s.over).toBe(true)
    expect(woShareText(0, s, 'x')).toBe('Banana for Scale: Which One? #001\n🟩🟩🟥🟩🟩 4/5\nx')
  })
})
