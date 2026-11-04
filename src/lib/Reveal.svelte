<!--
  The zoom-out (BFS Reveal and Animation, POC version). World coordinates are in unit lengths,
  SVG y points down. Two phases (D25): the player's units fill up to their estimate and stop at a
  marker, then the Bureau's count carries on to the finding, the shortfall as outlined units or the
  overshoot marked where it hangs past the target. The camera is fitted to whatever has been filled
  so far, so the counters can't drift from the picture.
  Units are one <pattern> fill, so any count costs the same and the last unit is clipped for free.
  When a unit gets too small to read, a tile stands for a bundle of 10, 100, … units (D28).
-->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { Round } from './domain/days'
  import { answerOf, formatFinding } from './domain/measure'
  import { UNITS } from './domain/units'
  import { subjectOf } from './domain/voice'

  // `whole` rounds the Bureau's finding to a whole unit (higher/lower, D36).
  let { round, guess, ondone, whole = false }: { round: Round; guess: number; ondone: () => void; whole?: boolean } =
    $props()
  const wholeFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

  const unit = $derived(UNITS[round.unit])
  const answer = $derived(answerOf(round))
  const vertical = $derived(round.target.axis === 'y')
  const ut = $derived(unit.thickness)
  const tt = $derived(round.target.thickness)

  const PAD = 16
  const LABEL = 28 // px above the target for its name
  const MARK = 22 // px beside the units for the estimate's label
  const LEGEND = 24 // px along the bottom for the bundle legend
  const MIN_TILE = 12 // px: a tile shorter than this is grouped into a bundle 10× longer
  const MARK_COLOR = '#9a6f00'

  let w = $state(0)
  let h = $state(0)
  let elapsed = $state(0)
  let finished = $state(false)

  const clamp = (lo: number, x: number, hi: number) => Math.min(hi, Math.max(lo, x))
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

  // Same decimals the player typed, so the count lands on their number exactly.
  const mineFormat = $derived(
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: Math.min(3, (String(guess).split('.')[1] ?? '').length),
    }),
  )
  const markText = $derived(`Your estimate: ${mineFormat.format(guess)}`)

  // Timeline in ms: hold on one unit, fill to the estimate, hold on the marker, then the Bureau's count.
  const g0 = $derived(Math.min(1, guess))
  const time = $derived.by(() => {
    const fill = guess > 1 ? clamp(800, 500 + 700 * Math.log10(guess), 2500) : 0
    const rest = clamp(700, 400 + 900 * Math.abs(Math.log10(answer / guess)), 2500)
    const s1 = 500
    const e1 = s1 + fill
    const s2 = e1 + 800
    return { s1, e1, s2, e2: s2 + rest }
  })

  // Counts grow geometrically, which reads as a steady pull-back.
  const mine = $derived(
    g0 * (guess / g0) ** ease(time.e1 > time.s1 ? clamp(0, (elapsed - time.s1) / (time.e1 - time.s1), 1) : 1),
  )
  const reached = $derived(elapsed >= time.e1)
  const bureauOn = $derived(elapsed >= time.s2)
  const bureau = $derived(guess * (answer / guess) ** ease(clamp(0, (elapsed - time.s2) / (time.e2 - time.s2), 1)))
  const extent = $derived(bureauOn ? Math.max(guess, bureau) : mine)

  const bundleFor = (k: number) => 10 ** Math.max(0, Math.ceil(Math.log10(MIN_TILE / k)))

  // Fits units 0..E and the target beside them. k is pixels per unit length; B is the bundle size,
  // which sets how deep the band of units is drawn, so the fit is redone until B settles.
  function frame(E: number) {
    if (!w || !h) return { k: 1, ox: 0, oy: 0, B: 1 }
    const depth = tt * Math.min(E, answer)
    const markW = vertical ? markText.length * 7.4 + 12 : 0
    const mL = markW
    const mT = LABEL
    const mB = vertical ? LEGEND : MARK + LEGEND
    const aw = w - 2 * PAD - mL
    const ah = h - 2 * PAD - mT - mB
    const fit = (B: number) => {
      const band = ut * B
      const [x0, x1, y0, y1] = vertical ? [-band, depth, -E, 0] : [0, E, -depth, band]
      const k = Math.min(aw / (x1 - x0), ah / (y1 - y0))
      return {
        k,
        B,
        ox: PAD + mL + (aw - (x1 - x0) * k) / 2 - x0 * k,
        oy: PAD + mT + (ah - (y1 - y0) * k) / 2 - y0 * k,
      }
    }
    let f = fit(1)
    for (let i = 0; i < 4 && bundleFor(f.k) > f.B; i++) f = fit(bundleFor(f.k))
    return f
  }

  const cam = $derived(frame(extent))
  const B = $derived(cam.B)
  const band = $derived(ut * B)
  const viewBox = $derived(w ? `${-cam.ox / cam.k} ${-cam.oy / cam.k} ${w / cam.k} ${h / cam.k}` : '0 0 1 1')
  const px = (n: number) => n / cam.k

  // A stretch of the band of units, from a0 to a1 unit lengths along the target.
  const stretch = (a0: number, a1: number) =>
    vertical
      ? { x: -band, y: -a1, width: band, height: Math.max(0, a1 - a0) }
      : { x: a0, y: 0, width: Math.max(0, a1 - a0), height: band }

  const tag = $derived(B > 1 ? `${unit.tag} ×${B.toLocaleString('en-US')}` : unit.tag)
  const tagSize = $derived(Math.min(100 * ut * 0.45, (100 / tag.length) * 1.4))
  const tileTurn = $derived(vertical ? `translate(${50 * ut} 50) rotate(-90)` : `translate(50 ${50 * ut})`)

  const subject = $derived(subjectOf(round.target.name))
  const targetTop = $derived(vertical ? -answer : -answer * tt)
  // 14 px from the target's left edge; if that would run off the right edge, right-aligned to the
  // target instead, and smaller only if neither fits.
  const targetRight = $derived(vertical ? answer * tt : answer)
  const label = $derived.by(() => {
    const perPx = subject.length * 0.62
    const right = w - cam.ox - 8
    const left = cam.ox + targetRight * cam.k - 8
    return right >= 14 * perPx || right >= left
      ? { x: 0, anchor: 'start', size: px(Math.min(14, right / perPx)) }
      : { x: targetRight, anchor: 'end', size: px(Math.min(14, left / perPx)) }
  })
  const markAnchor = $derived(guess * cam.k > markText.length * 7.4 ? 'end' : 'start')

  function finish() {
    if (finished) return
    finished = true
    elapsed = time.e2
    ondone()
  }

  onMount(() => {
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      if (finished) return
      elapsed = now - t0
      if (elapsed >= time.e2) finish()
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  })
</script>

