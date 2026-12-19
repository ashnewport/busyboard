<script lang="ts">
	import HomeButton from './HomeButton.svelte';
	import Sorter2D from './Sorter2D.svelte';
	import Sorter3D from './Sorter3D.svelte';
	import { viewOf } from './state.svelte.ts';
	import ViewToggle from './ViewToggle.svelte';

	let webglFailed = $state(false);
</script>

<HomeButton />
{#if !webglFailed}
	<ViewToggle game="sorter" />
{/if}
{#if viewOf('sorter') === '3d' && !webglFailed}
	<Sorter3D onfail={() => (webglFailed = true)} />
{:else}
	<Sorter2D />
{/if}
