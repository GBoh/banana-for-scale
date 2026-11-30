<!--
  Sort It: six cards, smallest at the top. Tap two cards to swap them, then check the order. The
  Bureau says how many are in the right place, never which. Every past try stays visible, because
  the puzzle is reading what each swap changed. Sizes stay hidden until the day is over.
-->
<script lang="ts">
  import { flip } from 'svelte/animate'
  import { clearDay, copyText, loadGuesses, loadSystem, saveGuesses } from './lib/client/storage'
  import { bananasOf, capital, fmtBananas } from './lib/domain/compare'
  import type { Target } from './lib/domain/days'
  import { lengthIn } from './lib/domain/length'
  import {
    SORT_CARDS,
    SORT_DAYS,
    SORT_TRIES,
    isRepeat,
    playSort,
    sortLine,
    sortRawResults,
    sortScoreText,
    sortShareText,
    swap,
    triesOf,
  } from './lib/domain/sortit'
  import { measurementNo, subjectOf } from './lib/domain/voice'

  const MODE = 'sortit'
  const system = loadSystem()

  let screen = $state<'home' | 'play'>('home')
  let dayIndex = $state(0)
  let tries = $state<number[][]>([])
  let arrangement = $state<number[]>([])
  let selected = $state<number | null>(null)
  let message = $state('')
  let copied = $state('')
  let saved = $state(SORT_DAYS.map((_, i) => triesOf(loadGuesses(i, MODE))))

  const day = $derived(SORT_DAYS[dayIndex])
  const s = $derived(playSort(tries))
  const lastCount = $derived(s.counts.at(-1))
  const unchanged = $derived(tries.length > 0 && isRepeat(tries, arrangement))

  /** "the main span of the Golden Gate Bridge" → "Golden Gate Bridge span", for the history chips */
  const shortName = (t: Target) => subjectOf(t.name).replace(/^Main span of the (.+)$/, '$1 span')

  function openDay(i: number) {
    dayIndex = i
    tries = triesOf(loadGuesses(i, MODE))
    arrangement = [...(tries.at(-1) ?? SORT_DAYS[i].start)]
    selected = null
    message = ''
    copied = ''
    screen = 'play'
  }

  function goHome() {
    saved = SORT_DAYS.map((_, i) => triesOf(loadGuesses(i, MODE)))
    screen = 'home'
  }

  function tap(slot: number) {
    message = ''
    if (selected === null) selected = slot
    else if (selected === slot) selected = null
    else {
      arrangement = swap(arrangement, selected, slot)
      selected = null
    }
  }

  function check() {
    if (isRepeat(tries, arrangement)) {
      message = 'You have already checked this order. Swap something first.'
      return
    }
    tries = [...tries, [...arrangement]]
    selected = null
    saveGuesses(dayIndex, tries.flat(), MODE)
  }

  async function share() {
    const text = sortShareText(dayIndex, s, location.origin + location.pathname)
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
    copied = (await copyText(sortRawResults(dayIndex, day, s))) ? 'Raw results copied.' : 'Could not copy.'
  }

  function eraseDay() {
    if (!confirm(`Erase Sort It #${measurementNo(dayIndex)}?`)) return
    clearDay(dayIndex, MODE)
    openDay(dayIndex)
  }
</script>