{#snippet tile(outline: boolean)}
  {#if unit.id === 'banana'}
    <g transform={tileTurn} opacity={outline ? 0.3 : 1}>
      <text font-size="80" text-anchor="middle" dominant-baseline="central">🍌</text>
      {#if B > 1}
        <text x="44" y="34" font-size="26" text-anchor="end" font-family="var(--mono)" font-weight="700"
          fill="var(--ink)" stroke="#fbfaf5" stroke-width="5" paint-order="stroke">×{B.toLocaleString('en-US')}</text>
      {/if}
    </g>
  {:else}
    <rect x="2" y="2" rx="3"
      width={(vertical ? 100 * ut : 100) - 4}
      height={(vertical ? 100 : 100 * ut) - 4}
      fill={outline ? 'rgba(90,107,133,0.24)' : '#f6e3a1'} stroke={outline ? 'var(--ink-soft)' : 'var(--ink)'} stroke-width="1.5"
      stroke-dasharray={outline ? '4 3' : undefined} vector-effect="non-scaling-stroke" />
    <text font-size={tagSize} text-anchor="middle" dominant-baseline="central" font-family="var(--mono)"
      font-weight="700" fill="var(--ink)" opacity={outline ? 0.35 : 1} transform={tileTurn}>{tag}</text>
  {/if}
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="reveal" role="button" tabindex="0" aria-label="Skip the animation" onclick={finish}
  onkeydown={(e) => (e.key === ' ' || e.key === 'Enter') && finish()}>
  <div class="counters" aria-live="polite">
    <div class="counter">
      <span class="label">Your estimate</span>
      <span class="number">{mineFormat.format(bureauOn ? guess : mine)}</span>
      <span class="unit">{unit.short}</span>
    </div>
    <div class="counter bureau" class:waiting={!bureauOn}>
      <span class="label">Bureau finding</span>
      <span class="number">{whole ? wholeFormat.format(bureau) : formatFinding(bureau)}</span>
      <span class="unit">{unit.short}</span>
    </div>
  </div>

  <div class="stage" bind:clientWidth={w} bind:clientHeight={h}>
    <svg {viewBox} width={w} height={h} preserveAspectRatio="none">
      <defs>
        {#each [false, true] as outline}
          <pattern id={outline ? 'unit-outline' : 'unit-tile'} patternUnits="userSpaceOnUse"
            patternTransform="scale({B / 100})"
            x={vertical ? -100 * ut : 0}
            width={vertical ? 100 * ut : 100}
            height={vertical ? 100 : 100 * ut}>
            {@render tile(outline)}
          </pattern>
        {/each}
      </defs>

      <line x1={-4 * (guess + answer)} x2={4 * (guess + answer)} y1="0" y2="0"
        stroke="var(--ink-soft)" stroke-width="1" vector-effect="non-scaling-stroke" />

      <!-- The target, as a placeholder box at its true size -->
      {#if vertical}
        <rect x="0" y={-answer} width={answer * tt} height={answer}
          fill="rgba(29,53,87,0.06)" stroke="var(--ink)" stroke-width="2" vector-effect="non-scaling-stroke" />
      {:else}
        <rect x="0" y={-answer * tt} width={answer} height={answer * tt}
          fill="rgba(29,53,87,0.06)" stroke="var(--ink)" stroke-width="2" vector-effect="non-scaling-stroke" />
      {/if}

      <!-- The player's units, then the Bureau's: the shortfall outlined, or the overshoot marked -->
      <rect {...stretch(0, bureauOn ? guess : mine)} fill="url(#unit-tile)" />
      {#if bureauOn && bureau > guess}
        <rect {...stretch(guess, bureau)} fill="url(#unit-outline)" />
      {:else if bureauOn && bureau < guess}
        <rect {...stretch(bureau, guess)} fill="rgba(163,58,42,0.3)" />
      {/if}

      {#if reached}
        <g fill={MARK_COLOR} font-family="var(--mono)" font-weight="700" font-size={px(12)}
          stroke="#fbfaf5" stroke-width={px(4)} paint-order="stroke">
          {#if vertical}
            <line x1={-band - px(6)} x2={answer * tt} y1={-guess} y2={-guess}
              stroke={MARK_COLOR} stroke-width="2" vector-effect="non-scaling-stroke" />
            <text x={-band - px(8)} y={-guess} text-anchor="end" dominant-baseline="central">{markText}</text>
          {:else}
            <line x1={guess} x2={guess} y1={-answer * tt} y2={band + px(6)}
              stroke={MARK_COLOR} stroke-width="2" vector-effect="non-scaling-stroke" />
            <text x={guess + (markAnchor === 'end' ? px(-4) : px(4))} y={band + px(17)}
              text-anchor={markAnchor}>{markText}</text>
          {/if}
        </g>
      {/if}

      <text x={label.x} y={targetTop - label.size * 0.6} font-size={label.size} text-anchor={label.anchor}
        fill="var(--ink)" font-family="var(--mono)">{subject}</text>
    </svg>
    {#if B > 1}
      <p class="legend">
        <span class="glyph">{unit.id === 'banana' ? '🍌' : '▭'}</span> = {B.toLocaleString('en-US')} {unit.short}
      </p>
    {/if}
  </div>
  {#if !finished}<p class="hint label">Tap to skip</p>{/if}
</div>

<style>
  .reveal {
    margin: 12px 0;
    cursor: pointer;
    outline: none;
  }
  .counters {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
    margin-bottom: 8px;
  }
  .counter {
    display: grid;
    font-family: var(--mono);
  }
  .counter.bureau {
    text-align: right;
    transition: opacity 0.2s;
  }
  .counter.waiting {
    opacity: 0;
  }
  .number {
    font-size: 1.8rem;
    font-weight: 700;
    line-height: 1.15;
    font-variant-numeric: tabular-nums;
  }
  .counter:first-child .number {
    color: #9a6f00;
  }
  .unit {
    color: var(--ink-soft);
    font-size: 0.85rem;
  }
  .stage {
    position: relative;
    height: min(46dvh, 420px);
    border: 1.5px solid var(--line);
    border-radius: 4px;
    background:
      linear-gradient(var(--line) 1px, transparent 1px) 0 0 / 24px 24px,
      linear-gradient(90deg, var(--line) 1px, transparent 1px) 0 0 / 24px 24px,
      #fbfaf5;
    overflow: hidden;
  }
  .stage svg {
    display: block;
  }
  .legend {
    position: absolute;
    left: 8px;
    bottom: 6px;
    margin: 0;
    padding: 1px 8px;
    border: 1px solid var(--ink);
    border-radius: 3px;
    background: #fbfaf5;
    font-family: var(--mono);
    font-size: 0.75rem;
  }
  .glyph {
    font-size: 1rem;
    line-height: 1;
  }
  .hint {
    text-align: center;
    margin: 6px 0 0;
  }
</style>
