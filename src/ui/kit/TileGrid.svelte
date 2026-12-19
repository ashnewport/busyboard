<script lang="ts">
	import type { Snippet } from 'svelte';
	import { popIn } from '../motion.ts';

	// Tiles in rows; `min` is the smallest a tile may be before the grid drops a column.
	let { children, min = 200, label }: { children: Snippet; min?: number; label?: string } = $props();
</script>

<nav class="grid" aria-label={label} style:--min="{min}px" use:popIn>
	{@render children()}
</nav>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--min)), 1fr));
		gap: var(--space-5);
	}
</style>
