<!--
  The higher/lower game, the homepage (D35–D49, BFS Playtest 3): one measurement a day in whole
  bananas, up to 6 guesses. Before solving, a banana's ripeness gives the direction and distance (D49),
  with a clue after each miss and a range lock on the input; then "Solved" at ±5% and an optional chase for the Golden Peel (±0.5%),
  with no direction given once solved.
-->
<script lang="ts">
  import {
    clearDay,
    copyText,
    loadGuesses,
    loadStopped,
    loadSystem,
    resolveVariant,
    saveGuesses,
    saveStopped,
    saveSystem,
  } from './lib/client/storage'
  import { clueFor, scaleCard } from './lib/domain/clues'
  import {
    HILO_DAYS,
    MAX_GUESSES,
    RIPENESS_LABEL,
    RIPENESS_MEANING,
    cellsOf,
    checkGuess,
    closestOf,
    feedbackLine,
    findingLine,
    findingText,
    fmt,
    hiloAnswer,
    hiloRawResults,
    hiloShareText,
    play,
    rangeText,
    ripenessOf,
    scoreText,
    type Ripeness,
    type RoundState,
  } from './lib/domain/hilo'
  import { referenceText } from './lib/domain/length'
  import { describeMiss } from './lib/domain/measure'
  import { UNITS } from './lib/domain/units'
  import { BUREAU_LINE, measurementNo, questionOf, subjectOf } from './lib/domain/voice'
  import Lineup from './lib/Lineup.svelte'
  import Reveal from './lib/Reveal.svelte'
  import RipeBanana from './lib/RipeBanana.svelte'
  import UnitToggle from './lib/UnitToggle.svelte'

  const MODE = 'hilo-v2'
  const variant = resolveVariant()
  const banana = UNITS.banana

  let screen = $state<'home' | 'play' | 'results'>('home')
  let dayIndex = $state(0)
  let guesses = $state<number[]>([])
  let stopped = $state(false)
  let input = $state('')
  let error = $state('')
  let revealDone = $state(false)
  let copied = $state('')
  let saved = $state(loadAll())
  let system = $state(loadSystem())
  $effect(() => saveSystem(system))

  const round = $derived(HILO_DAYS[dayIndex])
  const answer = $derived(hiloAnswer(dayIndex))
  const rs = $derived(play(guesses, answer))
  const card = $derived(scaleCard(answer, round.target.name, system))
  const last = $derived(rs.feedback.at(-1))

  function loadAll() {
    return HILO_DAYS.map((_, i) => ({ g: loadGuesses(i, MODE), stopped: loadStopped(i, MODE) }))
  }

  const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
  const finished = (s: RoundState, stop: boolean) => s.over || (stop && s.solvedAt !== null)

  function openDay(i: number) {
    dayIndex = i
    guesses = loadGuesses(i, MODE)
    stopped = loadStopped(i, MODE)
    copied = ''
    input = ''
    error = ''
    revealDone = false
    screen = finished(play(guesses, hiloAnswer(i)), stopped) ? 'results' : 'play'
  }

  function goHome() {
    saved = loadAll()
    screen = 'home'
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const checked = checkGuess(input, guesses, answer)
    if (!checked.ok) {
      error = checked.reason
      return
    }
    // Saved before any feedback is shown, so a reload can't take a guess back.
    guesses = [...guesses, checked.guess]
    saveGuesses(dayIndex, guesses, MODE)
    error = ''
    input = ''
    if (play(guesses, answer).over) {
      revealDone = false
      screen = 'results'
    }
  }

  function stop() {
    stopped = true
    saveStopped(dayIndex, MODE)
    revealDone = false
    screen = 'results'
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
    clearDay(dayIndex, MODE)
    openDay(dayIndex)
  }

  const focus = (node: HTMLInputElement) => node.focus()

  // D49: the legend, from too low to too high.
  const LEGEND: { heading: string; stages: Ripeness[] }[] = [
    { heading: 'Too low: go higher', stages: ['green', 'greenish', 'tipped'] },
    { heading: 'The goal', stages: ['ripe', 'perfect'] },
    { heading: 'Too high: go lower', stages: ['speckled', 'spotted', 'brown'] },
  ]
