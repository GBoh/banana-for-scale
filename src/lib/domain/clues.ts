// Clues between guesses, always in bananas (D41, D42, D46). A clue describes the player's guess or
// gives a fixed anchor; it never describes the target. Anything within ±10% of the day's answer is
// left out, so a clue can't hand over the answer (a football-field day must not cite a football
// field, or the Statue of Liberty, 1.7% away).

import { ft, inches, m, type System } from './length'
import { UNITS } from './units'
import { POOL } from './hilo'

export interface ClueObject {
  /** As used in a sentence: "a fridge", "the Statue of Liberty" */
  name: string
  /** "height", "length", "wingspan", "depth", or "distance" for things like "a mile" */
  measure: string
  inches: number
}

// D48: a name that states a length comes in each system, and only one is ever shown.
const PERSON: Record<System, ClueObject> = {
  imperial: { name: 'a 6-foot person', measure: 'height', inches: ft(6) },
  metric: { name: 'a 1.8-meter person', measure: 'height', inches: m(1.8) },
}
const DISTANCE: Record<System, ClueObject> = {
  imperial: { name: 'a mile', measure: 'distance', inches: ft(5280) },
  metric: { name: 'a kilometer', measure: 'distance', inches: m(1000) },
}

// D42: everyday objects for scale, typical values. Checked 2026-11-03 (BFS Target Sources); the
// fridge, sofa, car, two-story house and semi truck rest on retail or industry figures only.
const SHARED: ClueObject[] = [
  { name: 'a fridge', measure: 'height', inches: inches(70) },
  { name: 'a front door', measure: 'height', inches: inches(80) },
  { name: 'a sofa', measure: 'length', inches: inches(84) },
  { name: 'a car', measure: 'length', inches: ft(15) },
  { name: 'a parking space', measure: 'length', inches: ft(18) },
  { name: 'a two-story house', measure: 'height', inches: ft(25) },
  { name: 'a telephone pole', measure: 'height', inches: ft(35) },
  { name: 'a subway car', measure: 'length', inches: ft(60) },
  { name: 'a semi truck', measure: 'length', inches: ft(72) },
  { name: 'a 10-story building', measure: 'height', inches: ft(100) },
  { name: 'a Manhattan city block', measure: 'length', inches: ft(260) },
  { name: 'the cruising altitude of a jetliner', measure: 'distance', inches: ft(35000) },
]

const CITY_BLOCK = SHARED.find((o) => o.name === 'a Manhattan city block')!

/** The everyday objects for one system: the person and the distance follow it, the rest are shared. */
export const everyday = (system: System): ClueObject[] => [PERSON[system], ...SHARED, DISTANCE[system]]

const UNIT_MEASURE: Record<string, string> = {
  'hot-dog': 'length',
  'washing-machine': 'height',
  giraffe: 'height',
  'school-bus': 'length',
  'blue-whale': 'length',
  'football-field': 'length',
  'statue-of-liberty': 'height',
}

const UNIT_OBJECTS: ClueObject[] = Object.entries(UNIT_MEASURE).map(([id, measure]) => {
  const u = UNITS[id as keyof typeof UNITS]
  const singular = u.shortSingular
  return { name: /^[A-Z]/.test(singular) ? `the ${singular}` : `a ${singular}`, measure, inches: u.inches }
})

/** Everything a landmark clue can cite: the targets, the Official Units, and everyday objects. */
export const library = (system: System): ClueObject[] => [
  ...POOL.map((t) => ({ name: t.name, measure: t.measure, inches: t.inches })),
  ...UNIT_OBJECTS,
  ...everyday(system),
]

const BANANA = UNITS.banana.inches
export const bananasOf = (o: { inches: number }) => o.inches / BANANA

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const n = (x: number) => whole.format(Math.round(x))
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)

const ADJECTIVE: Record<string, string> = { height: 'tall', length: 'long', wingspan: 'wide', depth: 'deep' }

/** "the height of the Statue of Liberty", or just "a mile" for distances */
const phrase = (o: ClueObject) => (o.measure === 'distance' ? o.name : `the ${o.measure} of ${o.name}`)

/** "A fridge is about 10 bananas tall." */
const anchorLine = (o: ClueObject) =>
  `${capital(o.name)} is about ${n(bananasOf(o))} bananas${ADJECTIVE[o.measure] ? ' ' + ADJECTIVE[o.measure] : ''}.`

