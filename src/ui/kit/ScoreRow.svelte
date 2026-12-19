<script lang="ts">
	import Emoji from './Emoji.svelte';

	// A score a child can see without reading: a row of `of` pictures that fills one per point.
	// A full row stays full for that point, then starts again. Decorative: the number beside it is
	// what screen readers hear.
	let { count, icon = '⭐', of = 10 }: { count: number; icon?: string; of?: number } = $props();
	const filled = $derived(count > 0 && count % of === 0 ? of : Math.max(0, count) % of);
</script>

<span class="row" aria-hidden="true">
	{#each { length: of }, i (i)}
		<span class="slot" class:on={i < filled}><Emoji text={icon} /></span>
	{/each}
</span>

<style>
	.row {
		display: flex;
		justify-content: center;
		gap: 2px;
		font-size: 0.8em;
	}

	.slot {
		display: grid;
		opacity: 0.18;
		filter: grayscale(1);
		transition:
			opacity var(--dur-ui) var(--ease-out),
			scale var(--dur-ui) var(--ease-spring);
	}

	.slot.on {
		opacity: 1;
		filter: none;
		scale: 1.1;
	}
</style>
