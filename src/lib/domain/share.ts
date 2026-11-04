import type { Day } from './days'
import { answerOf, formatFinding } from './measure'
import { arrowOf, bandOf, ratingOf, scoreOf } from './scoring'
import { unitOf } from './units'
import { measurementNo } from './voice'

export const totalOf = (day: Day, guesses: number[]) =>
  guesses.reduce((sum, g, i) => sum + scoreOf(g, answerOf(day[i])), 0)

/** `title` names the mode in the first line: "Measurement #001" or "The Chain #001". */
export function shareText(dayIndex: number, day: Day, guesses: number[], link: string, title = 'Measurement') {
  const rows = guesses.map((g, i) => {
    const a = answerOf(day[i])
    const band = bandOf(g, a)
    return '🍌'.repeat(band) + '⬜'.repeat(5 - band) + ' ' + arrowOf(g, a)
  })
  const total = totalOf(day, guesses)
  return [
    `Banana for Scale: ${title} #${measurementNo(dayIndex)}`,
    ...rows,
    `IBB finding: ${ratingOf(total)} (${total}/500)`,
    link,
  ].join('\n')
}

/** Stands in for analytics in the POC: friends paste this back to you. */
export function rawResults(dayIndex: number, day: Day, guesses: number[], variant: string, mode = 'five-round') {
  const lines = guesses.map((g, i) => {
    const a = answerOf(day[i])
    return [
      `R${i + 1}`,
      unitOf(day[i]).short,
      day[i].target.name,
      `guess ${g}`,
      `answer ${formatFinding(a)}`,
      `score ${scoreOf(g, a)}`,
      `band ${bandOf(g, a)}`,
    ].join(' | ')
  })
  return [
    `BFS POC raw results: ${mode}, day ${dayIndex + 1}, variant ${variant.toUpperCase()}`,
    ...lines,
    `total ${totalOf(day, guesses)}`,
  ].join('\n')
}
