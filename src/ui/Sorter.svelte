<script lang="ts">
	import { play } from '../audio/engine.ts';
	import GameShell from './kit/GameShell.svelte';
	import IconButton from './kit/IconButton.svelte';
	import Sorter2D from './Sorter2D.svelte';
	import Sorter3D from './Sorter3D.svelte';
	import { viewOf } from './state.svelte.ts';
	import ViewToggle from './ViewToggle.svelte';

	let webglFailed = $state(false);
	let round = $state(0);

	function reset() {
		round++;
		void play('swoosh');
	}
</script>

<GameShell>
	{#snippet controls()}
		<IconButton label="Start again" icon="restart" onclick={reset} hold />
	{/snippet}
	{#snippet parent()}
		{#if !webglFailed}<ViewToggle game="sorter" />{/if}
	{/snippet}
	{#key round}
		{#if viewOf('sorter') === '3d' && !webglFailed}
			<Sorter3D onfail={() => (webglFailed = true)} />
		{:else}
			<Sorter2D />
		{/if}
	{/key}
</GameShell>
