<script lang="ts">
	import { RAINBOW, SPECIALS } from '../core/paints.ts';

	/** Twinkle only when a shown picture uses a special paint: idle animations cost every frame. */
	let { animate = false }: { animate?: boolean } = $props();

	// Shared paint definitions, drawn once for the whole app. Metal and rainbow fills stretch over
	// each region; brush strokes in those paints are coloured along their length instead (bands()).
	// Patterns use the 400 × 400 space of the pictures.
	// Glitter flecks for metals: a see-through layer drawn over the metal's sheen.
	// A fixed scatter (a sine hash), so it looks random but never changes.
	const hash = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
	const flecks = Array.from({ length: 16 }, (_, i) => ({
		x: (2 + hash(i + 1) * 46).toFixed(1),
		y: (2 + hash(i + 101) * 46).toFixed(1),
		r: i % 3 ? 1.1 : 1.8,
		delay: ((i * 0.37) % 1.6).toFixed(2)
	}));
	const twinkles = [
		[8, 10, 0], [30, 6, 0.6], [22, 26, 1.2], [4, 32, 0.3], [36, 34, 0.9], [16, 18, 1.5]
	];
</script>

<svg class="defs" aria-hidden="true" width="0" height="0">
	<defs>
		<pattern id="paint-flecks" patternUnits="userSpaceOnUse" width="50" height="50">
			{#each flecks as f, i (i)}
				<circle cx={f.x} cy={f.y} r={f.r} fill={i % 4 ? '#fff' : '#fff6c8'}>
					{#if animate}<animate attributeName="opacity" values="0.9;0.2;0.9" dur="1.4s" begin="{f.delay}s" repeatCount="indefinite" />{/if}
				</circle>
			{/each}
			<path d="M25 21L26 24L29 25L26 26L25 29L24 26L21 25L24 24Z" fill="#fff">
				{#if animate}<animate attributeName="opacity" values="1;0;1" dur="2.2s" repeatCount="indefinite" />{/if}
			</path>
		</pattern>
		{#each SPECIALS as s (s.id)}
			{#if s.kind === 'metal' && s.stops}
				<linearGradient id="paint-{s.id}" x1="0" y1="0" x2="0.5" y2="0.5" spreadMethod="reflect">
					{#each s.stops as c, i (i)}
						<stop offset={i / (s.stops.length - 1)} stop-color={c} />
					{/each}
				</linearGradient>
			{:else if s.id === 'rainbow'}
				<linearGradient id="paint-rainbow" x1="0" y1="0" x2="1" y2="1">
					{#each RAINBOW as c, i (i)}
						<stop offset={i / (RAINBOW.length - 1)} stop-color={c} />
					{/each}
				</linearGradient>
			{:else}
				<pattern id="paint-{s.id}" patternUnits="userSpaceOnUse" width="40" height="40">
					<rect width="40" height="40" fill={s.base} />
					{#each twinkles as [x, y, delay], i (i)}
						<path d="M{x} {y - 3}L{x + 1} {y - 1}L{x + 3} {y}L{x + 1} {y + 1}L{x} {y + 3}L{x - 1} {y + 1}L{x - 3} {y}L{x - 1} {y - 1}Z" fill="#fff">
							{#if animate}<animate attributeName="opacity" values="1;0.15;1" dur="1.8s" begin="{delay}s" repeatCount="indefinite" />{/if}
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
