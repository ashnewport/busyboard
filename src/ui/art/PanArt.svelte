<script lang="ts">
	import { palette } from '../../core/palette.ts';

	// Tile art for the steel drums: two chrome pans with coloured dents, and a pair of sticks.
	const tones = [palette.coral, palette.tangerine, palette.sun, palette.mint, palette.sky, palette.lilac];
</script>

<svg viewBox="0 0 120 90" aria-hidden="true">
	<defs>
		<radialGradient id="pan-art-chrome" cx="45%" cy="40%">
			<stop offset="0" stop-color={palette.surface} />
			<stop offset="0.7" stop-color={palette.line} />
			<stop offset="1" stop-color={palette.inkSoft} />
		</radialGradient>
	</defs>
	<ellipse cx="60" cy="82" rx="50" ry="5" fill={palette.ink} opacity="0.16" />
	{#each [32, 88] as cx, p (p)}
		<rect x={cx - 24} y="46" width="48" height="26" rx="6" fill={palette.inkSoft} />
		<circle {cx} cy="46" r="25" fill="url(#pan-art-chrome)" stroke={palette.inkSoft} stroke-width="3" />
		{#each tones as t, k (k)}
			{@const a = Math.PI / 2 + (k / 6) * Math.PI * 2 + p * 0.5}
			<circle cx={cx + Math.cos(a) * 14} cy={46 + Math.sin(a) * 14} r="5" fill={t} />
		{/each}
	{/each}
	<g stroke={palette.woodLip} stroke-width="3" stroke-linecap="round">
		<line x1="44" y1="14" x2="64" y2="30" />
		<line x1="78" y1="12" x2="62" y2="30" />
	</g>
	<circle cx="64" cy="30" r="4" fill={palette.blush} />
	<circle cx="62" cy="30" r="4" fill={palette.blush} />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		padding: 6%;
	}
</style>
