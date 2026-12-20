<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Toy } from '../../core/palette.ts';
	import { buzz } from '../state.svelte.ts';

	// A menu card: art on a coloured band over a white tray, with a label beneath. Used by Home, the
	// hubs and the choosers. Without `tone`, the art sits on a plain well (for pictures).
	let {
		href,
		label,
		tone,
		art,
		showLabel = true
	}: { href: string; label: string; tone?: Toy; art: Snippet; showLabel?: boolean } = $props();
</script>

<a class="tile" {href} aria-label={label} onclick={buzz} style:--tone={tone ? `var(--${tone})` : 'var(--bg-deep)'}>
	<span class="art" aria-hidden="true">{@render art()}</span>
	{#if showLabel}<span class="label" aria-hidden="true">{label}</span>{/if}
</a>

<style>
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-2);
		border-radius: var(--r-lg);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		color: var(--ink);
		text-decoration: none;
	}

	.tile:active {
		transform: translateY(2px) scale(0.97);
		box-shadow: var(--shadow-1);
	}

	.art {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		border-radius: calc(var(--r-lg) - var(--space-2));
		background: var(--texture), var(--tone);
		box-shadow: var(--lip);
		font-size: clamp(64px, 10vw, 104px);
		line-height: 1;
	}

	.label {
		padding: 0 var(--space-2) var(--space-1);
		text-align: center;
		font-size: var(--fs-label);
		font-weight: 600;
		line-height: 1.15;
	}
</style>
