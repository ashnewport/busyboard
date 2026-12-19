<script lang="ts">
	import { palette } from '../core/palette.ts';
	import { ABACUS_BEADS, type WidgetDef } from '../core/board.ts';
	import SvgEmoji from '../ui/kit/SvgEmoji.svelte';

	let { def, state }: { def: WidgetDef; state: number } = $props();

	const c = $derived(def.color);
	const on = $derived(state % 2 === 1);

	const SECTORS = [palette.coral, palette.sun, palette.mint, palette.ocean, palette.lilac, palette.tangerine];
	function sector(i: number, n: number, r: number) {
		const a0 = (i / n) * Math.PI * 2;
		const a1 = ((i + 1) / n) * Math.PI * 2;
		return `M0 0 L${r * Math.sin(a0)} ${-r * Math.cos(a0)} A${r} ${r} 0 0 1 ${r * Math.sin(a1)} ${-r * Math.cos(a1)}Z`;
	}
</script>

{#snippet gear(cx: number, cy: number, r: number, teeth: number, angle: number, fill: string)}
	<g transform="translate({cx} {cy})">
		<g class="move" style:transform="rotate({angle}deg)" style:transform-origin="0 0">
			{#each Array(teeth) as _, i (i)}
				<rect x="-7" y={-r - 11} width="14" height="16" rx="3" {fill} transform="rotate({(360 / teeth) * i})" />
			{/each}
			<circle {r} {fill} />
			<circle r={r * 0.35} fill={palette.bg} />
		</g>
	</g>
{/snippet}

<svg viewBox="0 0 200 200" aria-hidden="true">
	{#if def.kind === 'switch'}
		<circle cx="100" cy="55" r="46" fill="#ffe066" class="fade" opacity={on ? 0.45 : 0} />
		<circle cx="100" cy="55" r="30" fill={on ? '#ffe066' : '#dee2e6'} class="fade" />
		<rect x="88" y="82" width="24" height="16" rx="4" fill="#8d99ae" />
		<rect x="66" y="108" width="68" height="84" rx="14" fill="#fff" stroke="#0002" stroke-width="3" />
		<rect x="84" y="120" width="32" height="60" rx="10" fill="#e9ecef" />
		<rect x="87" y="124" width="26" height="26" rx="8" fill={c} class="move" style:transform="translateY({on ? 0 : 26}px)" />
	{:else if def.kind === 'button'}
		{#key state}
			<circle cx="100" cy="110" r="80" fill={c} class:flash={state > 0} opacity="0" />
		{/key}
		<ellipse cx="100" cy="150" rx="74" ry="24" fill={palette.ink} />
		{#key state}
			<g class:press={state > 0}>
				<rect x="40" y="105" width="120" height="40" fill="#b5214a" />
				<ellipse cx="100" cy="145" rx="60" ry="20" fill="#b5214a" />
				<ellipse cx="100" cy="105" rx="60" ry="20" fill={c} />
				<ellipse cx="82" cy="100" rx="18" ry="6" fill="#fff6" />
			</g>
		{/key}
	{:else if def.kind === 'doorbell'}
		<rect x="62" y="30" width="76" height="150" rx="38" fill="#fff" stroke="#0002" stroke-width="3" />
		{#key state}
			<g class:wiggle={state > 0}><SvgEmoji char="🔔" x={100} y={76} size={52} /></g>
		{/key}
		<circle cx="100" cy="138" r="24" fill={c} stroke="#0002" stroke-width="4" />
	{:else if def.kind === 'toggle'}
		<circle cx="100" cy="62" r="36" fill={on ? palette.mint : palette.coral} opacity="0.3" class="fade" />
		<circle cx="100" cy="62" r="22" fill={on ? palette.mint : palette.coral} class="fade" />
		<rect x="45" y="115" width="110" height="54" rx="27" fill={on ? c : '#ced4da'} class="fade" />
		<circle cx="72" cy="142" r="22" fill="#fff" class="move" style:transform="translateX({on ? 56 : 0}px)" />
	{:else if def.kind === 'bolt'}
		<rect x="18" y="76" width="78" height="48" rx="8" fill="#adb5bd" />
		<rect x="140" y="76" width="44" height="48" rx="8" fill="#adb5bd" />
		<rect x="150" y="88" width="24" height="24" rx="4" fill="#495057" />
		<g class="move" style:transform="translateX({on ? -36 : 0}px)">
			<rect x="50" y="90" width="114" height="20" rx="10" fill="#dee2e6" stroke="#0003" stroke-width="2" />
			<rect x="82" y="62" width="18" height="38" rx="9" fill={c} />
		</g>
		<SvgEmoji char={on ? '🔓' : '🔒'} x={100} y={158} size={36} />
	{:else if def.kind === 'latch'}
		<rect x="20" y="20" width="76" height="160" rx="8" fill={palette.wood} />
		<rect x="104" y="20" width="76" height="160" rx="8" fill={palette.wood} />
		<rect x="40" y="82" width="36" height="36" rx="6" fill="#adb5bd" />
		<circle cx="150" cy="100" r="13" fill="none" stroke="#495057" stroke-width="7" />
		<g class="move" style:transform="rotate({on ? -70 : 0}deg)" style:transform-origin="58px 100px" style:transform-box="view-box">
			<path d="M58 100 H146 q8 0 8 -10" fill="none" stroke={c} stroke-width="10" stroke-linecap="round" />
		</g>
		<circle cx="58" cy="100" r="8" fill="#495057" />
	{:else if def.kind === 'padlock'}
		<g class="move" style:transform="translateY({on ? -22 : 0}px)">
			<path d="M72 100 V62 a28 28 0 0 1 56 0 V100" fill="none" stroke="#adb5bd" stroke-width="14" />
		</g>
		<rect x="50" y="92" width="100" height="84" rx="16" fill={c} />
		<circle cx="100" cy="124" r="10" fill={palette.ink} />
		<rect x="95" y="128" width="10" height="24" rx="4" fill={palette.ink} />
	{:else if def.kind === 'door'}
		<rect x="40" y="24" width="120" height="156" rx="10" fill={palette.ink} />
		{#if def.reveal}<SvgEmoji char={def.reveal.emoji} x={100} y={100} size={76} />{/if}
		<g class="move door" style:transform="scaleX({on ? 0.12 : 1})" style:transform-origin="40px 0" style:transform-box="view-box">
			<rect x="40" y="24" width="120" height="156" rx="10" fill={c} stroke="#0002" stroke-width="3" />
			<rect x="56" y="42" width="88" height="52" rx="6" fill="#fff3" />
			<rect x="56" y="110" width="88" height="52" rx="6" fill="#fff3" />
			<circle cx="142" cy="104" r="8" fill={palette.sun} />
		</g>
	{:else if def.kind === 'spinner'}
		<g transform="translate(100 110)">
			<g class="spin" style:transform="rotate({state * 690}deg)" style:transform-origin="0 0">
				{#each SECTORS as fill, i (i)}
					<path d={sector(i, SECTORS.length, 72)} {fill} />
				{/each}
			</g>
			<circle r="16" fill="#fff" stroke="#0002" stroke-width="3" />
		</g>
		<path d="M88 22 H112 L100 46Z" fill={palette.ink} />
	{:else if def.kind === 'gears'}
		{@render gear(78, 122, 42, 10, state * 36, c)}
		{@render gear(140, 62, 26, 7, -state * 36 * (10 / 7) + 25, palette.coral)}
	{:else if def.kind === 'abacus'}
		<rect x="16" y="30" width="168" height="140" rx="12" fill="none" stroke="#9c6644" stroke-width="10" />
		{#each [palette.coral, palette.ocean, palette.mint] as fill, row (row)}
			<line x1="22" x2="178" y1={64 + row * 36} y2={64 + row * 36} stroke="#9c6644" stroke-width="4" />
			{#each Array(ABACUS_BEADS) as _, i (i)}
				<ellipse
					cx={40 + i * 20}
					cy={64 + row * 36}
					rx="10"
					ry="14"
					{fill}
					class="move"
					style:transform="translateX({i >= ABACUS_BEADS - state ? 40 : 0}px)"
				/>
			{/each}
		{/each}
	{:else if def.kind === 'zip'}
		<rect x="30" y="20" width="140" height="170" rx="14" fill={c} />
		<line x1="100" y1="24" x2="100" y2="186" stroke="#fff8" stroke-width="10" stroke-dasharray="4 4" />
		<path d="M70 24 H130 L100 170Z" fill={palette.ink} class="move" style:transform="scaleY({on ? 1 : 0})" style:transform-origin="100px 24px" style:transform-box="view-box" />
		<g class="move" style:transform="translateY({on ? 130 : 0}px)">
			<rect x="88" y="22" width="24" height="22" rx="5" fill="#ced4da" stroke="#0003" stroke-width="2" />
			<rect x="92" y="40" width="16" height="22" rx="6" fill="#ced4da" stroke="#0003" stroke-width="2" />
		</g>
	{:else if def.kind === 'buckle'}
		<rect x="4" y="82" width="66" height="36" rx="6" fill={c} />
		<rect x="56" y="70" width="46" height="60" rx="10" fill={palette.ink} />
		<rect x="64" y="80" width="30" height="40" rx="6" fill="#495057" />
		<g class="move" style:transform="translateX({on ? 0 : 30}px)">
			<rect x="76" y="86" width="40" height="28" rx="6" fill="#ced4da" />
			<rect x="110" y="82" width="56" height="36" rx="6" fill={c} />
		</g>
	{:else if def.kind === 'velcro'}
		<rect x="30" y="112" width="140" height="40" rx="10" fill="#e9ecef" stroke="#adb5bd" stroke-width="3" stroke-dasharray="3 3" />
		<g class="move" style:transform="rotate({on ? -40 : 0}deg)" style:transform-origin="30px 132px" style:transform-box="view-box">
			<rect x="30" y="112" width="150" height="40" rx="10" fill={c} stroke="#0002" stroke-width="3" />
			<circle cx="164" cy="132" r="8" fill="#fff8" />
		</g>
	{:else if def.kind === 'laces'}
		<SvgEmoji char="👟" x={100} y={108} size={128} />
		<g class="fade" opacity={on ? 1 : 0} fill="none" stroke={c} stroke-width="7" stroke-linecap="round">
			<path d="M100 72 c-30 -30 -40 10 0 0 c30 -30 40 10 0 0" />
			<path d="M100 72 l-14 26 M100 72 l14 26" />
		</g>
		<g class="fade" opacity={on ? 0 : 1} fill="none" stroke={c} stroke-width="7" stroke-linecap="round">
			<path d="M96 74 q-30 20 -40 60 M104 74 q30 20 40 60" />
		</g>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.move {
		transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.spin {
		transition: transform 1.4s cubic-bezier(0.15, 0.8, 0.3, 1);
	}

	.fade {
		transition:
			opacity 0.3s,
			fill 0.3s;
	}

	.press {
		animation: press 0.25s ease-out;
	}

	@keyframes press {
		40% {
			transform: translateY(10px);
		}
	}

	.flash {
		animation: flash 0.5s ease-out;
	}

	@keyframes flash {
		0% {
			opacity: 0.5;
		}
	}

	.wiggle {
		transform-box: fill-box;
		transform-origin: 50% 10%;
		animation: wiggle 0.8s ease-in-out;
	}

	@keyframes wiggle {
		20%,
		60% {
			transform: rotate(18deg);
		}
		40%,
		80% {
			transform: rotate(-18deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.move,
		.spin {
			transition-duration: 0.01s;
		}

		.press,
		.flash,
		.wiggle {
			animation: none;
		}
	}
</style>
