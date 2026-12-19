<script lang="ts">
	import { find } from '../games.ts';
	import Lazy from '../kit/Lazy.svelte';
	import Page from '../kit/Page.svelte';
	import Tile from '../kit/Tile.svelte';
	import TileGrid from '../kit/TileGrid.svelte';
	import { route } from '../state.svelte.ts';
	import Emoji from '../kit/Emoji.svelte';

	const hub = find('christmas')!;
	const game = $derived(hub.children!.find((g) => g.id === route.path.split('/')[1]));
</script>

{#if game}
	{#key game.id}
		<Lazy {game} />
	{/key}
{:else}
	<Page title="Christmas" back="#/">
		<TileGrid label="Christmas games" min={240}>
			{#each hub.children! as g (g.id)}
				<Tile href="#/christmas/{g.id}" label={g.label} tone={g.tone}>
					{#snippet art()}<Emoji text={g.icon} />{/snippet}
				</Tile>
			{/each}
		</TileGrid>
	</Page>
{/if}
