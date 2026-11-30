<!--
  The Lineup: place each dealt card on the size line. The line is drawn biggest at the top, the
  banana at the bottom, with a "place here" slot in every gap. Every card on the line shows its size
  in bananas, so the line itself is the clue for the next card.
-->
<script lang="ts">
  import { clearDay, copyText, loadGuesses, loadSystem, saveGuesses } from './lib/client/storage'
  import { bananasOf, capital, fmtBananas } from './lib/domain/compare'
  import type { Target } from './lib/domain/days'
  import { lengthIn } from './lib/domain/length'
  import {
    LINEUP_CARDS,
    LINEUP_DAYS,
    lineupCells,
    lineupLine,
    lineupRawResults,
    lineupShareText,
    playLineup,
  } from './lib/domain/lineup'
  import { UNITS } from './lib/domain/units'
  import { measurementNo, subjectOf } from './lib/domain/voice'

  const MODE = 'lineup'
  const system = loadSystem()

  let screen = $state<'home' | 'play'>('home')
  let dayIndex = $state(0)
  let gaps = $state<number[]>([])
  let copied = $state('')
  let saved = $state(LINEUP_DAYS.map((_, i) => loadGuesses(i, MODE)))

  const day = $derived(LINEUP_DAYS[dayIndex])
  const s = $derived(playLineup(day, gaps))
  const last = $derived(s.placements.at(-1))
  /** Gaps from the top of the drawing down: the biggest gap first, 0 (just above the banana) last */
  const gapsTopDown = $derived(Array.from({ length: s.line.length + 1 }, (_, i) => s.line.length - i))

  const sizeOf = (t: Target) => lengthIn(t.ref, t.inches, system)

  function openDay(i: number) {
    dayIndex = i
    gaps = loadGuesses(i, MODE)
    copied = ''
    screen = 'play'
  }

  function goHome() {
    saved = LINEUP_DAYS.map((_, i) => loadGuesses(i, MODE))
    screen = 'home'
  }

  function place(gap: number) {
    gaps = [...gaps, gap]
    saveGuesses(dayIndex, gaps, MODE)
  }

  async function share() {
    const text = lineupShareText(dayIndex, s, location.origin + location.pathname)
    if (navigator.share) {
      try {
        await navigator.share({ text })
        return
      } catch {
        // Cancelled or unavailable: fall through to copying.
      }
    }
    copied = (await copyText(text)) ? 'Copied to clipboard.' : 'Could not copy.'
  }

  async function copyRaw() {
    copied = (await copyText(lineupRawResults(dayIndex, day, s))) ? 'Raw results copied.' : 'Could not copy.'
  }

  function eraseDay() {
    if (!confirm(`Erase The Lineup #${measurementNo(dayIndex)}?`)) return
    clearDay(dayIndex, MODE)
    openDay(dayIndex)
  }
</script>

