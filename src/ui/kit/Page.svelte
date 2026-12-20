<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconButton from './IconButton.svelte';

	// A scrolling menu page (Home, hubs, choosers, Settings): safe-area padding, a centred column,
	// a title, and a way back unless this is Home. Leaving always takes a hold, as in the games, so
	// one rule holds everywhere (a plain link also ignores a long press on a phone).
	let {
		title,
		back,
		children,
		width = 1040,
		heading,
		corner
	}: {
		title: string;
		back?: string;
		children: Snippet;
		width?: number;
		/** Drawn in place of the plain title (which stays as the heading's accessible name). */
		heading?: Snippet;
		/** A small control in the top-right corner, such as Settings. */
		corner?: Snippet;
	} = $props();
</script>

<main class="page enter" style:--width="{width}px">
	<header>
		{#if back}
			<IconButton label={back === '#/' ? 'Home' : 'Back'} icon={back === '#/' ? 'home' : 'back'} href={back} hold />
		{/if}
		{#if heading}
			<h1 aria-label={title}>{@render heading()}</h1>
		{:else}
			<h1>{title}</h1>
		{/if}
		{#if corner}<div class="corner">{@render corner()}</div>{/if}
	</header>
	{@render children()}
</main>

<style>
	.page {
		max-width: var(--width);
		margin: 0 auto;
		padding: var(--edge-t) max(var(--space-5), env(safe-area-inset-right)) calc(var(--edge-b) + var(--space-7)) max(var(--space-5), env(safe-area-inset-left));
	}

	header {
		display: grid;
		grid-template-columns: var(--hit) 1fr var(--hit);
		align-items: center;
		min-height: var(--hit);
		margin-bottom: var(--space-5);
	}

	.corner {
		grid-column: 3;
		align-self: start;
		justify-self: end;
	}

	h1 {
		grid-column: 2;
		margin: 0;
		text-align: center;
		font-size: var(--fs-title);
		font-weight: 600;
		letter-spacing: 0.01em;
	}
</style>
