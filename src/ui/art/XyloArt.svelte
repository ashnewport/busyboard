<script lang="ts">
	import { palette } from '../../core/palette.ts';

	// Tile art for the xylophone: rainbow bars on two rails, with a mallet.
	const tones = [palette.coral, palette.tangerine, palette.sun, palette.mint, palette.sky, palette.lilac];
</script>

<svg viewBox="0 0 120 90" aria-hidden="true">
	<ellipse cx="60" cy="80" rx="46" ry="5" fill={palette.ink} opacity="0.16" />
	<rect x="10" y="30" width="100" height="6" rx="3" fill={palette.woodLip} />
	<rect x="10" y="58" width="100" height="6" rx="3" fill={palette.woodLip} />
	{#each tones as t, i (i)}
		{@const h = 62 - i * 6}
		<rect x={14 + i * 16} y={47 - h / 2} width="13" height={h} rx="4" fill={t} />
		<circle cx={20.5 + i * 16} cy={47 - h / 2 + 6} r="2" fill={palette.surface} />
		<circle cx={20.5 + i * 16} cy={47 + h / 2 - 6} r="2" fill={palette.surface} />
	{/each}
	<g transform="rotate(-35 92 22)">
		<rect x="70" y="20" width="34" height="4" rx="2" fill={palette.woodLip} />
		<circle cx="68" cy="22" r="7" fill={palette.blush} />
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		padding: 6%;
	}
</style>
