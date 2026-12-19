<script lang="ts">
	import { play } from '../../audio/engine.ts';
	import { loadPlaced, savePlaced, type DropRule, type Placed } from '../../core/stickers.ts';
	import { party } from '../confetti.ts';
	import StickerScene from '../StickerScene.svelte';
	import { buzz } from '../state.svelte.ts';
	import Snow from './Snow.svelte';

	const KEY = 'busyboard.tree';
	const stickers = [
		{ id: 'bauble-red', label: 'Red bauble', colour: '#ef476f' },
		{ id: 'bauble-gold', label: 'Gold bauble', colour: '#ffd166' },
		{ id: 'bauble-blue', label: 'Blue bauble', colour: '#118ab2' },
		{ id: 'bauble-purple', label: 'Purple bauble', colour: '#9b5de5' },
		{ id: 'light', label: 'Fairy light', colour: '#ff8a3d' },
		{ id: 'star', label: 'Star', emoji: '⭐' },
		{ id: 'bell', label: 'Bell', emoji: '🔔' },
		{ id: 'candy', label: 'Candy cane', emoji: '🍬' },
		{ id: 'bow', label: 'Bow', emoji: '🎀' },
		{ id: 'snowflake', label: 'Snowflake', emoji: '❄️' },
		{ id: 'present', label: 'Present', emoji: '🎁' },
		{ id: 'teddy', label: 'Teddy', emoji: '🧸' }
	];
	type Sticker = (typeof stickers)[number];
	const LIGHT_COLOURS = ['#ff8a3d', '#06d6a0', '#ef476f', '#ffd166', '#8ecae6'];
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

<div class="controls">
	<button class="switch" aria-pressed={lit} aria-label="Lights" onclick={toggle}>{lit ? '🌟' : '💡'}</button>
	<button aria-label="Start again" onclick={clear}>🔄</button>
</div>
<main class="game" class:lit>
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
				<text class:twinkle={s.id === 'star'} class="emoji" style:--delay="0s" font-size={s.id === 'star' ? 56 : 44} text-anchor="middle" dominant-baseline="central">{s.emoji}</text>
			{/if}
		{/snippet}
	</StickerScene>
</main>

<style>
	.game {
		position: fixed;
		inset: calc(max(12px, env(safe-area-inset-top)) + 84px) 12px 12px;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(150px, 30%);
		grid-template-rows: minmax(0, 1fr);
		gap: 16px;
	}

	@media (orientation: portrait) {
		.game {
			grid-template-columns: none;
			grid-template-rows: minmax(0, 1fr) auto;
		}
	}

	.controls {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		right: max(12px, env(safe-area-inset-right));
		z-index: 10;
		display: flex;
		gap: 10px;
	}

	.controls button {
		width: 72px;
		height: 72px;
		border: none;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		font-size: 36px;
		cursor: pointer;
	}

	.switch[aria-pressed='true'] {
		background: #fff3b0;
		box-shadow: 0 0 0 4px var(--accent), 0 4px 0 #0002;
	}

	.emoji {
		user-select: none;
	}

	/* Lit: baubles, lights and the star glow and twinkle, each a little out of step. */
	.lit :global(.twinkle) {
		animation: twinkle 1.2s var(--delay) ease-in-out infinite alternate;
	}

	.lit :global(.bulb) {
		filter: drop-shadow(0 0 6px #fff);
	}

	@keyframes twinkle {
		from {
			opacity: 1;
			filter: drop-shadow(0 0 8px #fff8);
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