</script>

{#if screen === 'home'}
  <header class="home-head">
    <p class="label">International Bureau of Bananas</p>
    <h1>Banana for Scale</h1>
    <p class="lede">
      The Bureau requires one measurement a day, in whole bananas. You have {MAX_GUESSES} estimates.
      Too low and the banana comes back green; too high and it comes back spotted. Land within 5% for a
      ripe banana. Within 0.5% earns the Golden Peel: a perfect one.
    </p>
    <UnitToggle bind:system />
  </header>

  <div class="legend" aria-label="How the Bureau responds">
    {#each LEGEND as { heading, stages }}
      <p class="label">{heading}</p>
      <ul>
        {#each stages as stage}
          <li>
            <RipeBanana {stage} width={60} />
            <span><strong>{RIPENESS_LABEL[stage]}</strong> · {RIPENESS_MEANING[stage]}</span>
          </li>
        {/each}
      </ul>
    {/each}
  </div>

  <ul class="days">
    {#each HILO_DAYS as _, i}
      {@const s = play(saved[i].g, hiloAnswer(i))}
      <li>
        <button class="secondary day" onclick={() => openDay(i)}>
          <span>Measurement #{measurementNo(i)}</span>
          <span class="status">
            {#if finished(s, saved[i].stopped)}
              {cellsOf(s)} {s.solvedAt ? `${s.solvedAt}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`}
            {:else if saved[i].g.length > 0}
              Estimate {saved[i].g.length + 1} of {MAX_GUESSES}
            {:else}
              Not started
            {/if}
          </span>
        </button>
      </li>
    {/each}
  </ul>

  <p class="switch"><a href="./legacy.html">Five-round mode (retired) →</a></p>
  <p class="label foot">Proof of concept · build {variant.toUpperCase()}</p>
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
      <p class="spec">A {banana.name} is {referenceText(banana, system)}.</p>
    {/if}
  </section>

  <aside class="scale" aria-label="For scale">
    <div class="scale-head">
      <p class="label">For scale</p>
      <UnitToggle bind:system />
    </div>
    <ul>
      {#each card as line}<li>{line}</li>{/each}
    </ul>
  </aside>

  {#if guesses.length > 0}
    <ol class="history" aria-label="Your estimates">
      {#each guesses as g, i}
        {@const f = rs.feedback[i]}
        <li class={f.kind}>
          <div class="row">
            <span class="n">{i + 1}</span>
            <span class="g">{fmt(g)}</span>
            <span class="dir"><RipeBanana stage={ripenessOf(f)} width={56} label /></span>
          </div>
          {#if f.kind === 'miss'}
            <p class="clue">{clueFor(g, answer, round.target.name, i, system).text}</p>
          {/if}
        </li>
      {/each}
    </ol>
    {#if last}
      <p class="status-line" class:good={last.kind !== 'miss'} role="status">{feedbackLine(last)}</p>
    {/if}
  {/if}

  <form class="answer" onsubmit={submit} novalidate>
    <label class="label" for="guess">
      Estimate {guesses.length + 1} of {MAX_GUESSES}
      {#if guesses.length > 0}<span class="range">· admissible: {rangeText(rs.range)}</span>{/if}
    </label>
    <div class="field">
      <input id="guess" use:focus bind:value={input} type="text" inputmode="numeric"
        autocomplete="off" placeholder="0" aria-describedby="guess-unit" />
      <span id="guess-unit">{banana.short}</span>
    </div>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    <button type="submit" disabled={!input.trim()}>
      {rs.solvedAt ? 'Try for the Golden Peel' : 'Submit estimate'}
    </button>
    {#if rs.solvedAt}
      <button type="button" class="secondary" onclick={stop}>Stop here: solved in {rs.solvedAt}</button>
    {/if}
  </form>
{:else}
  <nav class="top">
    <button class="link" onclick={goHome}>← All measurements</button>
  </nav>
  <section class="card">
    <p class="label">IBB Measurement Report No. {measurementNo(dayIndex)}</p>
    <h2>{subjectOf(round.target.name)}, {round.target.measure}</h2>
    <p class="convention">{round.target.convention}</p>

    <Reveal {round} guess={closestOf(guesses, answer)} whole ondone={() => (revealDone = true)} />

    {#if revealDone}
      <p class="total"><strong>{scoreText(rs)}</strong></p>
      <p class="cells">{cellsOf(rs)}</p>
      {#if rs.peeled}
        <div class="badge" role="img" aria-label="Achievement: the Golden Peel">
          <span class="peel"><RipeBanana stage="perfect" width={60} /></span>
          <span>
            <span class="label">Achievement</span>
            <strong>The Golden Peel</strong>
          </span>
        </div>
      {/if}
      <p class="status-line" class:good={rs.solvedAt !== null}>{findingLine(dayIndex, rs)}</p>

      <dl class="report">
        <dt>Finding</dt>
        <dd><strong>{findingText(answer)} {banana.namePlural}</strong></dd>
        <dt>Reference values</dt>
        <dd>
          {subjectOf(round.target.name)}: {referenceText(round.target, system)}. {banana.name}:
          {referenceText(banana, system)}.
          <span class="units"><UnitToggle bind:system /></span>
        </dd>
      </dl>

      <ol class="history final" aria-label="Your estimates">
        {#each guesses as g, i}
          {@const f = rs.feedback[i]}
          <li class={f.kind}>
            <div class="row">
              <span class="n">{i + 1}</span>
              <span class="g">{fmt(g)}</span>
              <span class="dir"><RipeBanana stage={ripenessOf(f)} width={40} /> {describeMiss(g, answer)}</span>
            </div>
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
  .legend {
    margin: 0 0 20px;
    font-size: 0.92rem;
  }
  .legend .label {
    margin: 10px 0 2px;
  }
  .legend ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 2px;
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: 10px;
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
    gap: 8px;
    font-family: var(--mono);
  }
  .status {
    font-weight: 400;
    color: var(--ink-soft);
    white-space: nowrap;
  }
  .switch {
    margin: 24px 0 0;
    text-align: center;
  }
  .switch a {
    color: var(--ink-soft);
  }
  .foot {
    margin-top: 12px;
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
  .descriptor {
    margin: 6px 0 0;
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
  .scale {
    margin: 14px 0 0;
    padding: 10px 12px;
    border: 1.5px dashed var(--line);
    border-radius: 4px;
  }
  .scale-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }
  .scale ul {
    margin: 4px 0 0;
    padding-left: 18px;
    font-size: 0.92rem;
  }
  .history {
    list-style: none;
    padding: 0;
    margin: 16px 0 0;
    display: grid;
    gap: 6px;
  }
  .history li {
    padding: 8px 10px;
    border: 1.5px solid var(--line);
    border-radius: 4px;
    background: #fbfaf5;
  }
  .history li.solved,
  .history li.peel {
    border-color: var(--good);
  }
  .row {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr) auto;
    gap: 10px;
    align-items: center;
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
    white-space: nowrap;
  }
  .clue {
    margin: 4px 0 0 calc(1.5rem + 10px);
    font-size: 0.88rem;
    color: var(--ink-soft);
  }
  .history.final li {
    background: transparent;
  }
  .history.final .dir {
    font-family: var(--sans);
    font-weight: 400;
    font-size: 0.9rem;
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
  .range {
    text-transform: none;
    letter-spacing: 0;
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
    margin: 16px 0 0;
  }
  .total strong {
    font-size: 2.2rem;
  }
  .cells {
    font-size: 1.4rem;
    margin: 4px 0 0;
    letter-spacing: 0.1em;
  }
  .badge {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 14px 0 0;
    padding: 10px 14px;
    border: 2px solid #9a6f00;
    border-radius: 8px;
    background: linear-gradient(135deg, #fff4c2, #f5c400);
    color: #4a3500;
    transform: rotate(-1.5deg);
    width: fit-content;
  }
  .badge .peel {
    display: flex;
  }
  .badge .label {
    display: block;
    color: #6b4e00;
  }
  .badge strong {
    font-size: 1.2rem;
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
  .report .units {
    display: block;
    margin-top: 6px;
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
