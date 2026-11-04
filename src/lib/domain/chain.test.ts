import { describe, expect, it } from 'vitest'
import { CHAIN_DAYS, CHAIN_MAX, CHAIN_MIN, CHAINS, chainInBananas, chainPath } from './chain'
import { answerOf } from './measure'
import { shareText } from './share'
import { unitOf } from './units'
import { questionOf } from './voice'

describe('chain days', () => {
  it('there are 7 chains of 5 links', () => {
    expect(CHAIN_DAYS).toHaveLength(7)
    for (const day of CHAIN_DAYS) expect(day).toHaveLength(5)
  })

  CHAIN_DAYS.forEach((day, d) => {
    describe(`chain ${d + 1}`, () => {
      it('starts in bananas, then each unit is the previous target', () => {
        expect(day[0].unit).toBe('banana')
        for (let i = 1; i < day.length; i++) {
          expect(unitOf(day[i]).inches).toBe(day[i - 1].target.inches)
          expect(unitOf(day[i]).id).toBe(`chain:${day[i - 1].target.name}`)
        }
      })

      it(`every answer is between ${CHAIN_MIN} and ${CHAIN_MAX}`, () => {
        for (const round of day) {
          const a = answerOf(round)
          expect(a, round.target.name).toBeGreaterThanOrEqual(CHAIN_MIN)
          expect(a, round.target.name).toBeLessThanOrEqual(CHAIN_MAX)
        }
      })

      it('no target appears twice', () => {
        const names = day.map((r) => r.target.name)
        expect(new Set(names).size).toBe(names.length)
      })

      it('the answers multiply out to the last target in bananas', () => {
        const product = day.reduce((p, r) => p * answerOf(r), 1)
        expect(product).toBeCloseTo(chainInBananas(day), 6)
      })
    })
  })

  it('every target is verified', () => {
    for (const round of CHAIN_DAYS.flat()) expect(round.target.verified, round.target.name).toBe(true)
  })

  it('asks in the previous target', () => {
    expect(questionOf(CHAIN_DAYS[0][1])).toBe(
      'How many Robert Wadlows, end to end, make the length of Sue the Tyrannosaurus rex?',
    )
  })

  it('the path reads banana to the last link', () => {
    expect(chainPath(0)).toBe('🍌 → Robert Wadlow → Sue the T. rex → Saturn V rocket → Burj Khalifa → Mount Everest')
    expect(CHAINS[0][0].target).toBe('Robert Wadlow')
  })

  it('share text names the mode and is spoiler-free', () => {
    const text = shareText(0, CHAIN_DAYS[0], [15, 4.5, 9, 7.5, 11], 'https://example.test', 'The Chain')
    expect(text.split('\n')[0]).toBe('Banana for Scale: The Chain #001')
    expect(text).not.toMatch(/Wadlow|Everest/)
  })
})
