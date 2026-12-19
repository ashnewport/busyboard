<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconButton from './IconButton.svelte';

	// A scrolling menu page (Home, hubs, choosers, Settings): safe-area padding, a centred column,
	// a title, and a way back unless this is Home.
	let {
		title,
		back,
		children,
		width = 1040,
		hold = false
	}: { title: string; back?: string; children: Snippet; width?: number; hold?: boolean } = $props();
</script>

<main class="page enter" style:--width="{width}px">
	<header>
		{#if back}
			<IconButton label={back === '#/' ? 'Home' : 'Back'} icon={back === '#/' ? 'home' : 'back'} href={back} {hold} />
		{/if}
		<h1>{title}</h1>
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

	h1 {
		grid-column: 2;
		margin: 0;
		text-align: center;
		font-size: var(--fs-title);
		font-weight: 600;
		letter-spacing: 0.01em;
	}
</style>
