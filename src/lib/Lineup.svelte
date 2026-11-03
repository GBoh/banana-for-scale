<!--
  The request picture (D26): the unit and the target side by side on one ground line. Deliberately
  not to scale: each is fitted to its own box, so the player sees what is measured against what
  without being handed the answer. Placeholder art, the same boxes the reveal draws.
-->
<script lang="ts">
  import type { Round } from './domain/days'
  import { UNITS } from './domain/units'
  import { subjectOf } from './domain/voice'

  let { round }: { round: Round } = $props()

  const unit = $derived(UNITS[round.unit])
  const vertical = $derived(round.target.axis === 'y')

  // Tallest each may be drawn, in px. The unit stays smaller so the picture reads as small vs. big.
  const UNIT_MAX = 44
  const TARGET_MAX = 104

  let unitCell = $state(0)
  let targetCell = $state(0)

  // A box one unit along the axis and `thickness` across it, scaled to fit the cell.
  function fit(thickness: number, maxW: number, maxH: number) {
    const [bw, bh] = vertical ? [thickness, 1] : [1, thickness]
    const s = Math.max(0, Math.min(maxW / bw, maxH / bh))
    return { w: bw * s, h: bh * s, along: vertical ? bh * s : bw * s, across: vertical ? bw * s : bh * s }
  }

  const u = $derived(fit(unit.thickness, unitCell, UNIT_MAX))
  const t = $derived(fit(round.target.thickness, targetCell, TARGET_MAX))
  const tagSize = $derived(Math.min(u.across * 0.45, (u.along / unit.tag.length) * 1.4))
  const turn = $derived(vertical ? `rotate(-90 ${u.w / 2} ${u.h / 2})` : '')
  const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
</script>

<figure class="lineup">
  <p class="label scale">Not to scale</p>
  <div class="ground">
    <div class="cell" bind:clientWidth={unitCell}>
      <svg width={u.w} height={u.h} aria-hidden="true">
        {#if unit.id === 'banana'}
          <text x={u.w / 2} y={u.h / 2} font-size={Math.min(u.along, u.across) * 0.95} text-anchor="middle"
            dominant-baseline="central" transform={turn}>🍌</text>
        {:else}
          <rect x="1" y="1" width={Math.max(0, u.w - 2)} height={Math.max(0, u.h - 2)} rx="2" fill="#e3e9f3" stroke="var(--ink)" stroke-width="1.5" />
          {#if tagSize >= 6}
            <text x={u.w / 2} y={u.h / 2} font-size={tagSize} text-anchor="middle" dominant-baseline="central"
              fill="var(--ink)" font-family="var(--mono)" font-weight="700" transform={turn}>{unit.tag}</text>
          {/if}
        {/if}
      </svg>
    </div>
    <div class="cell" bind:clientWidth={targetCell}>
      <svg width={t.w} height={t.h} aria-hidden="true">
        <rect x="1" y="1" width={Math.max(0, t.w - 2)} height={Math.max(0, t.h - 2)} fill="rgba(29,53,87,0.06)" stroke="var(--ink)" stroke-width="2" />
      </svg>
    </div>
  </div>
  <figcaption>
    <span>{capital(unit.shortSingular)}</span>
    <span><strong>{subjectOf(round.target.name)}</strong><br />{capital(round.target.descriptor)}</span>
  </figcaption>
</figure>

<style>
  .lineup {
    margin: 12px 0 0;
  }
  .scale {
    margin: 0 0 6px;
    text-align: right;
    font-size: 0.65rem;
  }
  .ground,
  figcaption {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: 16px;
  }
  .ground {
    align-items: end;
    border-bottom: 2px solid var(--ink);
  }
  .cell {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    min-width: 0;
  }
  .cell svg {
    display: block;
    overflow: visible;
  }
  figcaption {
    margin-top: 6px;
    font-size: 0.85rem;
    line-height: 1.3;
    color: var(--ink-soft);
    text-align: center;
  }
  figcaption strong {
    color: var(--ink);
  }
</style>
