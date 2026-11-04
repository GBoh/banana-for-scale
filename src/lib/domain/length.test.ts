import { describe, expect, it } from 'vitest'
import { defaultSystem } from '../client/storage'
import { POOL } from './hilo'
import { formatLength, ft, m, parseLength, referenceText, systemOf, type System } from './length'
import { UNITS } from './units'

const ITEMS = [...POOL, ...Object.values(UNITS)]

describe('reference values (D48)', () => {
  it.each(ITEMS.map((t) => [t.ref, t]))('%s matches the stored length', (ref, t) => {
    // The written source value and the number the game measures against must agree.
    expect(Math.abs(parseLength(ref)! / t.inches - 1)).toBeLessThan(1e-4)
  })

  it.each<[System, RegExp]>([
    ['imperial', /\d\s*(cm|m|km)\b/],
    ['metric', /\d\s*(ft|in|yd|mi)\b/],
  ])('in %s, never shows the other system', (system, other) => {
    for (const t of ITEMS) expect(referenceText(t, system)).not.toMatch(other)
  })

  it('shows the source value as written in its own system', () => {
    const sue = POOL.find((t) => t.name.startsWith('Sue'))!
    expect(referenceText(sue, 'metric')).toBe('12.55 m, the average of 12.3 m and 12.8 m')
    expect(referenceText(sue, 'imperial')).toBe('41 ft 2 in, the average of 40 ft 4 in and 42 ft')
    expect(referenceText(UNITS.banana, 'imperial')).toBe('7.00 in, tip to tip, straight line')
    expect(referenceText(UNITS.banana, 'metric')).toBe('17.8 cm, tip to tip, straight line')
  })
})

describe('formatting', () => {
  it.each<[number, System, string]>([
    [m(110.6), 'imperial', '363 ft'],
    [m(5), 'imperial', '16 ft 5 in'],
    [ft(11, 11.8), 'imperial', '12 ft'],
    [6, 'imperial', '6 in'],
    [ft(316), 'metric', '96.3 m'],
    [ft(8, 11.1), 'metric', '2.72 m'],
    [ft(45), 'metric', '13.7 m'],
    [ft(4200), 'metric', '1,280 m'],
  ])('%f in → %s: %s', (inches, system, shown) => {
    expect(formatLength(inches, system)).toBe(shown)
  })

  it('reads mixed and fractional source values', () => {
    expect(parseLength('555 ft 5⅛ in')).toBeCloseTo(ft(555, 5.125))
    expect(parseLength('8,848.86 m')).toBeCloseTo(m(8848.86))
    expect(systemOf('8,848.86 m')).toBe('metric')
    expect(systemOf('7.00 in')).toBe('imperial')
  })
})

describe('the default system follows the browser region', () => {
  it.each<[string[], System]>([
    [['en-US'], 'imperial'],
    [['en'], 'imperial'], // English with no region maximizes to the US
    [['en-GB'], 'metric'],
    [['fr-CA', 'en-US'], 'metric'],
    [['de'], 'metric'],
    [[], 'imperial'],
  ])('%j → %s', (langs, system) => {
    expect(defaultSystem(langs)).toBe(system)
  })
})
