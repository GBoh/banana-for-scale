<!--
  Over or Under: five targets, each with a line in bananas. Pick a bet of 1–3 bananas from the
  bunch, then call over or under. The answer is revealed after every call, before the next.
-->
<script lang="ts">
  import { clearDay, copyText, loadGuesses, loadSystem, saveGuesses } from './lib/client/storage'
  import { bananasOf, capital, fmtBananas } from './lib/domain/compare'
  import { lengthIn } from './lib/domain/length'
  import {
    OU_DAYS,
    OU_MAX_BET,
    OU_ROUNDS,
    OU_START,
    callOf,
    ouCells,
    ouLine,
    ouRawResults,
    ouShareText,
    playOU,
  } from './lib/domain/overunder'
  import { measurementNo, subjectOf } from './lib/domain/voice'

  const MODE = 'overunder'
  const system = loadSystem()

  let screen = $state<'home' | 'play'>('home')
  let dayIndex = $state(0)
  let calls = $state<number[]>([])
  /** After a call, its result stays on screen until the player moves on */
  let revealing = $state(false)
  let bet = $state(1)
  let copied = $state('')
  let saved = $state(OU_DAYS.map((_, i) => loadGuesses(i, MODE)))

  const day = $derived(OU_DAYS[dayIndex])
  const s = $derived(playOU(day, calls))
  const last = $derived(s.results.at(-1))
  const q = $derived(day[Math.min(revealing ? calls.length - 1 : calls.length, OU_ROUNDS - 1)])

  function openDay(i: number) {
    dayIndex = i
    calls = loadGuesses(i, MODE)
    revealing = false
    bet = 1
    copied = ''
    screen = 'play'
  }

  function goHome() {
    saved = OU_DAYS.map((_, i) => loadGuesses(i, MODE))
    screen = 'home'
  }

  function call(side: 'over' | 'under') {
    calls = [...calls, callOf(side, Math.min(bet, s.maxBet))]
    saveGuesses(dayIndex, calls, MODE)
    revealing = true
  }

  function next() {
    revealing = false
    bet = Math.min(bet, s.maxBet) || 1
  }

  async function share() {
    const text = ouShareText(dayIndex, s, location.origin + location.pathname)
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
    copied = (await copyText(ouRawResults(dayIndex, day, s))) ? 'Raw results copied.' : 'Could not copy.'
  }

  function eraseDay() {
    if (!confirm(`Erase Over or Under #${measurementNo(dayIndex)}?`)) return
    clearDay(dayIndex, MODE)
    openDay(dayIndex)
  }
</script>

