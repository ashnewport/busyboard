<script lang="ts">
	import { setView, viewOf } from './state.svelte.ts';

	let { game }: { game: string } = $props();
	const view = $derived(viewOf(game));
</script>

<div class="toggle" role="group" aria-label="View">
	<button aria-pressed={view === '2d'} onclick={() => setView(game, '2d')}>2D</button>
	<button aria-pressed={view === '3d'} onclick={() => setView(game, '3d')}>3D</button>
</div>

<style>
	.toggle {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		right: max(12px, env(safe-area-inset-right));
		z-index: 10;
		display: flex;
		padding: 6px;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
	}

	button {
		min-width: 64px;
		height: 60px;
		border: none;
		border-radius: 999px;
		background: none;
		font: inherit;
		font-size: 1.4rem;
		font-weight: 800;
		color: var(--ink);
		cursor: pointer;
	}

	button[aria-pressed='true'] {
		background: var(--accent);
		color: #fff;
	}
</style>
