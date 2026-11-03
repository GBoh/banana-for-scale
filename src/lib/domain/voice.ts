import type { Round } from './days'
import type { Band } from './scoring'
import { UNITS } from './units'

export const measurementNo = (day: number) => String(day + 1).padStart(3, '0')

/** "the Saturn V rocket" → "Saturn V rocket", for headings and labels */
export const subjectOf = (name: string) => {
  const s = name.replace(/^(the|an|a) /, '')
  return s[0].toUpperCase() + s.slice(1)
}

/** The request's preamble. The Bureau's voice lives here, not in the question (D26). */
export const BUREAU_LINE = 'The Bureau requires a measurement.'

/** The plain question (D26): "How many school buses, end to end, make the height of Big Ben?" */
export const questionOf = (round: Round) =>
  `How many ${UNITS[round.unit].short}, end to end, make the ${round.target.measure} of ${round.target.name}?`

export function statusLine(band: Band, discrepancy: string, unitShort: string) {
  switch (band) {
    case 5:
      return 'Certified Match. The Bureau records this with quiet satisfaction.'
    case 4:
      return 'Estimate accepted. The Bureau is satisfied.'
    case 3:
      return 'Estimate accepted, with reservations.'
    case 2:
      return `Discrepancy of ${discrepancy} ${unitShort} has been logged.`
    case 1:
      return `Discrepancy of ${discrepancy} ${unitShort} has been logged and referred to committee.`
    case 0:
      return 'Estimate inadmissible. The Bureau is disappointed, but not surprised.'
  }
}
