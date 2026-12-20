<script lang="ts" module>
	let next = 0;
</script>

<script lang="ts">
	import type { Stroke } from '../core/colouring.ts';
	import { bands, cycle, hasFlecks, paintValue } from '../core/paints.ts';
	import { BLANK, type Picture } from '../core/pictures.ts';

	let {
		picture,
		fills = {},
		strokes = [],
		live,
		svg = $bindable()
	}: { picture: Picture; fills?: Record<string, string>; strokes?: Stroke[]; live?: Stroke; svg?: SVGSVGElement } = $props();

	const uid = `pic${next++}`;
	// Each region is drawn with its own strokes, then its outline, so a later region covers both.
	// The stroke being drawn is kept apart, so each brush move redraws only that stroke.
	const saved = $derived.by(() => {
		const groups: Record<string, Stroke[]> = {};
		for (const s of strokes) (groups[s.region] ??= []).push(s);
		return groups;
	});
	const byRegion = $derived(live ? { ...saved, [live.region]: [...(saved[live.region] ?? []), live] } : saved);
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
					{#if cycle(s.paint)}
						<!-- Flat-ended bands, so colours flow into each other. Underneath, a round-capped line
							fills the bends between bands and rounds off the start, and the last band, round-capped,
							rounds off the end. -->
						{@const parts = bands(s.d, s.paint)}
						<path class="stroke" d={s.d} stroke={parts[0].colour} stroke-width={s.size} />
						<path class="stroke" d={parts.at(-1)!.d} stroke={parts.at(-1)!.colour} stroke-width={s.size} />
						{#each parts as b, j (j)}
							<path class="stroke band" d={b.d} stroke={b.colour} stroke-width={s.size} />
						{/each}
					{:else}
						<path class="stroke" d={s.d} stroke={paintValue(s.paint)} stroke-width={s.size} />
					{/if}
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
		background: var(--texture), var(--surface);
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

	.band {
		stroke-linecap: butt;
	}

	.line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 5;
		stroke-linejoin: round;
		pointer-events: none;
	}
</style>
