<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { sounds } from '../core/catalog.ts';
	import { sparkle } from './confetti.ts';
	import { TOYS } from '../core/palette.ts';
	import Page from './kit/Page.svelte';
	import { popIn, squash } from './motion.ts';
	import { buzz } from './state.svelte.ts';
	import Emoji from './kit/Emoji.svelte';


	function tap(e: MouseEvent, id: string) {
		void play(id);
		buzz();
		sparkle();
		squash(e.currentTarget as Element);
	}
</script>

<Page title="Sounds" back="#/" hold>
	<div class="grid" use:popIn>
		{#each sounds as s, i (s.id)}
			<button aria-label={s.label} style:--tile="var(--{TOYS[i % TOYS.length]})" onclick={(e) => tap(e, s.id)}>
				<span aria-hidden="true"><Emoji text={s.emoji} /></span>
			</button>
		{/each}
	</div>
</Page>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(28vw, 130px), 1fr));
		gap: var(--space-4);
	}

	button {
		aspect-ratio: 1;
		border: none;
		border-radius: var(--r-lg);
		background: var(--tile);
		box-shadow: var(--lip), var(--shadow-1);
		font-size: clamp(48px, 11vw, 72px);
		line-height: 1;
		cursor: pointer;
		touch-action: manipulation;
	}

	button:active {
		box-shadow: var(--lip-pressed), var(--shadow-1);
	}
</style>
