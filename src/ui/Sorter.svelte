<script lang="ts">
	import { play } from '../audio/engine.ts';
	import GameShell from './kit/GameShell.svelte';
	import Celebrate from './kit/Celebrate.svelte';
	import IconButton from './kit/IconButton.svelte';
	import Sorter2D from './Sorter2D.svelte';
	import Sorter3D from './Sorter3D.svelte';
	import { viewOf } from './state.svelte.ts';
	import ViewToggle from './ViewToggle.svelte';

	let webglFailed = $state(false);
	let round = $state(0);
	let finished = $state(false);

	function reset() {
		round++;
		finished = false;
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
			<Sorter3D onfail={() => (webglFailed = true)} onfinish={() => (finished = true)} />
		{:else}
			<Sorter2D onfinish={() => (finished = true)} />
		{/if}
	{/key}
</GameShell>
{#if finished}
	<Celebrate actions={[{ label: 'Again', emoji: '🔁', onclick: reset }]} />
{/if}
