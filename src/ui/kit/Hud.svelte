<script lang="ts">
	import type { Snippet } from 'svelte';

	// A white pill for a game's status: hearts, score, power-ups on one line, and optionally a
	// picture row (ScoreRow) below.
	let { children, below }: { children: Snippet; below?: Snippet } = $props();
</script>

<div class="hud" aria-live="polite">
	<div class="line">{@render children()}</div>
	{@render below?.()}
</div>

<style>
	.hud {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--hit-parent);
		padding: var(--space-2) var(--space-5);
		border-radius: var(--r-lg);
		background: var(--surface);
		box-shadow: var(--shadow-2);
		font-size: 1.5rem;
		font-weight: 600;
	}

	.line {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}
</style>
