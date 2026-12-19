<script lang="ts">
	import { palette } from '../../core/palette.ts';
	import { play } from '../../audio/engine.ts';
	import { loadPlaced, savePlaced, type DropRule, type Placed } from '../../core/stickers.ts';
	import { party } from '../confetti.ts';
	import GameShell from '../kit/GameShell.svelte';
	import IconButton from '../kit/IconButton.svelte';
	import StickerScene from '../StickerScene.svelte';
	import { buzz } from '../state.svelte.ts';
	import Snow from './Snow.svelte';
	import Emoji from '../kit/Emoji.svelte';
	import SvgEmoji from '../kit/SvgEmoji.svelte';

	const KEY = 'busyboard.tree';
	const stickers = [
		{ id: 'bauble-red', label: 'Red bauble', colour: palette.coral },
		{ id: 'bauble-gold', label: 'Gold bauble', colour: palette.sun },
		{ id: 'bauble-blue', label: 'Blue bauble', colour: palette.ocean },
		{ id: 'bauble-purple', label: 'Purple bauble', colour: palette.lilac },
		{ id: 'light', label: 'Fairy light', colour: palette.tangerine },
		{ id: 'star', label: 'Star', emoji: '⭐' },
		{ id: 'bell', label: 'Bell', emoji: '🔔' },
		{ id: 'candy', label: 'Candy cane', emoji: '🍬' },
		{ id: 'bow', label: 'Bow', emoji: '🎀' },
		{ id: 'snowflake', label: 'Snowflake', emoji: '❄️' },
		{ id: 'present', label: 'Present', emoji: '🎁' },
		{ id: 'teddy', label: 'Teddy', emoji: '🧸' }
	];
	type Sticker = (typeof stickers)[number];
	const LIGHT_COLOURS = [palette.tangerine, palette.mint, palette.coral, palette.sun, palette.sky];
	const TOP = { x: 200, y: 62 };

	let placed: Placed[] = $state(loadPlaced(KEY, stickers.map((s) => s.id)));
	let lit = $state(false);

	// Only one star, and it jumps to the top when dropped near it.
	const rule: DropRule = (id, x, y, others) => {
		if (id !== 'star') return { x, y };
		if (others.some((p) => p.id === 'star')) return undefined;
		return Math.hypot(x - TOP.x, y - TOP.y) < 80 ? TOP : { x, y };
	};

	function save() {
		savePlaced(KEY, () => placed);
	}

	function toggle() {
		lit = !lit;
		buzz();
		if (lit) {
			void play('jingle');
			party();
		} else void play('click');
	}

	function clear() {
		placed = [];
		lit = false;
		save();
		void play('swoosh');
		buzz();
	}
</script>

<GameShell back="#/christmas">
	{#snippet controls()}
		<IconButton label="Lights" pressed={lit} onclick={toggle}><Emoji text={lit ? '🌟' : '💡'} /></IconButton>
		<IconButton label="Start again" icon="restart" onclick={clear} hold />
	{/snippet}
<div class="game" class:lit>
	<StickerScene {stickers} bind:placed {rule} available={(id) => id !== 'star' || !placed.some((p) => p.id === 'star')} onchange={save}>
		{#snippet scene()}
			<defs>
				<linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="#1d2b5a" />
					<stop offset="1" stop-color="#3d5a99" />
				</linearGradient>
			</defs>
			<rect width="400" height="500" rx="24" fill="url(#night)" />
			<circle cx="330" cy="70" r="28" fill="#fff6d6" />
			<circle cx="342" cy="62" r="24" fill="#2a3b70" />
			<path d="M0 440Q200 410 400 440V500H0Z" fill="#f4f8ff" />
			<rect x="182" y="400" width="36" height="48" rx="4" fill="#9c6644" />
			<path d="M200 70L300 210H100Z" fill="#2d9a5c" />
			<path d="M200 140L330 300H70Z" fill="#2d9a5c" />
			<path d="M200 220L360 410H40Z" fill="#2d9a5c" />
			<path d="M200 70L300 210H100ZM200 140L330 300H70ZM200 220L360 410H40Z" fill="none" stroke="#1e6e41" stroke-width="6" stroke-linejoin="round" />
			<Snow />
		{/snippet}
		{#snippet sticker(s: Sticker, p: Placed | undefined)}
			{#if s.id.startsWith('bauble')}
				<g class="twinkle" style:--delay="{((p?.uid ?? 0) % 5) * 0.3}s">
					<rect x="-6" y="-26" width="12" height="9" rx="2" fill="#adb5bd" />
					<circle r="20" fill={s.colour} stroke="#0003" stroke-width="2" />
					<ellipse cx="-7" cy="-7" rx="6" ry="4" fill="#fff8" />
				</g>
			{:else if s.id === 'light'}
				{@const c = LIGHT_COLOURS[(p?.uid ?? 0) % LIGHT_COLOURS.length]}
				<g class="twinkle bulb" style:--delay="{((p?.uid ?? 0) % 4) * 0.25}s">
					<rect x="-4" y="-18" width="8" height="7" rx="1" fill="#495057" />
					<ellipse cy="0" rx="9" ry="13" fill={c} />
				</g>
			{:else}
				<g class:twinkle={s.id === 'star'} style:--delay="0s"><SvgEmoji char={s.emoji!} size={s.id === 'star' ? 60 : 48} /></g>
			{/if}
		{/snippet}
	</StickerScene>
</div>
</GameShell>

<style>
	.game {
		display: contents;
	}

	/* Lit: baubles, lights and the star glow and twinkle, each a little out of step. */
	.lit :global(.twinkle) {
		animation: twinkle 1.2s var(--delay) ease-in-out infinite alternate;
	}

	.lit :global(.bulb) {
		filter: drop-shadow(0 0 6px var(--surface));
	}

	@keyframes twinkle {
		from {
			opacity: 1;
			filter: drop-shadow(0 0 8px rgb(255 255 255 / 0.5));
		}
		to {
			opacity: 0.55;
			filter: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lit :global(.twinkle) {
			animation: none;
		}
	}
</style>
