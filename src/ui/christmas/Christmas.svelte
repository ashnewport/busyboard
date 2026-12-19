<script lang="ts">
	import HomeButton from '../HomeButton.svelte';
	import { popIn } from '../motion.ts';
	import { buzz, route } from '../state.svelte.ts';
	import Catch from './Catch.svelte';
	import Snowman from './Snowman.svelte';
	import Tree from './Tree.svelte';

	const games = [
		{ id: 'tree', label: 'Decorate the tree', emoji: '🎄', color: '#06d6a0' },
		{ id: 'catch', label: 'Catch the presents', emoji: '🎁', color: '#ef476f' },
		{ id: 'snowman', label: 'Build a snowman', emoji: '⛄', color: '#8ecae6' }
	];
	const which = $derived(route.path.split('/')[1]);
</script>

<HomeButton href={which ? '#/christmas' : '#/'} />
{#if which === 'tree'}
	<Tree />
{:else if which === 'catch'}
	<Catch />
{:else if which === 'snowman'}
	<Snowman />
{:else}
	<main>
		<h1>Christmas</h1>
		<nav use:popIn>
			{#each games as g (g.id)}
				<a href="#/christmas/{g.id}" style:--tile={g.color} onclick={buzz}>
					<span class="emoji" aria-hidden="true">{g.emoji}</span>
					<span>{g.label}</span>
				</a>
			{/each}
		</nav>
	</main>
{/if}

<style>
	main {
		max-width: 720px;
		margin: 0 auto;
		padding: max(16px, env(safe-area-inset-top)) 16px 32px;
	}

	h1 {
		margin: 12px 0 20px;
		min-height: 56px;
		text-align: center;
		font-size: clamp(1.8rem, 6vw, 3rem);
	}

	nav {
		display: grid;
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
</style>
