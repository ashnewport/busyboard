<script lang="ts">
	import Icon from './kit/Icon.svelte';
	import Segmented from './kit/Segmented.svelte';
	import { setView, viewOf } from './state.svelte.ts';

	// Flat or 3D, remembered per game. A parent control, so it is small.
	let { game }: { game: string } = $props();
	const options = [
		{ value: '2d' as const, label: '2D' },
		{ value: '3d' as const, label: '3D' }
	];
</script>

<Segmented label="View" size="parent" bare {options} value={viewOf(game)} onchange={(v) => setView(game, v)}>
	{#snippet face(v)}<Icon name={v === '2d' ? 'flat' : 'cube'} size={24} />{/snippet}
</Segmented>
