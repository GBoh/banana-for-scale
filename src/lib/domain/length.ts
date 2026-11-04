// POC: lengths are plain floating-point inches. M1 replaces this with bigint micrometers (BFS Measurement Math).

export const inches = (n: number) => n
export const ft = (feet: number, extraInches = 0) => feet * 12 + extraInches
export const m = (metres: number) => metres / 0.0254

// D48: real-world lengths are shown in one system at a time, feet or meters, never both.
export type System = 'imperial' | 'metric'

/** The system a source value is written in: "12.55 m" is metric, "319 ft 11 in" imperial. */
export const systemOf = (text: string): System => (/\d\s*(cm|m|km)$/.test(text) ? 'metric' : 'imperial')

const FRACTIONS: Record<string, number> = { '⅛': 0.125, '¼': 0.25, '⅜': 0.375, '½': 0.5, '⅝': 0.625, '¾': 0.75, '⅞': 0.875 }
const PER_INCH: Record<string, number> = { in: 1, ft: 12, cm: 1 / 2.54, m: 1 / 0.0254, km: 1000 / 0.0254 }

/** Reads a source value such as "1,595 ft 6 in", "555 ft 5⅛ in" or "8,848.86 m" into inches. */
export function parseLength(text: string): number | null {
  const parts = [...text.replace(/,/g, '').matchAll(/(\d+(?:\.\d+)?)([⅛¼⅜½⅝¾⅞]?)\s*(km|cm|m|ft|in)\b/g)]
  if (parts.length === 0) return null
  return parts.reduce((sum, [, n, frac, unit]) => sum + (Number(n) + (FRACTIONS[frac] ?? 0)) * PER_INCH[unit], 0)
}

const fixed = (digits: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits })

/**
 * A converted value, at a precision that suits its size. Metric: centimeters under 1 m, then 2, 1
 * and 0 decimals of a meter. Imperial: inches under 1 ft, feet and inches under 100 ft, then feet.
 */
export function formatLength(inchesValue: number, system: System): string {
  if (system === 'metric') {
    const metres = inchesValue * 0.0254
    if (metres < 1) return `${fixed(1).format(metres * 100)} cm`
    const digits = metres < 10 ? 2 : metres < 1000 ? 1 : 0
    return `${fixed(digits).format(metres)} m`
  }
  if (inchesValue < 12) return `${fixed(1).format(inchesValue)} in`
  if (inchesValue < ft(100)) {
    let feet = Math.floor(inchesValue / 12)
    let rest = Math.round(inchesValue - feet * 12)
    if (rest === 12) {
      feet += 1
      rest = 0
    }
    return rest === 0 ? `${feet} ft` : `${feet} ft ${rest} in`
  }
  return `${fixed(0).format(inchesValue / 12)} ft`
}

/** The source value as written when it is already in `system`; otherwise a conversion. */
export const lengthIn = (source: string, inchesValue: number, system: System) =>
  systemOf(source) === system ? source : formatLength(inchesValue, system)

/** A target's or unit's reference value for the report: "12.55 m, the average of 12.3 m and 12.8 m". */
export function referenceText(
  item: { ref: string; inches: number; note?: string; range?: [number, number] },
  system: System,
) {
  const parts = [lengthIn(item.ref, item.inches, system)]
  if (item.range) {
    const [lo, hi] = item.range.map((x) => formatLength(x, system))
    parts.push(`the average of ${lo} and ${hi}`)
  }
  if (item.note) parts.push(item.note)
  return parts.join(', ')
}