/** True when citing this object would come within ±10% of the answer. */
const tooClose = (bananas: number, answer: number) => bananas <= 1.1 * answer && 1.1 * bananas >= answer

const logGap = (a: number, b: number) => Math.abs(Math.log(a / b))

// Well-known references for the multiples clue: "about 2 football fields, end to end".
interface Multiple {
  plural: string
  inches: number
  endToEnd: boolean
}
const multiples = (system: System): Multiple[] => [
  system === 'imperial'
    ? { plural: '6-foot people', inches: ft(6), endToEnd: true }
    : { plural: '1.8-meter people', inches: m(1.8), endToEnd: true },
  { plural: 'giraffes', inches: UNITS.giraffe.inches, endToEnd: true },
  { plural: 'school buses', inches: UNITS['school-bus'].inches, endToEnd: true },
  { plural: 'football fields', inches: UNITS['football-field'].inches, endToEnd: true },
  { plural: 'Statues of Liberty', inches: UNITS['statue-of-liberty'].inches, endToEnd: true },
  system === 'imperial'
    ? { plural: 'miles', inches: ft(5280), endToEnd: false }
    : { plural: 'kilometers', inches: m(1000), endToEnd: false },
]

/** Under 5, the nearest half ("2.5 football fields"); otherwise the nearest whole number. */
const niceMultiple = (x: number) => (x < 5 ? Math.round(x * 2) / 2 : Math.round(x))

export type Clue = { kind: 'landmark' | 'multiple' | 'anchor'; text: string }

/**
 * D46: a guess landmark if a library object is within ±15% of the guess; otherwise a guess
 * multiple; otherwise a rotating fixed anchor. `index` (the guess number) rotates the anchors.
 */
export function clueFor(guess: number, answer: number, targetName: string, index: number, system: System): Clue {
  const usable = (b: number, name?: string) => name !== targetName && !tooClose(b, answer)

  const landmark = library(system).filter((o) => usable(bananasOf(o), o.name))
    .map((o) => ({ o, gap: logGap(bananasOf(o), guess) }))
    .filter(({ gap }) => gap <= Math.log(1.15))
    .sort((a, b) => a.gap - b.gap)[0]
  if (landmark) {
    const b = bananasOf(landmark.o)
    return { kind: 'landmark', text: `${n(guess)} bananas is about ${phrase(landmark.o)} (${n(b)} bananas).` }
  }

  const multiple = multiples(system).filter((r) => usable(bananasOf(r)))
    .map((r) => {
      const x = guess / bananasOf(r)
      const nice = niceMultiple(x)
      return { r, x, nice, err: Math.abs(x - nice) / x }
    })
    .filter(({ x, nice, err }) => x >= 1.5 && x <= 50 && nice >= 1.5 && err <= 0.1)
    .sort((a, b) => a.err - b.err)[0]
  if (multiple) {
    const { r, nice } = multiple
    const each = n(bananasOf(r))
    return {
      kind: 'multiple',
      text: `${n(guess)} bananas is about ${nice} ${r.plural}${r.endToEnd ? ', end to end' : ''} (${each} bananas each).`,
    }
  }

  const safe = anchors(answer, system)
  return { kind: 'anchor', text: anchorLine(safe[index % safe.length]) }
}

/** Fixed anchors that are safe to show for this answer. */
const anchors = (answer: number, system: System) =>
  [...everyday(system), ...UNIT_OBJECTS].filter((o) => !tooClose(bananasOf(o), answer))

// D41: the scale card before guess 1, in order of preference; the first three safe ones are shown.
const unitObject = (name: string) => UNIT_OBJECTS.find((o) => o.name === name)!
const scaleCardOrder = (system: System): ClueObject[] => [
  PERSON[system],
  unitObject('a school bus'),
  unitObject('a football field'),
  unitObject('the Statue of Liberty'),
  CITY_BLOCK,
  DISTANCE[system],
]

export const scaleCard = (answer: number, targetName: string, system: System) =>
  scaleCardOrder(system).filter((o) => o.name !== targetName && !tooClose(bananasOf(o), answer))
    .slice(0, 3)
    .map(anchorLine)
