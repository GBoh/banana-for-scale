// Locked guesses per day and the A/B variant. Every access is guarded: storage can be blocked.

export type Variant = 'a' | 'b'

/** 'day' is the five-round mode; 'hilo' is the higher/lower variant (D30), saved separately. */
export type Mode = 'day' | 'hilo'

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
export const clearDay = (day: number, mode: Mode = 'day') => write(dayKey(day, mode), null)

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
