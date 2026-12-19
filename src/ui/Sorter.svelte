<script lang="ts">
	import { play } from '../audio/engine.ts';
	import HomeButton from './HomeButton.svelte';
	import Sorter2D from './Sorter2D.svelte';
	import Sorter3D from './Sorter3D.svelte';
	import { buzz, viewOf } from './state.svelte.ts';
	import ViewToggle from './ViewToggle.svelte';

	let webglFailed = $state(false);
	let round = $state(0);

	function reset() {
		round++;
		void play('swoosh');
		buzz();
	}
</script>

<HomeButton />
<button class="reset" aria-label="Start again" onclick={reset}>🔄</button>
{#if !webglFailed}
	<ViewToggle game="sorter" />
{/if}
{#key round}
	{#if viewOf('sorter') === '3d' && !webglFailed}
		<Sorter3D onfail={() => (webglFailed = true)} />
	{:else}
		<Sorter2D />
	{/if}
{/key}

<style>
	.reset {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		right: calc(max(12px, env(safe-area-inset-right)) + 156px);
		z-index: 10;
		width: 72px;
		height: 72px;
		border: none;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		font-size: 36px;
		cursor: pointer;
	}
</style>
