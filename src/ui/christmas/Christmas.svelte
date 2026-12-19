<script lang="ts">
	import { find } from '../games.ts';
	import Lazy from '../kit/Lazy.svelte';
	import Page from '../kit/Page.svelte';
	import Tile from '../kit/Tile.svelte';
	import TileGrid from '../kit/TileGrid.svelte';
	import { route } from '../state.svelte.ts';
	import Scene from '../kit/Scene.svelte';
	import Snow from './Snow.svelte';

	const hub = find('christmas')!;
	const game = $derived(hub.children!.find((g) => g.id === route.path.split('/')[1]));
</script>

{#if game}
	{#key game.id}
		<Lazy {game} />
	{/key}
{:else}
	<div class="backdrop" aria-hidden="true">
		<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><Snow count={40} width={400} height={800} /></svg>
	</div>
	<Page title="Christmas" back="#/">
		<TileGrid label="Christmas games" min={200}>
			{#each hub.children! as g (g.id)}
				<Tile href="#/christmas/{g.id}" label={g.label} tone={g.tone}>
					{#snippet art()}<Scene emoji={g.scene} />{/snippet}
				</Tile>
			{/each}
		</TileGrid>
	</Page>
{/if}

<style>
	/* A wintry sky with falling snow behind the hub. */
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: -1;
		background: linear-gradient(color-mix(in srgb, var(--sky) 45%, var(--bg)), color-mix(in srgb, var(--sky) 12%, var(--surface)));
	}

	svg {
		width: 100%;
		height: 100%;
	}
</style>
