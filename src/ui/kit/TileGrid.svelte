<script lang="ts">
	import type { Snippet } from 'svelte';
	import { popIn } from '../motion.ts';

	// Tiles in rows, as many across as fit at `min` px each, up to `max`. A short last row is centred, so an odd
	// tile count still looks balanced.
	let { children, min = 200, max = 6, label }: { children: Snippet; min?: number; max?: number; label?: string } = $props();
	const GAP = 24; // --space-5
	let width = $state(0);
	const cols = $derived(Math.max(1, Math.min(max, Math.floor((width + GAP) / (min + GAP)))));
</script>

<nav class="grid" aria-label={label} bind:clientWidth={width} style:--tile="calc((100% - {cols - 1} * var(--space-5)) / {cols})" use:popIn>
	{@render children()}
</nav>

<style>
	.grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-5);
	}

	.grid > :global(*) {
		flex: 0 0 var(--tile);
		min-width: 0;
	}
</style>
