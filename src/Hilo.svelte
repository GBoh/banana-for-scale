<!--
  The higher/lower variant (D30–D34, BFS Playtest 2): one measurement a day in bananas, up to 5
  guesses, an arrow and a tier after each, a 0–15 area score. Its own page, saved separately from
  the five-round mode.
-->
<script lang="ts">
  import { clearDay, copyText, loadGuesses, resolveVariant, saveGuesses } from './lib/client/storage'
  import {
    HILO_DAYS,
    MAX_GUESSES,
    TIER_CELLS,
    TIER_NAMES,
    TIER_WINDOWS,
    areaScore,
    bestTierOf,
    cellsOf,
    closestOf,
    directionOf,
    feedbackLine,
    findingLine,
    hiloAnswer,
    hiloRawResults,
    hiloShareText,
    isOver,
    tierOf,
  } from './lib/domain/hilo'
  import { describeMiss, formatFinding, parseGuess } from './lib/domain/measure'
  import { UNITS } from './lib/domain/units'
  import { BUREAU_LINE, measurementNo, questionOf, subjectOf } from './lib/domain/voice'
  import Lineup from './lib/Lineup.svelte'
  import Reveal from './lib/Reveal.svelte'

  const variant = resolveVariant()
  const banana = UNITS.banana

  let screen = $state<'home' | 'play' | 'results'>('home')
  let dayIndex = $state(0)
  let guesses = $state<number[]>([])
  let input = $state('')
  let error = $state('')
  let revealDone = $state(false)
  let copied = $state('')
  let saved = $state(HILO_DAYS.map((_, i) => loadGuesses(i, 'hilo')))

  const round = $derived(HILO_DAYS[dayIndex])
  const answer = $derived(hiloAnswer(dayIndex))
  const last = $derived(guesses.at(-1))

  const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
  const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 3 })
  const arrow = (g: number, a: number) =>
    ({ higher: '⬆️ Higher', lower: '⬇️ Lower', exact: '🎯 Exact' })[directionOf(g, a)]

  function openDay(i: number) {
    dayIndex = i
    guesses = loadGuesses(i, 'hilo')
    copied = ''
    input = ''
    error = ''
    revealDone = false
    screen = isOver(guesses, hiloAnswer(i)) ? 'results' : 'play'
  }

  function goHome() {
    saved = HILO_DAYS.map((_, i) => loadGuesses(i, 'hilo'))
    screen = 'home'
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const guess = parseGuess(input)
    if (guess === null) {
      error = 'The Bureau requires a positive number.'
      return
    }
    // Saved before any feedback is shown, so a reload can't take a guess back.
    guesses = [...guesses, guess]
    saveGuesses(dayIndex, guesses, 'hilo')
    error = ''
    input = ''
    if (isOver(guesses, answer)) {
      revealDone = false
      screen = 'results'
    }
  }

  async function share() {
    const text = hiloShareText(dayIndex, guesses, location.origin + location.pathname)
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ text })
        return
      } catch {
        // Cancelled or unsupported: fall back to copying.
      }
    }
    copied = (await copyText(text)) ? 'Results copied.' : 'Copy failed.'
  }

  async function copyRaw() {
    copied = (await copyText(hiloRawResults(dayIndex, guesses, variant)))
      ? 'Raw results copied. Send them to the Bureau.'
      : 'Copy failed.'
  }

  function eraseDay() {
    if (!confirm(`Erase your estimates for Measurement #${measurementNo(dayIndex)}?`)) return
    clearDay(dayIndex, 'hilo')
    openDay(dayIndex)
  }

  const focus = (node: HTMLInputElement) => node.focus()
</script>

