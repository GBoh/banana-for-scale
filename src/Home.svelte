<!--
  The homepage: a choice of three games while playtests decide between them. Each card shows a
  sample of how its question reads, so a tester can tell them apart before playing.
-->
<script lang="ts">
  const GAMES = [
    {
      href: './classic.html',
      name: 'Five Measurements',
      tag: 'The original',
      sample: 'How many school buses, end to end, make the height of Big Ben?',
      blurb: 'Five targets, each in a different unit. One estimate each, scored out of 100.',
    },
    {
      href: './daily.html',
      name: 'The Daily Banana',
      tag: 'Bananas only',
      sample: 'How many bananas, end to end, make the height of the Eiffel Tower?',
      blurb: 'One target, six estimates. The banana’s ripeness says how far off you are.',
    },
    {
      href: './chain.html',
      name: 'The Chain',
      tag: 'New',
      sample: 'Bananas into Robert Wadlow, then Wadlows into Sue the T. rex, then Sues into the Saturn V…',
      blurb: 'Five measurements. Each thing you measure becomes the next unit. Decimals welcome.',
    },
  ]
</script>

<header class="home-head">
  <p class="label">International Bureau of Bananas</p>
  <h1>Banana for Scale</h1>
  <p class="lede">Three ways to measure the world in bananas. The Bureau is testing all of them.</p>
</header>

<ul class="games">
  {#each GAMES as game}
    <li>
      <a class="game card" href={game.href}>
        <span class="label">{game.tag}</span>
        <strong class="name">{game.name}</strong>
        <span class="sample">“{game.sample}”</span>
        <span class="blurb">{game.blurb}</span>
        <span class="go">Play →</span>
      </a>
    </li>
  {/each}
</ul>

<p class="label foot">Proof of concept</p>

<style>
  .home-head h1 {
    font-size: 2.4rem;
    margin: 4px 0 12px;
  }
  .lede {
    margin: 0 0 20px;
    color: var(--ink-soft);
  }
  .games {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 12px;
  }
  .game {
    display: grid;
    gap: 4px;
    color: inherit;
    text-decoration: none;
    transition: transform 0.1s;
  }
  .game:hover,
  .game:focus-visible {
    border-color: var(--banana);
    box-shadow: 0 0 0 2px var(--banana);
  }
  .game:active {
    transform: translateY(1px);
  }
  .name {
    font-size: 1.3rem;
  }
  .sample {
    font-style: italic;
  }
  .blurb {
    color: var(--ink-soft);
    font-size: 0.92rem;
  }
  .go {
    margin-top: 4px;
    font-weight: 600;
  }
  .foot {
    margin-top: 32px;
    text-align: center;
  }
</style>
