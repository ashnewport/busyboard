<script lang="ts">
	import { play } from '../../audio/engine.ts';
	import { loadPlaced, savePlaced, type DropRule, type Placed } from '../../core/stickers.ts';
	import { party } from '../confetti.ts';
	import StickerScene from '../StickerScene.svelte';
	import { buzz } from '../state.svelte.ts';
	import Snow from './Snow.svelte';

	const KEY = 'busyboard.snowman';
	// The three snowballs stack in order, biggest first; everything else goes anywhere.
	const BALLS = [
		{ id: 'ball-big', r: 72, x: 200, y: 392, tray: 30 },
		{ id: 'ball-mid', r: 54, x: 200, y: 274, tray: 24 },
		{ id: 'ball-small', r: 40, x: 200, y: 186, tray: 18 }
	];
	const stickers = [
		{ id: 'ball-big', label: 'Big snowball' },
		{ id: 'ball-mid', label: 'Middle snowball' },
		{ id: 'ball-small', label: 'Small snowball' },
		{ id: 'hat', label: 'Hat', emoji: '🎩' },
		{ id: 'carrot', label: 'Carrot nose' },
		{ id: 'coal', label: 'Coal eye or button' },
		{ id: 'scarf', label: 'Scarf' },
		{ id: 'twig-left', label: 'Left arm' },
		{ id: 'twig-right', label: 'Right arm' },
		{ id: 'mittens', label: 'Mittens', emoji: '🧤' },
		{ id: 'bird', label: 'Robin', emoji: '🐦' }
	];
	type Sticker = (typeof stickers)[number];

	let placed: Placed[] = $state(loadPlaced(KEY, stickers.map((s) => s.id)));
	const stacked = $derived(BALLS.filter((b) => placed.some((p) => p.id === b.id)).length);

	const rule: DropRule = (id, x, y, others) => {
		const ball = BALLS.findIndex((b) => b.id === id);
		if (ball < 0) return { x, y };
		const next = BALLS.filter((b) => others.some((p) => p.id === b.id)).length;
		return ball === next ? { x: BALLS[ball].x, y: BALLS[ball].y } : undefined;
	};

	function changed(p?: Placed) {
		savePlaced(KEY, () => placed);
		if (p?.id === 'ball-small') {
			party();
			setTimeout(() => void play('tada'), 300);
		}
	}

	function clear() {
		placed = [];
		changed();
		void play('swoosh');
		buzz();
	}

	const isBall = (id: string) => id.startsWith('ball');
</script>

<div class="controls">
	<button aria-label="Start again" onclick={clear}>🔄</button>
</div>
<main class="game">
	<StickerScene
		{stickers}
		bind:placed
		{rule}
		available={(id) => !isBall(id) || (!placed.some((p) => p.id === id) && BALLS[stacked]?.id === id)}
		locked={(p) => isBall(p.id)}
		onchange={changed}
	>
		{#snippet scene()}
			<rect width="400" height="500" rx="24" fill="#bde0fe" />
			<circle cx="70" cy="70" r="34" fill="#ffd166" />
			<path d="M0 400Q120 360 240 390T400 380V500H0Z" fill="#f4f8ff" />
			<path d="M0 450Q200 420 400 450V500H0Z" fill="#e3ecfb" />
			{#each BALLS.slice(stacked, stacked + 1) as b (b.id)}
				<!-- Where the next snowball goes. -->
				<circle cx={b.x} cy={b.y} r={b.r} fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 10" />
			{/each}
			<Snow count={18} />
		{/snippet}
		{#snippet sticker(s: Sticker)}
			{#if isBall(s.id)}
				{@const b = BALLS.find((b) => b.id === s.id)!}
				<!-- In the tray, balls are drawn smaller so they fit. Placed balls are full size. -->
				<g class="ball" style:--tray-scale={b.tray / b.r}>
					<circle r={b.r} fill="#fff" stroke="#7fa6d9" stroke-width="5" />
					<ellipse cx={-b.r * 0.3} cy={-b.r * 0.35} rx={b.r * 0.3} ry={b.r * 0.2} fill="#fff" />
					<path d="M{-b.r * 0.8} {b.r * 0.3}A{b.r} {b.r} 0 0 0 {b.r * 0.8} {b.r * 0.3}" fill="none" stroke="#dbe7f7" stroke-width="6" />
				</g>
			{:else if s.id === 'carrot'}
				<path d="M-6 -7L30 0L-6 7Z" fill="#ff8a3d" stroke="#c85f1a" stroke-width="2" stroke-linejoin="round" />
			{:else if s.id === 'coal'}
				<circle r="8" fill="#2b2140" />
			{:else if s.id === 'scarf'}
				<path d="M-48 -10Q0 6 48 -10L50 6Q0 22 -50 6Z M18 4L30 44L14 46L6 8Z" fill="#ef476f" stroke="#b5304f" stroke-width="2" stroke-linejoin="round" />
			{:else if s.id === 'twig-left' || s.id === 'twig-right'}
				<g transform="scale({s.id === 'twig-left' ? -1 : 1} 1)" stroke="#7a4b2a" stroke-width="5" stroke-linecap="round" fill="none">
					<path d="M-34 14L34 -14M14 -6L22 -24M2 0L-4 -16" />
				</g>
			{:else}
				<text font-size="44" text-anchor="middle" dominant-baseline="central">{s.emoji}</text>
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

	/* Tray buttons draw stickers in a 100-unit box, so big snowballs shrink to fit there. */
	:global(.tray) .ball {
		scale: var(--tray-scale);
	}
</style>
