<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Toy } from '../../core/palette.ts';
	import { tick } from '../state.svelte.ts';

	// A big coloured pill button with a moulded lip, for the main action on a card ("Play again").
	let { onclick, tone = 'mint', children }: { onclick: () => void; tone?: Toy; children: Snippet } = $props();
</script>

<button style:--tone="var(--{tone})" style:--tone-lip="var(--{tone}-lip)" onclick={() => (tick(), onclick())}>{@render children()}</button>

<style>
	button {
		min-height: var(--hit);
		padding: 0 var(--space-6);
		border: none;
		border-radius: var(--r-pill);
		background: var(--texture), var(--tone);
		box-shadow: var(--lip), var(--shadow-1);
		color: var(--ink);
		font: inherit;
		font-size: var(--fs-label);
		font-weight: 600;
		cursor: pointer;
	}

	button:active {
		transform: translateY(3px) scale(0.97);
		box-shadow: var(--lip-pressed), var(--shadow-1);
	}
</style>
