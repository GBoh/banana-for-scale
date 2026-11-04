<!--
  D48: feet or meters. Every real-world length on screen follows this one choice; nothing shows both.
-->
<script lang="ts">
  import type { System } from './domain/length'

  let { system = $bindable() }: { system: System } = $props()

  const OPTIONS: { value: System; label: string }[] = [
    { value: 'imperial', label: 'Feet' },
    { value: 'metric', label: 'Meters' },
  ]
</script>

<div class="toggle" role="group" aria-label="Units for real-world lengths">
  {#each OPTIONS as o}
    <button type="button" aria-pressed={system === o.value} onclick={() => (system = o.value)}>{o.label}</button>
  {/each}
</div>

<style>
  .toggle {
    display: inline-flex;
    border: 1px solid var(--line);
    border-radius: 999px;
    overflow: hidden;
    font: 0.8rem var(--sans);
    text-transform: none;
    letter-spacing: normal;
    vertical-align: middle;
  }
  button {
    all: unset;
    cursor: pointer;
    padding: 0.2rem 0.7rem;
    color: inherit;
    opacity: 0.7;
  }
  button[aria-pressed='true'] {
    background: var(--ink);
    color: var(--paper);
    opacity: 1;
  }
  button:focus-visible {
    outline: 2px solid var(--banana);
    outline-offset: -2px;
  }
</style>
