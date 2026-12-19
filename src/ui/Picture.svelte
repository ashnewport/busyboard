<script lang="ts">
	import { BLANK, type Picture } from '../core/pictures.ts';

	let { picture, fills = {}, svg = $bindable() }: { picture: Picture; fills?: Record<string, string>; svg?: SVGSVGElement } = $props();
</script>

<svg bind:this={svg} viewBox="0 0 400 400" aria-hidden="true">
	{#each picture.regions as r (r.id)}
		<path data-region={r.id} d={r.d} fill={fills[r.id] ?? BLANK} />
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 24px;
		background: #fff;
	}

	path {
		stroke: #2b2140;
		stroke-width: 5;
		stroke-linejoin: round;
		transition: fill 0.25s;
		transform-box: fill-box;
		transform-origin: center;
	}
</style>
