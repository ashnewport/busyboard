<script lang="ts">
	import { palette } from '../../core/palette.ts';
	import { onMount } from 'svelte';
	import { play } from '../../audio/engine.ts';
	import { best, canvasGame, emoji, type CanvasGame } from '../canvasGame.ts';
	import { burst, party } from '../confetti.ts';
	import GameShell from '../kit/GameShell.svelte';
	import Hud from '../kit/Hud.svelte';
	import ScoreRow from '../kit/ScoreRow.svelte';
	import { buzz } from '../state.svelte.ts';
	import Emoji from '../kit/Emoji.svelte';

	// Catch the presents: move Santa's sack along the bottom; presents score, coal takes one away.
	const GIFTS = ['🎁', '🧸', '🍬', '⭐', '🎀', '🍪', '🪀', '🚂'];

	let canvas: HTMLCanvasElement;
	let score = $state(0);
	let top = $state(best('catch'));

	interface Item {
		x: number;
		y: number;
		speed: number;
		spin: number;
		angle: number;
		char: string;
		coal: boolean;
	}

	// Game state stays outside Svelte's reactivity: it changes every frame.
	let items: Item[] = [];
	let sack = { x: 0, target: 0, sooty: 0, squash: 0 };
	let spawnIn = 0;
	let elapsed = 0;
	const flakes = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5, v: 0.03 + Math.random() * 0.05 }));

	function step(dt: number, g: CanvasGame) {
		const { ctx, width: w, height: h } = g;
		const size = Math.max(36, Math.min(w, h) * 0.09);
		const sackW = size * 2.2;
		const sackY = h - size * 1.3;
		elapsed += dt;

		// Spawn faster and fall faster as time goes on, gently.
		spawnIn -= dt;
		if (spawnIn <= 0 && dt > 0) {
			const pace = Math.min(1, elapsed / 90);
			spawnIn = 1 - pace * 0.5;
			items.push({
				x: size + Math.random() * (w - 2 * size),
				y: -size,
				speed: h * (0.22 + pace * 0.25) * (0.85 + Math.random() * 0.3),
				spin: (Math.random() - 0.5) * 3,
				angle: 0,
				char: GIFTS[Math.floor(Math.random() * GIFTS.length)],
				coal: Math.random() < 0.2
			});
		}

		sack.x += (sack.target - sack.x) * Math.min(1, dt * 14);
		sack.sooty = Math.max(0, sack.sooty - dt);
		sack.squash = Math.max(0, sack.squash - dt * 3);

		for (const it of items) {
			it.y += it.speed * dt;
			it.angle += it.spin * dt;
		}
		items = items.filter((it) => {
			const caught = it.y > sackY - size * 0.6 && it.y < sackY + size * 0.2 && Math.abs(it.x - sack.x) < sackW / 2;
			if (caught) {
				if (it.coal) {
					score = Math.max(0, score - 1);
					sack.sooty = 0.8;
					void play('thud');
				} else {
					score++;
					sack.squash = 1;
					void play('coin');
					if (score % 10 === 0) {
						party();
						void play('jingle');
					} else burst(6);
					top = best('catch', score);
				}
				buzz();
				return false;
			}
			return it.y < h + size;
		});

		// Night sky and snow.
		const sky = ctx.createLinearGradient(0, 0, 0, h);
		sky.addColorStop(0, '#1d2b5a');
		sky.addColorStop(1, '#4a6fb0');
		ctx.fillStyle = sky;
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = '#ffffffcc';
		for (const f of flakes) {
			f.y = (f.y + f.v * dt) % 1;
			ctx.beginPath();
			ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = '#f4f8ff';
		ctx.fillRect(0, h - size * 0.5, w, size * 0.5);

		for (const it of items) {
			ctx.save();
			ctx.translate(it.x, it.y);
			ctx.rotate(it.angle);
			if (it.coal) {
				ctx.fillStyle = palette.ink;
				ctx.beginPath();
				for (let i = 0; i < 7; i++) {
					const a = (i / 7) * Math.PI * 2;
					const r = size * (0.38 + ((i * 37) % 5) * 0.03);
					ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
				}
				ctx.fill();
			} else emoji(ctx, it.char, 0, 0, size);
			ctx.restore();
		}

		// The sack: a brown bag with a red tie, squashing a little when it catches.
		const sq = 1 + Math.sin(sack.squash * Math.PI) * 0.12;
		ctx.save();
		ctx.translate(sack.x, sackY);
		ctx.scale(sq, 1 / sq);
		ctx.fillStyle = sack.sooty ? '#5a4632' : '#b07a45';
		ctx.beginPath();
		ctx.moveTo(-sackW / 2, -size * 0.3);
		ctx.quadraticCurveTo(-sackW / 2 - size * 0.2, size * 0.7, 0, size * 0.75);
		ctx.quadraticCurveTo(sackW / 2 + size * 0.2, size * 0.7, sackW / 2, -size * 0.3);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = palette.coral;
		ctx.fillRect(-sackW / 2, -size * 0.38, sackW, size * 0.18);
		ctx.restore();
	}

	let game: CanvasGame;
	onMount(() => {
		game = canvasGame(canvas, step, (g) => {
			if (!sack.x) sack.x = sack.target = g.width / 2;
		});
		game.start();
		return () => game.dispose();
	});

	function aim(e: PointerEvent) {
		const r = canvas.getBoundingClientRect();
		sack.target = Math.min(r.width, Math.max(0, e.clientX - r.left));
	}

	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowLeft') sack.target -= 60;
		if (e.key === 'ArrowRight') sack.target += 60;
		sack.target = Math.min(game.width, Math.max(0, sack.target));
	}
</script>

<svelte:window onkeydown={key} />
<GameShell back="#/christmas" overlay>
	{#snippet controls()}
		<Hud>
			<span><Emoji text="🎁" /> {score}</span>
			<span class="best"><Emoji text="🏆" /> {top}</span>
			{#snippet below()}<ScoreRow count={score} icon="🎁" />{/snippet}
		</Hud>
	{/snippet}
	<canvas bind:this={canvas} onpointerdown={aim} onpointermove={aim} aria-label="Catch the presents: move the sack with your finger, or the arrow keys"></canvas>
</GameShell>

<style>
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
		cursor: pointer;
	}

	.best {
		color: var(--ink-soft);
		font-size: 1.1rem;
	}
</style>
