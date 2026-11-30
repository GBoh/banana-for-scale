<!--
  Which One?: "Which of these measures about 1,500 bananas?" with four targets. After the pick, all
  four flip to show their sizes, so every question teaches four facts, not one.
-->
<script lang="ts">
  import { clearDay, copyText, loadGuesses, loadSystem, saveGuesses } from './lib/client/storage'
  import { bananasOf, fmtBananas } from './lib/domain/compare'
  import { lengthIn } from './lib/domain/length'
  import { WO_DAYS, WO_ROUNDS, playWO, woCells, woLine, woRawResults, woShareText } from './lib/domain/whichone'
  import { measurementNo, subjectOf } from './lib/domain/voice'

  const MODE = 'whichone'
  const system = loadSystem()

  let screen = $state<'home' | 'play'>('home')
  let dayIndex = $state(0)
  let picks = $state<number[]>([])
  /** After a pick, the four sizes stay on screen until the player moves on */
  let revealing = $state(false)
  let copied = $state('')
  let saved = $state(WO_DAYS.map((_, i) => loadGuesses(i, MODE)))

  const day = $derived(WO_DAYS[dayIndex])
  const s = $derived(playWO(day, picks))
  const qi = $derived(Math.min(revealing ? picks.length - 1 : picks.length, WO_ROUNDS - 1))
  const q = $derived(day[qi])
  const picked = $derived(revealing ? picks[qi] : null)

  function openDay(i: number) {
    dayIndex = i
    picks = loadGuesses(i, MODE)
    revealing = false
    copied = ''
    screen = 'play'
  }

  function goHome() {
    saved = WO_DAYS.map((_, i) => loadGuesses(i, MODE))
    screen = 'home'
  }

  function pick(i: number) {
    if (revealing) return
    picks = [...picks, i]
    saveGuesses(dayIndex, picks, MODE)
    revealing = true
  }

  async function share() {
    const text = woShareText(dayIndex, s, location.origin + location.pathname)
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
    copied = (await copyText(woRawResults(dayIndex, day, picks))) ? 'Raw results copied.' : 'Could not copy.'
  }

  function eraseDay() {
    if (!confirm(`Erase Which One? #${measurementNo(dayIndex)}?`)) return
    clearDay(dayIndex, MODE)
    openDay(dayIndex)
  }
</script>

{#if screen === 'home'}
  <header class="home-head">
    <p class="label">International Bureau of Bananas</p>
    <h1>Which One?</h1>
    <p class="lede">The Bureau names a number of bananas. You find the thing that measures it.</p>
  </header>
  <ol class="how">
    <li>Five questions, each with four things to choose from.</li>
    <li>Tap the one that measures about the number of bananas asked for.</li>
    <li>All four then show their real sizes. The questions get harder as the numbers climb.</li>
  </ol>
  <p class="switch"><a href="./index.html">← All games</a></p>

  <ul class="days">
    {#each WO_DAYS as d, i}
      {@const st = playWO(d, saved[i])}
      <li>
        <button class="secondary day" onclick={() => openDay(i)}>
          <span>Which One? #{measurementNo(i)}</span>
          <span class="status">
            {#if st.over}
              {woCells(st)} {st.score}/{WO_ROUNDS}
            {:else if saved[i].length > 0}
              Question {saved[i].length + 1} of {WO_ROUNDS}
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
    <span class="dots" aria-label="Question {qi + 1} of {WO_ROUNDS}">
      {#each day as _, i}
        <span class:done={i < picks.length} class:now={i === picks.length}></span>
      {/each}
    </span>
  </nav>

  {#if !s.over || revealing}
    <section class="card">
      <p class="label">Question {qi + 1} of {WO_ROUNDS}</p>
      <p class="ask">Which of these measures about <span class="bn">{fmtBananas(q.about)}</span> bananas?</p>

      <ul class="options">
        {#each q.options as t, i}
          <li>
            <button class="option secondary" class:right={picked !== null && i === q.correct}
              class:wrong={picked === i && i !== q.correct} class:dim={picked !== null && i !== q.correct && picked !== i}
              disabled={picked !== null} onclick={() => pick(i)}>
              <span class="what">
                <strong>{subjectOf(t.name)}</strong>
                <span class="meta">{t.measure} · {t.descriptor}</span>
              </span>
              {#if picked !== null}
                <span class="reveal">
                  <span class="bn">{fmtBananas(bananasOf(t))} 🍌</span>
                  <span class="meta">{lengthIn(t.ref, t.inches, system)}</span>
                </span>
              {/if}
            </button>
          </li>
        {/each}
      </ul>

      {#if picked !== null}
        <p class="verdict" class:good={picked === q.correct} class:bad={picked !== q.correct} role="status">
          {picked === q.correct
            ? '✓ Right.'
            : `✗ It was ${subjectOf(q.options[q.correct].name)}.`}
        </p>
        <button class="next" onclick={() => (revealing = false)}>{s.over ? 'See the finding' : 'Next question'}</button>
      {/if}
    </section>
  {:else}
    <section class="card">
      <p class="label">IBB finding · Which One? #{measurementNo(dayIndex)}</p>
      <p class="score">{s.score}/{WO_ROUNDS}</p>
      <p class="cells">{woCells(s)}</p>
      <p class="finding">{woLine(s.score)}</p>
      <ol class="recap">
        {#each day as dq, i}
          <li class:good={s.results[i]} class:bad={!s.results[i]}>
            <span>About <span class="bn">{fmtBananas(dq.about)}</span>: {subjectOf(dq.options[dq.correct].name)}</span>
            <span>{s.results[i] ? '✓' : '✗'}</span>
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
  .options {
    list-style: none;
    padding: 0;
    margin: 14px 0 0;
    display: grid;
    gap: 8px;
  }
  .option {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    text-align: left;
    padding: 10px 12px;
    min-height: 60px;
    font-weight: 400;
  }
  .option:disabled {
    opacity: 1;
  }
  .option:not(:disabled):hover,
  .option:not(:disabled):focus-visible {
    border-color: var(--banana);
    box-shadow: 0 0 0 2px var(--banana);
  }
  .option.right {
    border-color: var(--good);
    box-shadow: 0 0 0 2px var(--good);
  }
  .option.wrong {
    border-color: var(--bad);
    box-shadow: 0 0 0 2px var(--bad);
  }
  .option.dim {
    opacity: 0.7;
  }
  .what {
    display: grid;
    min-width: 0;
  }
  .meta {
    font-size: 0.82rem;
    color: var(--ink-soft);
  }
  .reveal {
    display: grid;
    text-align: right;
    white-space: nowrap;
  }
  .recap {
    list-style: none;
    padding: 0;
    margin: 14px 0 0;
    display: grid;
    gap: 6px;
  }
  .recap li {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 10px;
    border: 1.5px solid var(--line);
    border-radius: 4px;
  }
  .recap li.good {
    border-color: var(--good);
  }
  .recap li.bad {
    border-color: var(--bad);
  }
</style>
