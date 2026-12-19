<script lang="ts">
	import { GAMES } from './games.ts';
	import IconButton from './kit/IconButton.svelte';
	import Page from './kit/Page.svelte';
	import Scene from './kit/Scene.svelte';
	import Tile from './kit/Tile.svelte';
	import TileGrid from './kit/TileGrid.svelte';
	import Wordmark from './kit/Wordmark.svelte';
</script>

<Page title="Busy Board">
	{#snippet heading()}<Wordmark text="Busy Board" />{/snippet}
	{#snippet corner()}
		<span class="parent"><IconButton label="Settings" icon="settings" href="#/settings" size="parent" hold /></span>
	{/snippet}
	<TileGrid label="Games" min={150} max={4}>
		{#each GAMES as g (g.id)}
			<Tile href="#/{g.id}" label={g.label} tone={g.tone}>
				{#snippet art()}{#if g.art}<g.art />{:else}<Scene emoji={g.scene} />{/if}{/snippet}
			</Tile>
		{/each}
	</TileGrid>
</Page>

<style>
	.parent {
		display: block;
		opacity: 0.7;
	}
</style>
