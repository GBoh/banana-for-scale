import { ft, inches, m } from './length'

export type UnitId =
  | 'banana'
  | 'hot-dog'
  | 'washing-machine'
  | 'giraffe'
  | 'school-bus'
  | 'blue-whale'
  | 'football-field'
  | 'statue-of-liberty'

export interface Unit {
  /** A UnitId for the Official Units; a chain link's id for a target used as a unit (chain mode) */
  id: string
  /** "Certified Reference Banana" */
  name: string
  /** "Certified Reference Bananas" */
  namePlural: string
  /** Input label, question and grid wording: "bananas" */
  short: string
  /** Picture caption in the request: "banana" */
  shortSingular: string
  inches: number
  /** The source value, in the system it was published in; converted for players using the other (D48) */
  ref: string
  /** What the value covers, shown after it: "tip to tip, straight line" */
  note: string
  /** Placeholder art: depth of the unit's box as a fraction of its length */
  thickness: number
  /** Placeholder art: short label drawn inside the box */
  tag: string
}

// Values from BFS Unit Sources (sourced 2026-10-30).
export const UNITS: Record<UnitId, Unit> = {
  banana: {
    id: 'banana',
    name: 'Certified Reference Banana',
    namePlural: 'Certified Reference Bananas',
    short: 'bananas',
    shortSingular: 'banana',
    inches: inches(7),
    ref: '7.00 in',
    note: 'tip to tip, straight line',
    thickness: 0.9,
    tag: '🍌',
  },
  'hot-dog': {
    id: 'hot-dog',
    name: 'Certified Reference Hot Dog',
    namePlural: 'Certified Reference Hot Dogs',
    short: 'hot dogs',
    shortSingular: 'hot dog',
    inches: inches(6),
    ref: '6.00 in',
    note: 'frankfurter, unbunned',
    thickness: 0.17,
    tag: 'HOT DOG',
  },
  'washing-machine': {
    id: 'washing-machine',
    name: 'Certified Reference Washing Machine',
    namePlural: 'Certified Reference Washing Machines',
    short: 'washing machines',
    shortSingular: 'washing machine',
    inches: inches(39),
    ref: '39 in',
    note: 'full-size front-loader, floor to top, no pedestal',
    thickness: 0.69,
    tag: 'WASHER',
  },
  giraffe: {
    id: 'giraffe',
    name: 'Certified Reference Giraffe',
    namePlural: 'Certified Reference Giraffes',
    short: 'giraffes',
    shortSingular: 'giraffe',
    inches: m(5),
    ref: '5.0 m',
    note: 'adult, ground to ossicone tips',
    thickness: 0.8,
    tag: 'GIRAFFE',
  },
  'school-bus': {
    id: 'school-bus',
    name: 'Certified Reference School Bus',
    namePlural: 'Certified Reference School Buses',
    short: 'school buses',
    shortSingular: 'school bus',
    inches: ft(40),
    ref: '40 ft',
    note: 'full-size Type C, bumper to bumper',
    thickness: 0.26,
    tag: 'SCHOOL BUS',
  },
  'blue-whale': {
    id: 'blue-whale',
    name: 'Certified Reference Blue Whale',
    namePlural: 'Certified Reference Blue Whales',
    short: 'blue whales',
    shortSingular: 'blue whale',
    inches: m(23.8),
    ref: '23.8 m',
    note: 'adult',
    thickness: 0.15,
    tag: 'BLUE WHALE',
  },
  'football-field': {
    id: 'football-field',
    name: 'Certified Reference Football Field',
    namePlural: 'Certified Reference Football Fields',
    short: 'football fields',
    shortSingular: 'football field',
    inches: ft(300),
    ref: '300 ft',
    note: 'goal line to goal line, end zones not included',
    thickness: 0.05,
    tag: 'FOOTBALL FIELD',
  },
  'statue-of-liberty': {
    id: 'statue-of-liberty',
    name: 'Certified Reference Statue of Liberty',
    namePlural: 'Certified Reference Statues of Liberty',
    short: 'Statues of Liberty',
    shortSingular: 'Statue of Liberty',
    inches: ft(305, 1),
    ref: '305 ft 1 in',
    note: 'ground to torch, including pedestal',
    thickness: 0.3,
    tag: 'LIBERTY',
  },
}

/** A round's unit: one of the Official Units, or (chain mode) the previous round's target. */
export const unitOf = (round: { unit: UnitId | Unit }): Unit =>
  typeof round.unit === 'string' ? UNITS[round.unit] : round.unit
