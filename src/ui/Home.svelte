<script lang="ts">
	import { GAMES } from './games.ts';
	import IconButton from './kit/IconButton.svelte';
	import Page from './kit/Page.svelte';
	import Tile from './kit/Tile.svelte';
	import TileGrid from './kit/TileGrid.svelte';
	import Emoji from './kit/Emoji.svelte';
</script>

<Page title="Busyboard">
	<TileGrid label="Games">
		{#each GAMES as g (g.id)}
			<Tile href="#/{g.id}" label={g.label} tone={g.tone}>
				{#snippet art()}<Emoji text={g.icon} />{/snippet}
			</Tile>
		{/each}
	</TileGrid>
	<div class="parent">
		<IconButton label="Settings" icon="settings" href="#/settings" size="parent" hold />
	</div>
</Page>

<style>
	.parent {
		display: flex;
		justify-content: center;
		margin-top: var(--space-6);
		opacity: 0.7;
	}
</style>