{#if screen === 'home'}
  <header class="home-head">
    <p class="label">International Bureau of Bananas</p>
    <h1>Over or Under</h1>
    <p class="lede">The Bureau sets a line. You bet bananas on which side the truth falls.</p>
  </header>
  <ol class="how">
    <li>You start with a bunch of {OU_START} bananas.</li>
    <li>Each of five things comes with a line, in bananas. Bet 1, 2 or 3, then call over or under.</li>
    <li>Right wins your bet; wrong loses it. Bet big when you're sure.</li>
  </ol>
  <p class="switch"><a href="./index.html">← All games</a></p>

  <ul class="days">
    {#each OU_DAYS as d, i}
      {@const st = playOU(d, saved[i])}
      <li>
        <button class="secondary day" onclick={() => openDay(i)}>
          <span>Over or Under #{measurementNo(i)}</span>
          <span class="status">
            {#if st.over}
              {ouCells(st)} 🍌 {st.bunch}
            {:else if saved[i].length > 0}
              Call {saved[i].length + 1} of {OU_ROUNDS}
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
    <span class="dots" aria-label="Call {calls.length + 1} of {OU_ROUNDS}">
      {#each day as _, i}
        <span class:done={i < calls.length} class:now={i === calls.length}></span>
      {/each}
    </span>
  </nav>

  <p class="bunch" aria-live="polite">
    <span class="label">Your bunch</span>
    <span class="count">🍌 {s.bunch}</span>
  </p>

  {#if !s.over || revealing}
    <section class="card">
      <p class="label">Call {revealing ? calls.length : calls.length + 1} of {OU_ROUNDS}</p>
      <p class="ask">{capital(q.target.measure)} of {q.target.name}</p>
      <p class="sub">{capital(q.target.descriptor)}. {capital(q.target.convention)}.</p>
      <p class="line-is">
        <span class="label">The line</span>
        <span class="line-n">{fmtBananas(q.line)} bananas</span>
      </p>

      {#if revealing && last}
        <div class="result" class:good={last.ok} class:bad={!last.ok} role="status">
          <p class="truth">
            {last.answer > q.line ? '⬆️ Over' : '⬇️ Under'}: <span class="bn">{fmtBananas(last.answer)} bananas</span>
          </p>
          <p class="sub">{subjectOf(q.target.name)}: {lengthIn(q.target.ref, q.target.inches, system)}.</p>
          <p class="verdict" class:good={last.ok} class:bad={!last.ok}>
            You called {last.side} and {last.ok ? 'won' : 'lost'} {last.bet} 🍌.
          </p>
        </div>
        <button class="next" onclick={next}>{s.over ? 'See the finding' : 'Next'}</button>
      {:else}
        <fieldset class="bet">
          <legend class="label">Bet</legend>
          {#each { length: OU_MAX_BET } as _, i}
            <button class="secondary" class:on={bet === i + 1} disabled={i + 1 > s.maxBet}
              aria-pressed={bet === i + 1} onclick={() => (bet = i + 1)}>
              {i + 1} 🍌
            </button>
          {/each}
        </fieldset>
        <div class="calls">
          <button onclick={() => call('over')}>⬆️ Over</button>
          <button onclick={() => call('under')}>⬇️ Under</button>
        </div>
      {/if}
    </section>
  {:else}
    <section class="card">
      <p class="label">IBB ledger · Over or Under #{measurementNo(dayIndex)}</p>
      <p class="score">🍌 {s.bunch}</p>
      <p class="cells">{ouCells(s)}</p>
      <p class="finding">{ouLine(s)}</p>
      <ol class="ledger">
        {#each s.results as r, i}
          <li class:good={r.ok} class:bad={!r.ok}>
            <span class="what">
              <strong>{subjectOf(day[i].target.name)}</strong>
              <span class="sub">line {fmtBananas(day[i].line)} · truth <span class="bn">{fmtBananas(bananasOf(day[i].target))}</span></span>
            </span>
            <span class="bn">{r.side === 'over' ? '⬆️' : '⬇️'} {r.ok ? '+' : '−'}{r.bet}</span>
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
{/if}

<style>
  .bunch {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 0 0 10px;
  }
  .count {
    font-family: var(--mono);
    font-size: 1.5rem;
    font-weight: 700;
  }
  .line-is {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 14px 0 0;
    padding: 10px 12px;
    background: #fff6cc;
    border: 1.5px solid var(--banana);
    border-radius: 4px;
  }
  .line-n {
    font-family: var(--mono);
    font-size: 1.3rem;
    font-weight: 700;
  }
  .bet {
    border: none;
    padding: 0;
    margin: 14px 0 0;
    display: grid;
    grid-template-columns: auto 1fr 1fr 1fr;
    gap: 8px;
    align-items: center;
  }
  .bet legend {
    float: left;
    margin-right: 4px;
  }
  .bet button {
    padding: 0 8px;
  }
  .bet .on {
    background: var(--banana);
    border-color: var(--ink);
    color: var(--ink);
  }
  .calls {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 10px;
  }
  .calls button {
    min-height: 56px;
    font-size: 1.1rem;
  }
  .result {
    margin-top: 14px;
    padding: 10px 12px;
    border-radius: 4px;
    border: 2px solid var(--line);
  }
  .result.good {
    border-color: var(--good);
  }
  .result.bad {
    border-color: var(--bad);
  }
  .truth {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 600;
  }
  .result .verdict {
    margin-top: 6px;
  }
  .ledger {
    list-style: none;
    padding: 0;
    margin: 14px 0 0;
    display: grid;
    gap: 6px;
  }
  .ledger li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border: 1.5px solid var(--line);
    border-radius: 4px;
  }
  .ledger li.good {
    border-color: var(--good);
  }
  .ledger li.bad {
    border-color: var(--bad);
  }
  .ledger .what {
    display: grid;
  }
  .ledger .sub {
    margin: 0;
  }
</style>
