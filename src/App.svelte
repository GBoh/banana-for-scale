<!--
  Five measurements, one estimate each, scored on the log curve. Two modes share this screen:
  'classic' plays five targets in five different units; 'chain' makes each target the next round's
  unit (bananas into Robert Wadlow, Wadlows into Sue the T. rex, …), and decimals are expected.
-->
<script lang="ts">
  import { clearDay, copyText, loadGuesses, loadSystem, resolveVariant, saveGuesses } from './lib/client/storage'
  import { CHAIN_DAYS, chainInBananas, chainPath } from './lib/domain/chain'
  import { DAYS } from './lib/domain/days'
  import { referenceText } from './lib/domain/length'
  import { answerOf, describeMiss, formatFinding, parseGuess } from './lib/domain/measure'
  import { arrowOf, bandOf, ratingOf, scoreOf } from './lib/domain/scoring'
  import { rawResults, shareText, totalOf } from './lib/domain/share'
  import { UNITS, unitOf } from './lib/domain/units'
  import { BUREAU_LINE, measurementNo, questionOf, statusLine, subjectOf } from './lib/domain/voice'
import Lineup from './lib/Lineup.svelte'
  import Reveal from './lib/Reveal.svelte'

  let { mode = 'classic' }: { mode?: 'classic' | 'chain' } = $props()
  // The mode is fixed for the page (set by its entry script), so reading it once is intended.
  // svelte-ignore state_referenced_locally
  const chain = mode === 'chain'
  const days = chain ? CHAIN_DAYS : DAYS
  const store = chain ? 'chain' : 'day'
  const title = chain ? 'The Chain' : 'Measurement'

  const variant = resolveVariant()
  // D48: the unit choice made on the daily banana game; these modes have no toggle of their own.
  const system = loadSystem()

  let screen = $state<'home' | 'play' | 'results'>('home')
  let dayIndex = $state(0)
  let guesses = $state<number[]>([])
  let phase = $state<'request' | 'finding'>('request')
  let input = $state('')
  let error = $state('')
  let revealDone = $state(false)
  let copied = $state('')
  let saved = $state(days.map((_, i) => loadGuesses(i, store)))

  const day = $derived(days[dayIndex])
  const roundIndex = $derived(phase === 'request' ? guesses.length : guesses.length - 1)
  const round = $derived(day[Math.min(roundIndex, 4)])
  const unit = $derived(unitOf(round))
  const answer = $derived(answerOf(round))
  const requestNo = $derived(`${measurementNo(dayIndex)}-${roundIndex + 1}`)

  const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
  const bananas = (band: number) => '🍌'.repeat(band) + '⬜'.repeat(5 - band)

  function openDay(i: number) {
    dayIndex = i
    guesses = loadGuesses(i, store)
    copied = ''
    if (guesses.length >= 5) {
      screen = 'results'
    } else {
      screen = 'play'
      phase = 'request'
      input = ''
      error = ''
    }
  }

  function goHome() {
    saved = days.map((_, i) => loadGuesses(i, store))
    screen = 'home'
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const guess = parseGuess(input)
    if (guess === null) {
      error = 'The Bureau requires a positive number.'
      return
    }
    // Saved before the finding is shown, so a reload can't undo a locked-in guess.
    guesses = [...guesses, guess]
    saveGuesses(dayIndex, guesses, store)
    error = ''
    revealDone = false
    phase = 'finding'
  }

  function next() {
    if (guesses.length >= 5) {
      screen = 'results'
      copied = ''
    } else {
      input = ''
      phase = 'request'
    }
  }

  async function share() {
    const text = shareText(dayIndex, day, guesses, location.origin + location.pathname, title)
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
    copied = (await copyText(rawResults(dayIndex, day, guesses, variant, chain ? 'chain' : 'five-round')))
      ? 'Raw results copied. Send them to the Bureau.'
      : 'Copy failed.'
  }

  function eraseDay() {
    if (!confirm(`Erase your estimates for ${title} #${measurementNo(dayIndex)}?`)) return
    clearDay(dayIndex, store)
    openDay(dayIndex)
  }

  const focus = (node: HTMLInputElement) => node.focus()