{#if screen === 'home'}
  <header class="home-head">
    <p class="label">International Bureau of Bananas</p>
    <h1>The Lineup</h1>
    <p class="lede">The Bureau has eight things to file by size. A banana is already on the line.</p>
  </header>
  <ol class="how">
    <li>A card is dealt. Tap the slot on the line where it belongs.</li>
    <li>Right turns green. Wrong turns red, and the card moves to where it belongs.</li>
    <li>Every card on the line shows its size in bananas. Use them.</li>
  </ol>
  <p class="switch"><a href="./index.html">← All games</a></p>

  <ul class="days">
    {#each LINEUP_DAYS as d, i}
      {@const st = playLineup(d, saved[i])}
      <li>
        <button class="secondary day" onclick={() => openDay(i)}>
          <span>The Lineup #{measurementNo(i)}</span>
          <span class="status">
            {#if st.over}
              {lineupCells(st)} {st.score}/{LINEUP_CARDS}
            {:else if saved[i].length > 0}
              Card {saved[i].length + 1} of {LINEUP_CARDS}
            {:else}
              Not started
            {/if}
          </span>
        </button>
      </li>
    {/each}
  </ul>
  <p class="label foot">Proof of concept</p>
{:else}
  <nav class="top">
    <button class="link" onclick={goHome}>← All lineups</button>
    <span class="dots" aria-label="Card {s.placements.length + 1} of {LINEUP_CARDS}">
      {#each day.cards as _, i}
        <span class:done={i < s.placements.length} class:now={i === s.placements.length}></span>
      {/each}
    </span>
  </nav>

  {#if s.next}
    <section class="card dealt" aria-live="polite">
      <p class="label">Card {s.placements.length + 1} of {LINEUP_CARDS} · where does this go?</p>
      <p class="ask">{capital(s.next.measure)} of {s.next.name}</p>
      <p class="sub">{capital(s.next.descriptor)}. {capital(s.next.convention)}.</p>
    </section>
  {:else}
    <section class="card">
      <p class="label">IBB filing · The Lineup #{measurementNo(dayIndex)}</p>
      <p class="score">{s.score}/{LINEUP_CARDS}</p>
      <p class="cells">{lineupCells(s)}</p>
      <p class="finding">{lineupLine(s.score)}</p>
    </section>
  {/if}

  {#if last}
    <p class="verdict" class:good={last.ok} class:bad={!last.ok} role="status">
      {#if last.ok}
        ✓ Right. {subjectOf(last.card.name)} is {fmtBananas(bananasOf(last.card))} bananas.
      {:else}
        ✗ Not quite. {subjectOf(last.card.name)} is {fmtBananas(bananasOf(last.card))} bananas; the Bureau has moved
        it.
      {/if}
    </p>
  {/if}

  <ol class="line" aria-label="The size line, biggest first">
    {#each gapsTopDown as g}
      {#if s.next}
        <li class="slot-row">
          <button class="slot" onclick={() => place(g)} aria-label="Place {subjectOf(s.next.name)} here">
            ＋ Place here
          </button>
        </li>
      {/if}
      {#if g > 0}
        {@const t = s.line[g - 1]}
        {@const p = s.placements.find((x) => x.card === t)}
        <li class="item" class:anchor={t === day.anchor} class:right={p?.ok} class:wrong={p && !p.ok}
          class:fresh={p === last}>
          <span class="mark" aria-hidden="true">{t === day.anchor ? '◆' : p?.ok ? '✓' : '✗'}</span>
          <span class="what">
            <strong>{subjectOf(t.name)}</strong>
            <span class="meta">{t.measure} · {sizeOf(t)}</span>
          </span>
          <span class="bn">{fmtBananas(bananasOf(t))} 🍌</span>
        </li>
      {/if}
    {/each}
    <li class="item banana">
      <span class="mark" aria-hidden="true">🍌</span>
      <span class="what"><strong>Certified Reference Banana</strong><span class="meta">length · {lengthIn(UNITS.banana.ref, UNITS.banana.inches, system)}</span></span>
      <span class="bn">1 🍌</span>
    </li>
  </ol>

  {#if s.over}
    <div class="actions">
      <button onclick={share}>Share</button>
      <button class="secondary" onclick={copyRaw}>Copy raw results</button>
      {#if copied}<p class="copied" role="status">{copied}</p>{/if}
      <button class="link" onclick={eraseDay}>Erase this lineup and play again</button>
    </div>
  {/if}
{/if}

<style>
  .dealt {
    position: sticky;
    top: 0;
    z-index: 1;
    border-color: var(--banana);
    box-shadow: 0 0 0 2px var(--banana), 0 6px 12px rgb(0 0 0 / 0.08);
  }
  .line {
    list-style: none;
    padding: 0;
    margin: 14px 0 0;
    display: grid;
    gap: 4px;
  }
  .slot {
    width: 100%;
    min-height: 36px;
    background: transparent;
    color: var(--ink-soft);
    border: 1.5px dashed var(--line);
    font-weight: 400;
    font-size: 0.9rem;
  }
  .slot:hover,
  .slot:focus-visible {
    border-color: var(--banana);
    background: #fff6cc;
    color: var(--ink);
  }
  .item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border: 1.5px solid var(--ink);
    border-radius: 4px;
    background: #fbfaf5;
  }
  .item.anchor {
    border-style: dashed;
  }
  .item.right {
    border-color: var(--good);
  }
  .item.wrong {
    border-color: var(--bad);
  }
  .item.fresh {
    box-shadow: 0 0 0 2px currentColor;
  }
  .item.right.fresh {
    color: var(--good);
  }
  .item.wrong.fresh {
    color: var(--bad);
  }
  .item.banana {
    background: #fff6cc;
    border-color: var(--banana);
  }
  .mark {
    width: 1.4em;
    text-align: center;
  }
  .right .mark {
    color: var(--good);
  }
  .wrong .mark {
    color: var(--bad);
  }
  .what {
    flex: 1;
    display: grid;
    color: var(--ink);
    min-width: 0;
  }
  .meta {
    font-size: 0.82rem;
    color: var(--ink-soft);
  }
  .item .bn {
    color: var(--ink);
  }
</style>
