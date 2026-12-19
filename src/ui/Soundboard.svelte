<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { sounds } from '../core/catalog.ts';
	import { burst } from './confetti.ts';
	import HomeButton from './HomeButton.svelte';
	import { popIn, squash } from './motion.ts';
	import { buzz } from './state.svelte.ts';

	const COLORS = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#ff8a3d'];

	function tap(e: MouseEvent, id: string) {
		void play(id);
		buzz();
		burst();
		squash(e.currentTarget as Element);
	}
</script>

<HomeButton />
<main>
	<h1>Sounds</h1>
	<div class="grid" use:popIn>
		{#each sounds as s, i (s.id)}
			<button aria-label={s.label} style:--tile={COLORS[i % COLORS.length]} onclick={(e) => tap(e, s.id)}>
				<span aria-hidden="true">{s.emoji}</span>
			</button>
		{/each}
	</div>
</main>

<style>
	main {
		max-width: 1000px;
		margin: 0 auto;
		padding: max(16px, env(safe-area-inset-top)) 16px 32px;
	}

	h1 {
		margin: 12px 0 20px;
		min-height: 56px;
		text-align: center;
		font-size: clamp(1.8rem, 6vw, 3rem);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(28vw, 130px), 1fr));
		gap: 14px;
	}

	button {
		aspect-ratio: 1;
		border: none;
		border-radius: 28px;
		background: var(--tile);
		box-shadow: 0 6px 0 #0003;
		font-size: clamp(48px, 11vw, 72px);
		line-height: 1;
		cursor: pointer;
		touch-action: manipulation;
	}

	button:active {
		box-shadow: 0 2px 0 #0003;
	}
</style>
