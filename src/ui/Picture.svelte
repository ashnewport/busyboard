<script lang="ts" module>
	let next = 0;
</script>

<script lang="ts">
	import type { Stroke } from '../core/colouring.ts';
	import { hasFlecks, paintValue } from '../core/paints.ts';
	import { BLANK, type Picture } from '../core/pictures.ts';

	let {
		picture,
		fills = {},
		strokes = [],
		svg = $bindable()
	}: { picture: Picture; fills?: Record<string, string>; strokes?: Stroke[]; svg?: SVGSVGElement } = $props();

	const uid = `pic${next++}`;
	// Each region is drawn with its own strokes, then its outline, so a later region covers both.
	const byRegion = $derived.by(() => {
		const groups: Record<string, Stroke[]> = {};
		for (const s of strokes) (groups[s.region] ??= []).push(s);
		return groups;
	});
</script>

<svg bind:this={svg} viewBox="0 0 400 400" aria-hidden="true">
	<defs>
		{#each picture.regions as r (r.id)}
			{#if byRegion[r.id]}
				<clipPath id="{uid}-{r.id}"><path d={r.d} /></clipPath>
			{/if}
		{/each}
	</defs>
	{#each picture.regions as r (r.id)}
		<path class="fill" data-region={r.id} d={r.d} fill={paintValue(fills[r.id] ?? BLANK)} />
		{#if hasFlecks(fills[r.id] ?? BLANK)}
			<path class="flecks" d={r.d} fill="url(#paint-flecks)" />
		{/if}
		{#if byRegion[r.id]}
			<g clip-path="url(#{uid}-{r.id})">
				{#each byRegion[r.id] ?? [] as s, i (i)}
					<path class="stroke" d={s.d} stroke={paintValue(s.paint)} stroke-width={s.size} />
					{#if hasFlecks(s.paint)}
						<path class="glint" d={s.d} stroke="url(#paint-flecks)" stroke-width={s.size} />
					{/if}
				{/each}
			</g>
		{/if}
		<path class="line" d={r.d} />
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

	.fill {
		transition: fill 0.25s;
		transform-box: fill-box;
		transform-origin: center;
	}

	.flecks {
		pointer-events: none;
	}

	.stroke,
	.glint {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}

	.line {
		fill: none;
		stroke: #2b2140;
		stroke-width: 5;
		stroke-linejoin: round;
		pointer-events: none;
	}
</style>
