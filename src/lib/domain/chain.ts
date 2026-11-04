// The chain mode: five measurements where each target becomes the next round's unit. Bananas into
// Robert Wadlow, Wadlows into Sue the T. rex, Sues into the Saturn V, … The targets are the verified
// ones from the five-round days (BFS Target Sources), so the values are shared, not copied.

import { DAYS, type Day, type Target } from './days'
import { UNITS, type Unit } from './units'

/** Every step's answer sits in this window, so each estimate is a ratio the player can picture. */
export const CHAIN_MIN = 3
export const CHAIN_MAX = 30

interface Link {
  /** The target's name as written in the five-round days */
  target: string
  /** As the next round's unit: "Robert Wadlow", "Robert Wadlows" */
  singular: string
  plural: string
  /** Placeholder art: the label drawn inside the unit's box */
  tag: string
}

const link = (target: string, singular: string, plural: string, tag: string): Link => ({ target, singular, plural, tag })

const TARGETS = new Map(DAYS.flat().map((r) => [r.target.name, r.target]))

export function targetNamed(name: string): Target {
  const t = TARGETS.get(name)
  if (!t) throw new Error(`No target named ${name}`)
  return t
}

/** A target used as the next round's unit. */
export function asUnit(l: Link): Unit {
  const t = targetNamed(l.target)
  return {
    id: `chain:${t.name}`,
    name: l.singular[0].toUpperCase() + l.singular.slice(1),
    namePlural: l.plural,
    short: l.plural,
    shortSingular: l.singular,
    inches: t.inches,
    ref: t.ref,
    note: t.convention,
    thickness: t.thickness,
    tag: l.tag,
  }
}

const WADLOW = link('Robert Wadlow', 'Robert Wadlow', 'Robert Wadlows', 'WADLOW')

// Seven hand-picked chains, each five links long. Checked in tests: every step's answer is within
// CHAIN_MIN–CHAIN_MAX, and no target appears twice in a chain.
export const CHAINS: Link[][] = [
  // 1: the playtester's ladder, with Sue in place of David (Wadlow → David is only 1.9)
  [
    WADLOW,
    link('Sue the Tyrannosaurus rex', 'Sue the T. rex', 'Sues', 'SUE'),
    link('the Saturn V rocket', 'Saturn V rocket', 'Saturn V rockets', 'SATURN V'),
    link('the Burj Khalifa', 'Burj Khalifa', 'Burj Khalifas', 'BURJ'),
    link('Mount Everest', 'Mount Everest', 'Mount Everests', 'EVEREST'),
  ],
  // 2: statues
  [
    link("Michelangelo's David", 'David', 'Davids', 'DAVID'),
    link('Christ the Redeemer', 'Christ the Redeemer statue', 'Christ the Redeemer statues', 'REDEEMER'),
    link('the Statue of Unity', 'Statue of Unity', 'Statues of Unity', 'UNITY'),
    link('the Tokyo Skytree', 'Tokyo Skytree', 'Tokyo Skytrees', 'SKYTREE'),
    link('Mount Kilimanjaro', 'Mount Kilimanjaro', 'Mount Kilimanjaros', 'KILIMANJARO'),
  ],
  // 3: sport
  [
    link("Shaquille O'Neal", 'Shaq', 'Shaqs', 'SHAQ'),
    link('a tennis court', 'tennis court', 'tennis courts', 'TENNIS'),
    link('an American football field', 'football field', 'football fields', 'FOOTBALL FIELD'),
    link('the Empire State Building', 'Empire State Building', 'Empire State Buildings', 'EMPIRE STATE'),
    link('Mount Everest', 'Mount Everest', 'Mount Everests', 'EVEREST'),
  ],
  // 4: flight
  [
    link('a standard interior door', 'door', 'doors', 'DOOR'),
    link('the 1903 Wright Flyer', 'Wright Flyer', 'Wright Flyers', 'FLYER'),
    link('an Airbus A380', 'A380', 'A380s', 'A380'),
    link('the Hindenburg airship', 'Hindenburg', 'Hindenburgs', 'HINDENBURG'),
    link('the main span of the Golden Gate Bridge', 'Golden Gate span', 'Golden Gate spans', 'GOLDEN GATE'),
  ],
  // 5: water
  [
    link('a regulation basketball hoop', 'basketball hoop', 'basketball hoops', 'HOOP'),
    link('an Olympic diving platform', 'diving platform', 'diving platforms', 'PLATFORM'),
    link('an Olympic swimming pool', 'Olympic pool', 'Olympic pools', 'POOL'),
    link('RMS Titanic', 'Titanic', 'Titanics', 'TITANIC'),
    link('the main span of the Golden Gate Bridge', 'Golden Gate span', 'Golden Gate spans', 'GOLDEN GATE'),
  ],
  // 6: monuments and rock
  [
    link('a London double-decker bus', 'double-decker bus', 'double-decker buses', 'BUS'),
    link('the Arc de Triomphe', 'Arc de Triomphe', 'Arcs de Triomphe', 'ARC'),
    link('the Colosseum', 'Colosseum', 'Colosseums', 'COLOSSEUM'),
    link('El Capitan', 'El Capitan', 'El Capitans', 'EL CAP'),
    link('Mount Kilimanjaro', 'Mount Kilimanjaro', 'Mount Kilimanjaros', 'KILIMANJARO'),
  ],
  // 7: towers
  [
    WADLOW,
    link('a letter of the Hollywood Sign', 'Hollywood letter', 'Hollywood letters', 'HOLLYWOOD'),
    link('the Leaning Tower of Pisa', 'Leaning Tower of Pisa', 'Leaning Towers of Pisa', 'PISA'),
    link('the Eiffel Tower', 'Eiffel Tower', 'Eiffel Towers', 'EIFFEL'),
    link('the Grand Canyon', 'Grand Canyon', 'Grand Canyons', 'CANYON'),
  ],
]

/** Round 1 is in bananas; every later round's unit is the previous round's target. */
export const CHAIN_DAYS: Day[] = CHAINS.map((links) =>
  links.map((l, i) => ({ unit: i === 0 ? 'banana' : asUnit(links[i - 1]), target: targetNamed(l.target) })),
)

/** The punchline: the chain's last target, all the way back in bananas. */
export const chainInBananas = (day: Day) => day[day.length - 1].target.inches / UNITS.banana.inches

/** "🍌 → Wadlow → Sue → …", for the results screen */
export const chainPath = (dayIndex: number) =>
  ['🍌', ...CHAINS[dayIndex].map((l) => l.singular)].join(' → ')
