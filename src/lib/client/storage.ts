// Locked guesses per day, the A/B variant and the unit system. Every access is guarded: storage can be blocked.

import type { System } from '../domain/length'

export type Variant = 'a' | 'b'

/**
 * 'day' is the legacy five-round mode; 'hilo' the first higher/lower variant (D30); 'hilo-v2' the
 * reworked game (D35–D47), saved under a new key because its days play different targets; 'chain'
 * the chain mode, where each target becomes the next round's unit.
 */
export type Mode = 'day' | 'hilo' | 'hilo-v2' | 'chain' | 'lineup' | 'overunder' | 'whichone' | 'sortit'

const dayKey = (day: number, mode: Mode = 'day') => `bfs-poc:${mode}:${day}`
const VARIANT_KEY = 'bfs-poc:variant'

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Playing without saving is fine for the POC.
  }
}

export function loadGuesses(day: number, mode: Mode = 'day'): number[] {
  try {
    const parsed = JSON.parse(read(dayKey(day, mode)) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : []
  } catch {
    return []
  }
}

export const saveGuesses = (day: number, guesses: number[], mode: Mode = 'day') =>
  write(dayKey(day, mode), JSON.stringify(guesses))
export const clearDay = (day: number, mode: Mode = 'day') => {
  write(dayKey(day, mode), null)
  write(stopKey(day, mode), null)
}

// Higher/lower: the player may stop after solving instead of using every guess on the Golden Peel.
const stopKey = (day: number, mode: Mode) => `bfs-poc:${mode}:${day}:stopped`
export const loadStopped = (day: number, mode: Mode) => read(stopKey(day, mode)) === '1'
export const saveStopped = (day: number, mode: Mode) => write(stopKey(day, mode), '1')

// D48: feet or meters, never both. The first visit follows the browser's region (the US, Liberia
// and Myanmar use feet); after that, the player's own choice is remembered.
const SYSTEM_KEY = 'bfs-poc:system'
const IMPERIAL_REGIONS = new Set(['US', 'LR', 'MM'])

export function defaultSystem(languages: readonly string[]): System {
  for (const tag of languages) {
    try {
      const region = new Intl.Locale(tag).maximize().region
      if (region) return IMPERIAL_REGIONS.has(region) ? 'imperial' : 'metric'
    } catch {
      // An unreadable language tag: try the next one.
    }
  }
  return 'imperial'
}

export function loadSystem(): System {
  const stored = read(SYSTEM_KEY)
  if (stored === 'imperial' || stored === 'metric') return stored
  return defaultSystem(typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language])
}

export const saveSystem = (system: System) => write(SYSTEM_KEY, system)

/** `?variant=a|b` overrides and is remembered; otherwise assigned 50/50 on first visit. */
export function resolveVariant(): Variant {
  const param = new URLSearchParams(location.search).get('variant')?.toLowerCase()
  if (param === 'a' || param === 'b') {
    write(VARIANT_KEY, param)
    return param
  }
  const stored = read(VARIANT_KEY)
  if (stored === 'a' || stored === 'b') return stored
  const assigned: Variant = Math.random() < 0.5 ? 'a' : 'b'
  write(VARIANT_KEY, assigned)
  return assigned
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}
