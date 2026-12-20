<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { play } from '../../audio/engine.ts';
	import type { Toy } from '../../core/palette.ts';
	import { party } from '../confetti.ts';
	import Button from './Button.svelte';
	import Emoji from './Emoji.svelte';
	import Overlay from './Overlay.svelte';

	// The biggest reward: a finished puzzle, picture or round. Confetti, a chime and a big star,
	// then big picture buttons for what comes next. Play waits until one is tapped.
	let {
		title = 'Well done!',
		actions,
		children: inner
	}: {
		title?: string;
		/** Optional lines above the buttons, such as a score. */
		children?: Snippet;
		actions: { label: string; emoji: string; tone?: Toy; onclick: () => void }[];
	} = $props();

	onMount(() => {
		party();
		const t = setTimeout(() => void play('tada'), 300);
		return () => clearTimeout(t);
	});
</script>

<Overlay {title}>
	{#snippet art()}<span class="star"><Emoji text="🌟" /></span>{/snippet}
	{#snippet children()}
		{@render inner?.()}
		<div class="actions">
			{#each actions as a (a.label)}
				<Button tone={a.tone ?? 'mint'} onclick={a.onclick}><Emoji text={a.emoji} /> {a.label}</Button>
			{/each}
		</div>
	{/snippet}
</Overlay>

<style>
	.star {
		display: inline-block;
		animation: spin 1.2s var(--ease-spring);
	}

	@keyframes spin {
		from {
			rotate: -180deg;
			scale: 0.3;
		}
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-4);
		margin-top: var(--space-3);
	}

	@media (prefers-reduced-motion: reduce) {
		.star {
			animation: none;
		}
	}
</style>
