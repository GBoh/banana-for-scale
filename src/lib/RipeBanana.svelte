<!--
  D49: one banana drawn at a ripeness stage. Green means too low, spots and brown mean too high, and
  yellow is solved. The shape also changes (green tips, spots, a dashed outline) and every stage has
  a word, so the feedback doesn't rest on color alone. Placeholder art for the POC.
-->
<script lang="ts">
  import { RIPENESS_LABEL, type Ripeness } from './domain/hilo'

  let {
    stage,
    width = 56,
    label = false,
  }: { stage: Ripeness; width?: number; label?: boolean } = $props()

  const uid = `rb-${Math.random().toString(36).slice(2, 8)}`

  // The body: a crescent from the blossom tip (left) to the stem (right), in a 64×32 box.
  const OUTER: [number, number][] = [[5, 12], [9, 31], [47, 33], [59, 6]]
  const INNER: [number, number][] = [[59, 6], [49, 16], [18, 19], [5, 12]]
  const BODY = 'M5 12 C9 31 47 33 59 6 C49 16 18 19 5 12 Z'

  const bez = (p: [number, number][], t: number) => {
    const u = 1 - t
    const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
    return [0, 1].map((k) => p.reduce((sum, pt, i) => sum + w[i] * pt[k], 0)) as [number, number]
  }

  /** A point inside the body: `t` along it (0 = blossom end), `side` from -1 (top) to 1 (bottom). */
  function inside(t: number, side: number): [number, number] {
    const [ox, oy] = bez(OUTER, t)
    const [ix, iy] = bez(INNER, 1 - t)
    const k = (1 + side * 0.7) / 2
    return [ix + (ox - ix) * k, iy + (oy - iy) * k]
  }

  // Fixed spot layouts, so a stage always looks the same.
  const SPECKS: [number, number][] = [[0.28, 0.2], [0.45, -0.4], [0.6, 0.5], [0.74, -0.1], [0.36, 0.7]]
  const SPOTS: [number, number][] = [
    ...SPECKS,
    [0.2, -0.3], [0.52, 0.1], [0.66, -0.6], [0.82, 0.3], [0.4, -0.1], [0.56, 0.75], [0.3, -0.7],
  ]
  const PATCHES: [number, number][] = [[0.3, 0.1], [0.55, -0.2], [0.72, 0.4], [0.44, 0.6]]

  type Look = { fill: string; spots?: [number, number][]; r?: number; spot?: string; gradient?: string[] }
  const LOOK: Record<Ripeness, Look> = {
    green: { fill: '#4f8f2f' },
    greenish: { fill: '', gradient: ['#6fa336', '#a9bd3e', '#c9c344'] },
    tipped: { fill: '', gradient: ['#5f9632', '#e9cd3b', '#f2cf3a', '#f2cf3a', '#e9cd3b', '#5f9632'] },
    ripe: { fill: '#f5c400' },
    perfect: { fill: '', gradient: ['#ffe680', '#ffd21f', '#f5c400', '#e9ad00'] },
    speckled: { fill: '#efc036', spots: SPECKS, r: 1.2, spot: '#6b4a1f' },
    spotted: { fill: '#d6a22e', spots: SPOTS, r: 1.6, spot: '#5a3b17' },
    brown: { fill: '#7a5231', spots: PATCHES, r: 3, spot: '#3b2814' },
    unknown: { fill: '#eee7d2' },
  }

  const look = $derived(LOOK[stage])
  const fill = $derived(look.gradient ? `url(#${uid})` : look.fill)
  const text = $derived(RIPENESS_LABEL[stage])
</script>

<span class="banana" class:labelled={label}>
  <svg viewBox="0 0 64 32" width={width} height={width / 2} role="img" aria-label="{text} banana">
    {#if look.gradient}
      <defs>
        <linearGradient id={uid} x1="0" x2="1" y1="0" y2="0">
          {#each look.gradient as color, i}
            <stop offset={i / (look.gradient.length - 1)} stop-color={color} />
          {/each}
        </linearGradient>
      </defs>
    {/if}
    {#if stage === 'perfect'}
      <path d={BODY} fill="none" stroke="#ffe680" stroke-width="5" stroke-linejoin="round" opacity="0.6" />
    {/if}
    <path
      d={BODY}
      {fill}
      stroke={stage === 'unknown' ? '#8a8068' : '#3b2f1a'}
      stroke-width="1.4"
      stroke-linejoin="round"
      stroke-dasharray={stage === 'unknown' ? '3 2' : undefined}
    />
    <!-- the ridge, for a bit of shape -->
    <path d="M11 17 C20 25 40 26 53 12" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.3" />
    {#if look.spots}
      {#each look.spots as [t, side]}
        {@const [x, y] = inside(t, side)}
        <ellipse cx={x} cy={y} rx={look.r! * 1.2} ry={look.r} fill={look.spot} opacity="0.85" />
      {/each}
    {/if}
    <path d="M57.5 7.5 L62 2.5" stroke="#5a4320" stroke-width="3.2" stroke-linecap="round" />
    <circle cx="5.8" cy="12.4" r="1.6" fill="#3b2f1a" />
    {#if stage === 'perfect'}
      <path d="M30 4 l1.4 3.2 3.2 1.4 -3.2 1.4 -1.4 3.2 -1.4 -3.2 -3.2 -1.4 3.2 -1.4z" fill="#fff8d0" stroke="#e9ad00" stroke-width="0.6" />
    {/if}
  </svg>
  {#if label}<span class="word">{text}</span>{/if}
</span>

<style>
  .banana {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    vertical-align: middle;
  }
  svg {
    display: block;
    flex: none;
    overflow: visible;
  }
  .word {
    font-size: 0.85rem;
    font-weight: 600;
    white-space: nowrap;
  }
</style>
