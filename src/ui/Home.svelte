<script lang="ts">
	import { categories } from '../core/catalog.ts';
	import { buzz } from './state.svelte.ts';
</script>

<main>
	<h1>Busyboard</h1>
	<nav>
		<a href="#/board" style:--tile="#ff8a3d" onclick={buzz}>
			<span class="emoji" aria-hidden="true">🧸</span>
			<span>Busy Board</span>
		</a>
		{#each categories as c (c.id)}
			<a href="#/{c.id}" style:--tile={c.color} onclick={buzz}>
				<span class="emoji" aria-hidden="true">{c.emoji}</span>
				<span>{c.label}</span>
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
