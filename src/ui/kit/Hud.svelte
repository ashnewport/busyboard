<script lang="ts">
	import type { Snippet } from 'svelte';

	// A white pill for a game's status: hearts, score, power-ups.
	let { children }: { children: Snippet } = $props();
</script>

<div class="hud" aria-live="polite">{@render children()}</div>

<style>
	.hud {
		display: flex;
		align-items: center;
		gap: var(--space-4);
		min-height: var(--hit-parent);
		padding: var(--space-2) var(--space-5);
		border-radius: var(--r-pill);
		background: var(--surface);
		box-shadow: var(--shadow-2);
		font-size: 1.5rem;
		font-weight: 600;
	}
</style>
