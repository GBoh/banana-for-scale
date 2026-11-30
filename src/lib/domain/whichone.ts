// Which One?: "Which of these is about 1,500 bananas?" with four targets to choose from. Picking is
// easier than producing a number, and every question reveals four sizes, not one. The decoys close
// in as the day goes on: the first question's are far off, the last one's are near.

import type { Target } from './days'
import { VERIFIED, bananasOf, niceRound, ratio } from './compare'
import { measurementNo } from './voice'
import { mulberry32, shuffle } from './random'

export const WO_DAY_COUNT = 7
export const WO_ROUNDS = 5
export const WO_OPTIONS = 4
/** Per question, how far every decoy is from the "about" number: [nearest, farthest] */
export const WO_DECOY_WINDOWS: [number, number][] = [
  [2.5, 9],
  [2.2, 7],
  [1.9, 6],
  [1.6, 5],
  [1.4, 4],
]

export interface WOQuestion {
  /** "about 1,500 bananas": the correct target, rounded to two significant figures */
  about: number
  options: Target[]
  correct: number
}

function makeQuestion(target: Target, k: number, rand: () => number): WOQuestion | null {
  const about = niceRound(bananasOf(target))
  const [lo, hi] = WO_DECOY_WINDOWS[k]
  const decoys: Target[] = []
  for (const t of shuffle(VERIFIED, rand)) {
    const r = ratio(bananasOf(t), about)
    if (t === target || r < lo || r > hi) continue
    if (decoys.some((d) => ratio(bananasOf(d), bananasOf(t)) < 1.15)) continue
    decoys.push(t)
    if (decoys.length === WO_OPTIONS - 1) break
  }
  if (decoys.length < WO_OPTIONS - 1) return null
  const options = shuffle([target, ...decoys], rand)
  return { about, options, correct: options.indexOf(target) }
}

function makeDay(seed: number): WOQuestion[] {
  const rand = mulberry32(seed)
  // One answer from each fifth of the size range, smallest first, so the day climbs.
  const fifth = VERIFIED.length / WO_ROUNDS
  const questions: WOQuestion[] = []
  for (let k = 0; k < WO_ROUNDS; k++) {
    const band = VERIFIED.slice(Math.round(k * fifth), Math.round((k + 1) * fifth))
    for (const target of shuffle(band, rand)) {
      const q = makeQuestion(target, k, rand)
      if (q) {
        questions.push(q)
        break
      }
    }
  }
  return questions
}

export const WO_DAYS: WOQuestion[][] = Array.from({ length: WO_DAY_COUNT }, (_, i) =>
  makeDay(20261202 + i * 15485863),
)

export interface WOState {
  /** Per answered question: was the pick right? */
  results: boolean[]
  score: number
  over: boolean
}

export function playWO(day: WOQuestion[], picks: number[]): WOState {
  const results = picks.slice(0, day.length).map((p, i) => p === day[i].correct)
  return { results, score: results.filter(Boolean).length, over: results.length >= day.length }
}

export const woCells = (s: WOState) => s.results.map((ok) => (ok ? '🟩' : '🟥')).join('')

const LINES: [number, string][] = [
  [5, 'Five for five. The Bureau would like a word about your methods.'],
  [4, 'A sharp eye for scale. The Bureau is satisfied.'],
  [3, 'More right than wrong. The Bureau accepts this.'],
  [0, 'The Bureau recommends carrying a banana at all times.'],
]
export const woLine = (score: number) => LINES.find(([min]) => score >= min)![1]

export function woShareText(dayIndex: number, s: WOState, link: string) {
  return [
    `Banana for Scale: Which One? #${measurementNo(dayIndex)}`,
    `${woCells(s)} ${s.score}/${WO_ROUNDS}`,
    link,
  ].join('\n')
}

export function woRawResults(dayIndex: number, day: WOQuestion[], picks: number[]) {
  return [
    `BFS POC raw results: which-one, day ${dayIndex + 1}`,
    ...picks.map((p, i) => {
      const q = day[i]
      const pickedT = q.options[p]
      return `Q${i + 1} | about ${q.about} | picked ${pickedT.name} (${bananasOf(pickedT).toFixed(1)}) | answer ${q.options[q.correct].name} | ${p === q.correct ? 'ok' : 'miss'}`
    }),
    `score ${playWO(day, picks).score}/${WO_ROUNDS}`,
  ].join('\n')
}