{#if screen === 'home'}
  <header class="home-head">
    <p class="label">International Bureau of Bananas · Higher or lower</p>
    <h1>Banana for Scale</h1>
    <p class="lede">
      The Bureau requires one measurement a day, in bananas. You have {MAX_GUESSES} estimates. After
      each, the Bureau says higher or lower, and how close you are.
    </p>
  </header>

  <p class="switch"><a href="./index.html">← Five-round mode</a></p>

  <ul class="tiers" aria-label="Tiers">
    {#each [1, 2, 3] as const as t}
      <li><span>{TIER_CELLS[t]}</span> {TIER_NAMES[t]} <span class="window">{TIER_WINDOWS[t]}</span></li>
    {/each}
  </ul>

  <ul class="days">
    {#each HILO_DAYS as _, i}
      {@const g = saved[i]}
      {@const a = hiloAnswer(i)}
      <li>
        <button class="secondary day" onclick={() => openDay(i)}>
          <span>Measurement #{measurementNo(i)}</span>
          <span class="status">
            {#if isOver(g, a)}
              {cellsOf(g, a)} {areaScore(g, a)}/15
            {:else if g.length > 0}
              Estimate {g.length + 1} of {MAX_GUESSES}
            {:else}
              Not started
            {/if}
          </span>
        </button>
      </li>
    {/each}
  </ul>

  <p class="label foot">Proof of concept · higher/lower · build {variant.toUpperCase()}</p>
{:else if screen === 'play'}
  <nav class="top">
    <button class="link" onclick={goHome}>← All measurements</button>
    <span class="dots" aria-label="Estimate {guesses.length + 1} of {MAX_GUESSES}">
      {#each { length: MAX_GUESSES } as _, i}
        <span class:done={i < guesses.length} class:now={i === guesses.length}></span>
      {/each}
    </span>
  </nav>

  <section class="card">
    <p class="label">Measurement request {measurementNo(dayIndex)}</p>
    <p class="bureau">{BUREAU_LINE}</p>
    <Lineup {round} />
    <h2 class="request">{questionOf(round)}</h2>
    <p class="convention"><span class="label">Bureau convention</span> {capital(round.target.convention)}.</p>
    {#if variant === 'b'}
      <p class="spec">A {banana.name} is {banana.ref}.</p>
    {/if}
  </section>

  {#if guesses.length > 0}
    <ol class="history" aria-label="Your estimates">
      {#each guesses as g, i}
        {@const t = tierOf(g, answer)}
        <li>
          <span class="n">{i + 1}</span>
          <span class="g">{fmt(g)}</span>
          <span class="dir">{arrow(g, answer)}</span>
          <span class="tier t{t}">{TIER_CELLS[t]} {t ? TIER_NAMES[t] : '—'}</span>
        </li>
      {/each}
    </ol>
    {#if last !== undefined}
      <p class="status-line" class:good={tierOf(last, answer) >= 1} role="status">{feedbackLine(last, answer)}</p>
    {/if}
  {/if}

  <form class="answer" onsubmit={submit} novalidate>
    <label class="label" for="guess">
      Estimate {guesses.length + 1} of {MAX_GUESSES}
    </label>
    <div class="field">
      <input id="guess" use:focus bind:value={input} type="text" inputmode="decimal"
        autocomplete="off" placeholder="0" aria-describedby="guess-unit" />
      <span id="guess-unit">{banana.short}</span>
    </div>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    <button type="submit" disabled={!input.trim()}>Submit estimate</button>
  </form>
{:else}
  {@const best = bestTierOf(guesses, answer)}
  {@const closest = closestOf(guesses, answer)}
  <nav class="top">
    <button class="link" onclick={goHome}>← All measurements</button>
  </nav>
  <section class="card">
    <p class="label">IBB Measurement Report No. {measurementNo(dayIndex)}</p>
    <h2>{subjectOf(round.target.name)}, {round.target.measure}</h2>
    <p class="convention">{round.target.convention}</p>

    <Reveal {round} guess={closest} ondone={() => (revealDone = true)} />

    {#if revealDone}
      <p class="total"><strong>{areaScore(guesses, answer)}</strong>/15 &nbsp; <span class="cells">{cellsOf(guesses, answer)}</span></p>
      <h2>{TIER_NAMES[best]}</h2>
      <p class="status-line" class:good={best >= 1}>{findingLine(dayIndex, best, guesses.length)}</p>

      <dl class="report">
        <dt>Finding</dt>
        <dd><strong>{formatFinding(answer)} {banana.namePlural}</strong></dd>
        <dt>Reference values</dt>
        <dd>{subjectOf(round.target.name)}: {round.target.ref}. {banana.name}: {banana.ref}.</dd>
      </dl>

      <ol class="history final" aria-label="Your estimates">
        {#each guesses as g, i}
          {@const t = tierOf(g, answer)}
          <li>
            <span class="n">{i + 1}</span>
            <span class="g">{fmt(g)}</span>
            <span class="dir">{describeMiss(g, answer)}</span>
            <span class="tier t{t}">{TIER_CELLS[t]} {t ? TIER_NAMES[t] : '—'}</span>
          </li>
        {/each}
      </ol>
    {/if}
  </section>

  {#if revealDone}
    <div class="actions">
      <button onclick={share}>Share</button>
      <button class="secondary" onclick={copyRaw}>Copy raw results</button>
      {#if copied}<p class="copied" role="status">{copied}</p>{/if}
      <button class="link" onclick={eraseDay}>Erase this day and play again</button>
    </div>
  {/if}
{/if}

<style>
  .home-head h1 {
    font-size: 2.4rem;
    margin: 4px 0 12px;
  }
  .lede {
    margin: 0 0 16px;
    color: var(--ink-soft);
  }
  .tiers {
    list-style: none;
    padding: 0;
    margin: 0 0 20px;
    display: grid;
    gap: 4px;
    font-size: 0.95rem;
  }
  .window {
    font-family: var(--mono);
    color: var(--ink-soft);
  }
  .days {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 10px;
  }
  .day {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: var(--mono);
  }
  .status {
    font-weight: 400;
    color: var(--ink-soft);
  }
  .lede {
    margin-bottom: 12px;
  }
  .switch {
    margin: 0 0 16px;
  }
  .switch a {
    color: var(--ink-soft);
  }
  .foot {
    margin-top: 32px;
    text-align: center;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .dots {
    display: flex;
    gap: 6px;
  }
  .dots span {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 1.5px solid var(--ink);
  }
  .dots .done {
    background: var(--ink);
  }
  .dots .now {
    background: var(--banana);
  }
  .bureau {
    margin: 4px 0 0;
    font-style: italic;
  }
  .request {
    font-size: 1.25rem;
    font-weight: 600;
    margin-top: 14px;
  }
  .convention {
    margin: 2px 0 0;
    color: var(--ink-soft);
    font-size: 0.9rem;
  }
  .spec {
    margin: 12px 0 0;
    font-family: var(--mono);
    font-size: 0.9rem;
    color: var(--ink-soft);
  }
  .history {
    list-style: none;
    padding: 0;
    margin: 16px 0 0;
    display: grid;
    gap: 6px;
  }
  .history li {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr) auto auto;
    gap: 10px;
    align-items: center;
    padding: 8px 10px;
    border: 1.5px solid var(--line);
    border-radius: 4px;
    background: #fbfaf5;
  }
  .history .n {
    font-family: var(--mono);
    color: var(--ink-soft);
  }
  .history .g {
    font-family: var(--mono);
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .history .dir {
    font-size: 0.9rem;
    white-space: nowrap;
  }
  .tier {
    font-size: 0.85rem;
    white-space: nowrap;
    color: var(--ink-soft);
  }
  .tier.t1,
  .tier.t2,
  .tier.t3 {
    color: var(--ink);
    font-weight: 600;
  }
  .history.final li {
    background: transparent;
  }
  .status-line {
    margin: 14px 0 0;
    padding: 10px 12px;
    border-left: 4px solid var(--bad);
    background: rgba(163, 58, 42, 0.06);
    font-style: italic;
  }
  .status-line.good {
    border-color: var(--good);
    background: rgba(42, 122, 63, 0.06);
  }
  .answer {
    margin-top: 20px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
  .field {
    display: flex;
    align-items: baseline;
    gap: 10px;
    border-bottom: 2px solid var(--ink);
  }
  .field input {
    flex: 1;
    min-width: 0;
    width: 100%;
    font: inherit;
    font-family: var(--mono);
    font-size: 2rem;
    font-weight: 700;
    border: none;
    background: transparent;
    color: var(--ink);
    padding: 4px 0;
    outline: none;
  }
  .field span {
    color: var(--ink-soft);
    white-space: nowrap;
  }
  .error {
    margin: 0;
    color: var(--bad);
  }
  .total {
    font-family: var(--mono);
    font-size: 1.3rem;
    margin: 16px 0 4px;
  }
  .total strong {
    font-size: 3rem;
  }
  .cells {
    font-size: 1.4rem;
  }
  .report {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 6px 12px;
    margin: 14px 0 0;
    font-size: 0.95rem;
  }
  .report dt {
    font-family: var(--mono);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--ink-soft);
    padding-top: 3px;
  }
  .report dd {
    margin: 0;
  }
  .actions {
    display: grid;
    gap: 10px;
    margin-top: 16px;
  }
  .copied {
    margin: 0;
    text-align: center;
    color: var(--good);
  }
</style>
