<!--
  The homepage: a choice of games while playtests decide between them. The newest prototypes, the
  comparison games, come first; the estimate-a-number games follow. Each card shows a sample of how
  its question reads, so a tester can tell them apart before playing.
-->
<script lang="ts">
  interface Game {
    href: string
    name: string
    tag: string
    sample: string
    blurb: string
  }

  const NEW: Game[] = [
    {
      href: './lineup.html',
      name: 'The Lineup',
      tag: 'New · put in order',
      sample: 'Is the Titanic bigger than the Eiffel Tower? Put it on the line.',
      blurb: 'Eight cards, one at a time. Place each on a size line that shows everything in bananas.',
    },
    {
      href: './sortit.html',
      name: 'Sort It',
      tag: 'New · line them all up',
      sample: 'Six things, smallest to biggest. "3 of 6 in the right place." Swap and try again.',
      blurb: 'Swap cards into size order. The Bureau only says how many are right, never which. Six tries.',
    },
    {
      href: './overunder.html',
      name: 'Over or Under',
      tag: 'New · place your bets',
      sample: 'The line is 1,100 bananas for the Titanic. Over or under? Bet 1, 2 or 3.',
      blurb: 'Five calls, a bunch of 10 bananas to bet with. Bet big when you are sure.',
    },
    {
      href: './whichone.html',
      name: 'Which One?',
      tag: 'New · multiple choice',
      sample: 'Which of these measures about 1,500 bananas?',
      blurb: 'Five questions, four choices each. All four sizes are revealed after every pick.',
    },
  ]

  const EARLIER: Game[] = [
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
      tag: 'Each answer is the next unit',
      sample: 'Bananas into Robert Wadlow, then Wadlows into Sue the T. rex, then Sues into the Saturn V…',
      blurb: 'Five measurements. Each thing you measure becomes the next unit. Decimals welcome.',
    },
  ]

  const GROUPS = [
    { title: 'Comparison games', note: 'No numbers to type: compare, bet or pick.', games: NEW },
    { title: 'Estimation games', note: 'Type how many.', games: EARLIER },
  ]
</script>

<header class="home-head">
  <p class="label">International Bureau of Bananas</p>
  <h1>Banana for Scale</h1>
  <p class="lede">Seven ways to measure the world in bananas. The Bureau is testing all of them.</p>
</header>

{#each GROUPS as group}
  <section class="group">
    <h2 class="group-title">{group.title}</h2>
    <p class="group-note">{group.note}</p>
    <ul class="games">
      {#each group.games as game}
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
  </section>
{/each}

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
  .group + .group {
    margin-top: 28px;
  }
  .group-title {
    font-size: 1.1rem;
  }
  .group-note {
    margin: 2px 0 10px;
    color: var(--ink-soft);
    font-size: 0.92rem;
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
