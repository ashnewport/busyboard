<script lang="ts">
	import { RAINBOW, SPECIALS } from '../core/paints.ts';

	// Shared paint definitions, drawn once for the whole app. Coordinates are in the 400 × 400
	// space of the pictures, so a stroke or region gets the same sheen wherever it is.
	const twinkles = [
		[8, 10, 0], [30, 6, 0.6], [22, 26, 1.2], [4, 32, 0.3], [36, 34, 0.9], [16, 18, 1.5]
	];
</script>

<svg class="defs" aria-hidden="true" width="0" height="0">
	<defs>
		{#each SPECIALS as s (s.id)}
			{#if s.kind === 'metal' && s.stops}
				<linearGradient id="paint-{s.id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="80" y2="80" spreadMethod="reflect">
					{#each s.stops as c, i (i)}
						<stop offset={i / (s.stops.length - 1)} stop-color={c} />
					{/each}
				</linearGradient>
			{:else if s.id === 'rainbow'}
				<linearGradient id="paint-rainbow" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="400">
					{#each RAINBOW as c, i (i)}
						<stop offset={i / (RAINBOW.length - 1)} stop-color={c} />
					{/each}
				</linearGradient>
			{:else}
				<pattern id="paint-{s.id}" patternUnits="userSpaceOnUse" width="40" height="40">
					<rect width="40" height="40" fill={s.base} />
					{#each twinkles as [x, y, delay], i (i)}
						<path d="M{x} {y - 3}L{x + 1} {y - 1}L{x + 3} {y}L{x + 1} {y + 1}L{x} {y + 3}L{x - 1} {y + 1}L{x - 3} {y}L{x - 1} {y - 1}Z" fill="#fff">
							<animate attributeName="opacity" values="1;0.15;1" dur="1.8s" begin="{delay}s" repeatCount="indefinite" />
						</path>
					{/each}
				</pattern>
			{/if}
		{/each}
	</defs>
</svg>

<style>
	.defs {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
	}
</style>
