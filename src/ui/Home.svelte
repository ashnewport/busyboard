<script lang="ts">
	import { popIn } from './motion.ts';
	import { buzz } from './state.svelte.ts';

	const games = [
		{ id: 'board', label: 'Busy Board', emoji: '🧸', color: '#ff8a3d' },
		{ id: 'sounds', label: 'Sounds', emoji: '🎵', color: '#06d6a0' },
		{ id: 'colour', label: 'Colouring', emoji: '🎨', color: '#9b5de5' },
		{ id: 'jigsaw', label: 'Jigsaw', emoji: '🧩', color: '#118ab2' },
		{ id: 'sorter', label: 'Shapes', emoji: '🔺', color: '#ef476f' },
		{ id: 'christmas', label: 'Christmas', emoji: '🎄', color: '#ffd166' },
		{ id: 'jets', label: 'Dino Jets', emoji: '✈️', color: '#8ecae6' }
	];
</script>

<main>
	<h1>Busyboard</h1>
	<nav use:popIn>
		{#each games as g (g.id)}
			<a href="#/{g.id}" style:--tile={g.color} onclick={buzz}>
				<span class="emoji" aria-hidden="true">{g.emoji}</span>
				<span>{g.label}</span>
			</a>
		{/each}
	</nav>
	<a class="settings" href="#/settings" aria-label="Settings">⚙️</a>
</main>

<style>
	main {
		max-width: 720px;
		margin: 0 auto;
		padding: max(16px, env(safe-area-inset-top)) 16px 32px;
	}

	h1 {
		margin: 8px 0 20px;
		text-align: center;
		font-size: clamp(2rem, 7vw, 3.5rem);
	}

	nav {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
		gap: 16px;
	}

	nav a {
		display: flex;
		align-items: center;
		gap: 16px;
		min-height: 112px;
		padding: 16px 24px;
		border-radius: 28px;
		background: var(--tile);
		box-shadow: 0 6px 0 #0003;
		color: var(--ink);
		font-size: 1.8rem;
		font-weight: 800;
		text-decoration: none;
	}

	nav a:active {
		transform: translateY(4px);
		box-shadow: 0 2px 0 #0003;
	}

	.emoji {
		font-size: 64px;
		line-height: 1;
	}

	.settings {
		display: block;
		width: fit-content;
		margin: 32px auto 0;
		font-size: 40px;
		text-decoration: none;
		opacity: 0.6;
	}
</style>
