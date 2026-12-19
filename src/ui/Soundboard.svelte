<script lang="ts">
	import { play } from '../audio/engine.ts';
	import type { Category } from '../core/catalog.ts';
	import { burst } from './confetti.ts';
	import HomeButton from './HomeButton.svelte';
	import { buzz } from './state.svelte.ts';

	let { category }: { category: Category } = $props();
	let bouncing: Record<string, number> = $state({});

	function tap(id: string) {
		void play(id);
		buzz();
		burst();
		// Changing the key restarts the bounce animation on every tap.
		bouncing[id] = (bouncing[id] ?? 0) + 1;
	}
</script>

<HomeButton />
<main style:--tile={category.color}>
	<h1>{category.label}</h1>
	<div class="grid">
		{#each category.sounds as s (s.id)}
			<button aria-label={s.label} onclick={() => tap(s.id)}>
				{#key bouncing[s.id]}
					<span class:bounce={bouncing[s.id]} aria-hidden="true">{s.emoji}</span>
				{/key}
			</button>
		{/each}
	</div>
</main>

<style>
	main {
		max-width: 960px;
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
		grid-template-columns: repeat(auto-fill, minmax(min(40vw, 140px), 1fr));
		gap: 16px;
	}

	button {
		aspect-ratio: 1;
		border: none;
		border-radius: 28px;
		background: var(--tile);
		box-shadow: 0 6px 0 #0003;
		font-size: clamp(56px, 12vw, 80px);
		line-height: 1;
		cursor: pointer;
		touch-action: manipulation;
	}

	button:active {
		transform: translateY(4px);
		box-shadow: 0 2px 0 #0003;
	}

	span {
		display: inline-block;
	}

	.bounce {
		animation: bounce 0.4s ease-out;
	}

	@keyframes bounce {
		30% {
			transform: scale(1.3) rotate(-8deg);
		}
		60% {
			transform: scale(0.9) rotate(5deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bounce {
			animation: none;
		}
	}
</style>