</script>

{#if screen === 'home'}
  <header class="home-head">
    <p class="label">International Bureau of Bananas</p>
    <h1>Banana for Scale</h1>
    {#if chain}
      <p class="lede">
        The Bureau requires a chain of five measurements. The first is in bananas; after that, each
        thing you measure becomes the next unit. Decimals are welcome. Estimates are final.
      </p>
    {:else}
      <p class="lede">
        The Bureau requires five measurements a day, in its Official Units. Estimates are final. The
        metric system is noted, not recognized.
      </p>
    {/if}
  </header>

  <p class="switch"><a href="./index.html">← All games</a></p>

  <ul class="days">
    {#each days as _, i}
      {@const g = saved[i]}
      {#if !chain && i % 7 === 0}
        <li class="label set">Set {i / 7 + 1}</li>
      {/if}
      <li>
        <button class="secondary day" onclick={() => openDay(i)}>
          <span>{title} #{measurementNo(i)}</span>
          <span class="status">
            {#if g.length >= 5}
              {totalOf(days[i], g)}/500
            {:else if g.length > 0}
              Request {g.length + 1} of 5
            {:else}
              Not started
            {/if}
          </span>
        </button>
      </li>
    {/each}
  </ul>

  <p class="label foot">Proof of concept · build {variant.toUpperCase()}</p>
{:else if screen === 'play'}
  <nav class="top">
    <button class="link" onclick={goHome}>← All measurements</button>
    <span class="dots" aria-label="Request {roundIndex + 1} of 5">
      {#each day as _, i}
        <span class:done={i < guesses.length} class:now={i === roundIndex}></span>
      {/each}
    </span>
  </nav>

  {#if phase === 'request'}
    <section class="card">
      <p class="label">Measurement request {requestNo}</p>
      <p class="bureau">{BUREAU_LINE}</p>
      {#if chain && roundIndex > 0}
        <p class="chain-note">
          <span class="label">New unit</span> {capital(unit.shortSingular)}, which you just measured:
          {formatFinding(answerOf(day[roundIndex - 1]))} {unitOf(day[roundIndex - 1]).short}.
        </p>
      {/if}
      <Lineup {round} />
      <h2 class="request">{questionOf(round)}</h2>
      <p class="convention"><span class="label">Bureau convention</span> {capital(round.target.convention)}.</p>
      {#if variant === 'b'}
        <p class="spec">A {unit.name} is {referenceText(unit, system)}.</p>
      {/if}
    </section>

    <form class="answer" onsubmit={submit} novalidate>
      <label class="label" for="guess">Your estimate</label>
      <div class="field">
        <input id="guess" use:focus bind:value={input} type="text" inputmode="decimal"
          autocomplete="off" placeholder="0" aria-describedby="guess-unit" />
        <span id="guess-unit">{unit.short}</span>
      </div>
      {#if error}<p class="error" role="alert">{error}</p>{/if}
      <button type="submit" disabled={!input.trim()}>Lock it in</button>
    </form>
  {:else}
    {@const guess = guesses[roundIndex]}
    {@const band = bandOf(guess, answer)}
    <section class="card">
      <p class="label">IBB Measurement Report No. {requestNo}</p>
      <h2>{subjectOf(round.target.name)}, {round.target.measure}</h2>
      <p class="convention">{round.target.convention}</p>

      {#key roundIndex}
        <Reveal {round} {guess} ondone={() => (revealDone = true)} />
      {/key}

      {#if revealDone}
        <dl class="report">
          <dt>Finding</dt>
          <dd><strong>{formatFinding(answer)} {unit.namePlural}</strong></dd>
          <dt>Your estimate</dt>
          <dd>{guess.toLocaleString('en-US')} ({describeMiss(guess, answer)}) {arrowOf(guess, answer)}</dd>
          <dt>Score</dt>
          <dd>{scoreOf(guess, answer)} &nbsp; {bananas(band)}</dd>
          <dt>Reference values</dt>
          <dd>{subjectOf(round.target.name)}: {referenceText(round.target, system)}. {unit.name}: {referenceText(unit, system)}.</dd>
        </dl>
        <p class="status-line" class:good={band >= 3}>
          {statusLine(band, formatFinding(Math.abs(guess - answer)), unit.short)}
        </p>
      {/if}
    </section>
    <button class="wide" disabled={!revealDone} onclick={next}>
      {guesses.length >= 5 ? 'Receive the official finding' : 'Next request'}
    </button>
  {/if}
{:else}
  {@const total = totalOf(day, guesses)}
  <nav class="top">
    <button class="link" onclick={goHome}>← All measurements</button>
  </nav>
  <section class="card results">
    <p class="label">IBB official finding · {title} #{measurementNo(dayIndex)}</p>
    <p class="total"><strong>{total}</strong>/500</p>
    <h2>{ratingOf(total)}</h2>
    {#if chain}
      <p class="chain-path">{chainPath(dayIndex)}</p>
      <p class="punchline">
        So {day[day.length - 1].target.name} is <strong>{formatFinding(chainInBananas(day))} bananas</strong>.
      </p>
    {/if}
    <p class="stats">
      Bullseyes: {guesses.filter((g, i) => bandOf(g, answerOf(day[i])) === 5).length} ·
      Scored 90+: {guesses.filter((g, i) => bandOf(g, answerOf(day[i])) >= 4).length}
    </p>

    <ol class="grid">
      {#each guesses as g, i}
        {@const r = day[i]}
        {@const a = answerOf(r)}
        <li>
          <span class="row">{bananas(bandOf(g, a))} {arrowOf(g, a)}</span>
          <span class="detail">
            {subjectOf(r.target.name)}: <strong>{formatFinding(a)}</strong> {unitOf(r).short}.
            You said {g.toLocaleString('en-US')}. Score {scoreOf(g, a)}.
          </span>
          {#if chain && i > 0}
            <!-- The same row back in bananas: the target, and the estimate times the unit's true size -->
            <span class="detail in-bananas">
              🍌 In bananas: <strong>{formatFinding(r.target.inches / UNITS.banana.inches)}</strong>.
              Your estimate: {formatFinding((g * unitOf(r).inches) / UNITS.banana.inches)}.
            </span>
          {/if}
        </li>
      {/each}
    </ol>
  </section>

  <div class="actions">
    <button onclick={share}>Share</button>
    <button class="secondary" onclick={copyRaw}>Copy raw results</button>
    {#if copied}<p class="copied" role="status">{copied}</p>{/if}
    <button class="link" onclick={eraseDay}>Erase this day and play again</button>
  </div>
{/if}

<style>
  .home-head h1 {
    font-size: 2.4rem;
    margin: 4px 0 12px;
  }
  .lede {
    margin: 0 0 24px;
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
  .set {
    margin-top: 10px;
  }
  .set:first-child {
    margin-top: 0;
  }
  .lede {
    margin-bottom: 12px;
  }
  .switch {
    margin: 0 0 20px;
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
  .spec {
    margin: 12px 0 0;
    font-family: var(--mono);
    font-size: 0.9rem;
    color: var(--ink-soft);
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
  .convention {
    margin: 2px 0 0;
    color: var(--ink-soft);
    font-size: 0.9rem;
  }
  .report {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 6px 12px;
    margin: 12px 0 0;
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
  .wide {
    width: 100%;
    margin-top: 16px;
  }
  .results .total {
    font-family: var(--mono);
    font-size: 1.3rem;
    margin: 8px 0 0;
  }
  .results .total strong {
    font-size: 3rem;
  }
  .chain-note {
    margin: 8px 0 0;
    font-size: 0.9rem;
  }
  .chain-path {
    margin: 10px 0 0;
    font-family: var(--mono);
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  .punchline {
    margin: 6px 0 0;
  }
  .in-bananas {
    color: var(--ink);
  }
  .stats {
    color: var(--ink-soft);
    margin: 6px 0 0;
  }
  .grid {
    list-style: none;
    padding: 0;
    margin: 16px 0 0;
    display: grid;
    gap: 12px;
  }
  .grid li {
    display: grid;
    gap: 2px;
  }
  .row {
    font-size: 1.3rem;
  }
  .detail {
    font-size: 0.85rem;
    color: var(--ink-soft);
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
