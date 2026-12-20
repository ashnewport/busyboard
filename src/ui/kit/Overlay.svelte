<script lang="ts">
	import type { Snippet } from 'svelte';
	import { popIn } from '../motion.ts';

	// A card over a dimmed screen, for game over, round done and celebrations. `art` is a big picture
	// above the title; `actions` holds the buttons.
	let { title, art, children, actions }: { title: string; art?: Snippet; children?: Snippet; actions?: Snippet } = $props();
</script>

<div class="scrim">
	<div class="card" role="dialog" aria-label={title} use:popIn>
		{#if art}<div class="art" aria-hidden="true">{@render art()}</div>{/if}
		<h2>{title}</h2>
		{@render children?.()}
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</div>
</div>

<style>
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 20;
		display: grid;
		place-items: center;
		padding: var(--space-5);
		background: rgb(46 42 59 / 0.35);
	}

	.card {
		display: grid;
		justify-items: center;
		gap: var(--space-3);
		min-width: min(100%, 340px);
		padding: var(--space-6) var(--space-6) var(--space-5);
		border-radius: var(--r-lg);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-3);
		text-align: center;
		font-size: var(--fs-label);
	}

	.art {
		font-size: 96px;
		line-height: 1;
	}

	h2 {
		margin: 0;
		font-size: var(--fs-title);
		font-weight: 600;
	}

	.actions {
		display: flex;
		gap: var(--space-4);
		margin-top: var(--space-3);
	}
</style>