{#if screen === 'home'}
  <header class="home-head">
    <p class="label">International Bureau of Bananas</p>
    <h1>Sort It</h1>
    <p class="lede">Six things, smallest to biggest. The Bureau will only say how many you have right.</p>
  </header>
  <ol class="how">
    <li>Tap two cards to swap them. Put the smallest at the top, the biggest at the bottom.</li>
    <li>Check your order: the Bureau says how many cards are in the right place, but not which.</li>
    <li>You have {SORT_TRIES} tries. Every try stays on screen, so use what each swap changed.</li>
  </ol>
  <p class="switch"><a href="./index.html">← All games</a></p>

  <ul class="days">
    {#each SORT_DAYS as _, i}
      {@const st = playSort(saved[i])}
      <li>
        <button class="secondary day" onclick={() => openDay(i)}>
          <span>Sort It #{measurementNo(i)}</span>
          <span class="status">
            {#if st.over}
              {st.counts.join('→')} {st.solved ? '✅' : '❌'}
            {:else if st.tries.length > 0}
              Try {st.tries.length + 1} of {SORT_TRIES}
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
    <button class="link" onclick={goHome}>← All days</button>
    <span class="dots" aria-label="Try {Math.min(s.tries.length + 1, SORT_TRIES)} of {SORT_TRIES}">
      {#each { length: SORT_TRIES } as _, i}
        <span class:done={i < s.tries.length} class:now={!s.over && i === s.tries.length}></span>
      {/each}
    </span>
  </nav>

  {#if !s.over}
    <p class="label">Sort It #{measurementNo(dayIndex)} · try {s.tries.length + 1} of {SORT_TRIES}</p>
    {#if lastCount !== undefined}
      <p class="count" role="status">
        Last check: <strong>{lastCount} of {SORT_CARDS}</strong> in the right place.
      </p>
    {:else}
      <p class="hint">Tap two cards to swap them, then check your order.</p>
    {/if}

    <p class="end label">▲ Smallest</p>
    <ol class="board" aria-label="Your order, smallest first">
      {#each arrangement as c, slot (c)}
        {@const t = day.cards[c]}
        <li animate:flip={{ duration: 220 }}>
          <button class="tile secondary" class:picked={selected === slot} aria-pressed={selected === slot}
            onclick={() => tap(slot)}>
            <span class="n">{slot + 1}</span>
            <span class="what">
              <span><strong>{subjectOf(t.name)}</strong> <span class="meta">· {t.measure}</span></span>
              {#if selected === slot}<span class="meta">{capital(t.descriptor)}</span>{/if}
            </span>
          </button>
        </li>
      {/each}
    </ol>
    <p class="end label">▼ Biggest</p>

    {#if message}<p class="verdict bad" role="alert">{message}</p>{/if}
    <button class="next" onclick={check} disabled={unchanged}>
      Check order ({s.tries.length + 1} of {SORT_TRIES})
    </button>
  {:else}
    <section class="card">
      <p class="label">IBB filing · Sort It #{measurementNo(dayIndex)}</p>
      <p class="score">{sortScoreText(s)}</p>
      <p class="cells">{s.counts.join(' → ')} {s.solved ? '✅' : '❌'}</p>
      <p class="finding">{sortLine(s)}</p>

      <p class="label truth-head">The true order, in bananas</p>
      <ol class="truth">
        {#each day.cards as t, i}
          {@const ok = s.tries.at(-1)?.[i] === i}
          <li class:good={ok} class:bad={!ok}>
            <span class="n">{i + 1}</span>
            <span class="what">
              <strong>{subjectOf(t.name)}</strong>
              <span class="meta">{t.measure} · {lengthIn(t.ref, t.inches, system)}</span>
            </span>
            <span class="bn">{fmtBananas(bananasOf(t))} 🍌</span>
          </li>
        {/each}
      </ol>
      {#if !s.solved}
        <p class="sub">Green: in the right place on your last try.</p>
      {/if}
    </section>
    <div class="actions">
      <button onclick={share}>Share</button>
      <button class="secondary" onclick={copyRaw}>Copy raw results</button>
      {#if copied}<p class="copied" role="status">{copied}</p>{/if}
      <button class="link" onclick={eraseDay}>Erase this day and play again</button>
    </div>
  {/if}

  {#if s.tries.length > 0}
    <section class="history" aria-label="Your tries">
      <p class="label">Your tries, smallest first</p>
      <ol>
        {#each s.tries as t, i}
          <li>
            <span class="try-n">{i + 1}</span>
            <span class="chips">
              {#each t as c, slot}
                <span class="chip">{shortName(day.cards[c])}</span>{#if slot < SORT_CARDS - 1}<span class="lt">‹</span>{/if}
              {/each}
            </span>
            <span class="try-count" class:solved={s.counts[i] === SORT_CARDS}>{s.counts[i]}/{SORT_CARDS}</span>
          </li>
        {/each}
      </ol>
    </section>
  {/if}
{/if}

<style>
  .hint {
    margin: 2px 0 10px;
    color: var(--ink-soft);
    font-size: 0.92rem;
  }
  .end {
    margin: 0;
    text-align: center;
  }
  .board {
    list-style: none;
    padding: 0;
    margin: 4px 0;
    display: grid;
    gap: 6px;
  }
  .tile {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: left;
    padding: 6px 12px;
    min-height: 48px;
    font-weight: 400;
    background: #fbfaf5;
    transition: transform 0.1s;
  }
  .tile:hover,
  .tile:focus-visible {
    border-color: var(--banana);
  }
  .tile.picked {
    background: #fff6cc;
    border-color: var(--ink);
    box-shadow: 0 0 0 3px var(--banana);
    transform: translateX(6px);
  }
  .n {
    font-family: var(--mono);
    color: var(--ink-soft);
    width: 1.2em;
    text-align: center;
  }
  .what {
    display: grid;
    min-width: 0;
    flex: 1;
  }
  .meta {
    font-size: 0.82rem;
    color: var(--ink-soft);
  }
  .count {
    margin: 2px 0 10px;
    font-size: 1.05rem;
  }
  .history {
    margin-top: 20px;
  }
  .history ol {
    list-style: none;
    padding: 0;
    margin: 6px 0 0;
    display: grid;
    gap: 6px;
  }
  .history li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border: 1.5px solid var(--line);
    border-radius: 4px;
    background: #fbfaf5;
  }
  .try-n {
    font-family: var(--mono);
    color: var(--ink-soft);
  }
  .chips {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 4px;
    font-size: 0.78rem;
    line-height: 1.3;
  }
  .lt {
    color: var(--ink-soft);
  }
  .try-count {
    font-family: var(--mono);
    font-weight: 700;
    font-size: 1.05rem;
  }
  .try-count.solved {
    color: var(--good);
  }
  .truth-head {
    margin: 16px 0 0;
  }
  .truth {
    list-style: none;
    padding: 0;
    margin: 6px 0 0;
    display: grid;
    gap: 6px;
  }
  .truth li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border: 1.5px solid var(--line);
    border-radius: 4px;
  }
  .truth li.good {
    border-color: var(--good);
  }
  .truth li.bad {
    border-color: var(--bad);
  }
</style>
