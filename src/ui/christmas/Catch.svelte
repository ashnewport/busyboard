<script lang="ts">
	import { palette } from '../../core/palette.ts';
	import { onMount } from 'svelte';
	import { play } from '../../audio/engine.ts';
	import { best, canvasGame, emoji, type CanvasGame } from '../canvasGame.ts';
	import { burst, party } from '../confetti.ts';
	import GameShell from '../kit/GameShell.svelte';
	import Hud from '../kit/Hud.svelte';
	import StarJar from '../kit/StarJar.svelte';
	import { buzz } from '../state.svelte.ts';
	import Emoji from '../kit/Emoji.svelte';

	// Catch the presents: move Santa's sack along the bottom; presents score, coal takes one away.
	const GIFTS = ['🎁', '🧸', '🍬', '⭐', '🎀', '🍪', '🪀', '🚂'];

	let canvas: HTMLCanvasElement;
	let score = $state(0);
	let top = $state(best('catch'));
	// Stars that have landed in the jar. It follows the score down too: coal takes one back out.
	let jarred = $state(0);
	let jarEl = $state<HTMLElement>();

	interface Item {
		x: number;
		y: number;
		speed: number;
		spin: number;
		angle: number;
		char: string;
		coal: boolean;
	}
	/** A star flying from the sack to the jar; t runs from 0 to 1. */
	interface Flyer {
		x: number;
		y: number;
		tx: number;
		ty: number;
		t: number;
	}
	/** A house on the near skyline, in units of the skyline's own period. */
	interface House {
		x: number;
		w: number;
		h: number;
		chimney: number;
		lit: boolean;
	}

	// Game state stays outside Svelte's reactivity: it changes every frame.
	let items: Item[] = [];
	let flyers: Flyer[] = [];
	// happy and sooty count down after a catch: a squash-and-hop for presents, a wobble for coal.
	let sack = { x: 0, target: 0, sooty: 0, happy: 0 };
	let drift = 0;
	let spawnIn = 0;
	let elapsed = 0;
	// A row of houses that repeats seamlessly: x and w add up to 1 across the row.
	const houses: House[] = [];
	for (let x = 0; x < 1; ) {
		const w = Math.min(1 - x, 0.07 + Math.random() * 0.06);
		houses.push({ x, w, h: 0.5 + Math.random() * 0.6, chimney: Math.random(), lit: Math.random() < 0.6 });
		x += w + 0.01;
	}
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
				// Start a whole item above the top edge (it is at most one size across, spinning), so
				// it slides into view rather than appearing half-drawn.
				y: -size * 1.2,
				speed: h * (0.22 + pace * 0.25) * (0.85 + Math.random() * 0.3),
				spin: (Math.random() - 0.5) * 3,
				angle: 0,
				char: GIFTS[Math.floor(Math.random() * GIFTS.length)],
				coal: Math.random() < 0.2
			});
		}

		sack.x += (sack.target - sack.x) * Math.min(1, dt * 14);
		sack.sooty = Math.max(0, sack.sooty - dt);
		sack.happy = Math.max(0, sack.happy - dt);
		drift += dt;

		for (const f of flyers) {
			f.t += dt * 1.4;
			if (f.t >= 1) jarred = Math.min(score, jarred + 1);
		}
		flyers = flyers.filter((f) => f.t < 1);

		for (const it of items) {
			it.y += it.speed * dt;
			it.angle += it.spin * dt;
		}
		items = items.filter((it) => {
			const caught = it.y > sackY - size * 0.6 && it.y < sackY + size * 0.2 && Math.abs(it.x - sack.x) < sackW / 2;
			if (caught) {
				if (it.coal) {
					score = Math.max(0, score - 1);
					jarred = Math.max(0, jarred - 1);
					sack.sooty = 0.8;
					void play('thud');
				} else {
					score++;
					sack.happy = 0.6;
					fly(it.x, sackY - size * 0.4);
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
		skyline(ctx, w, h - size * 0.5, size);
		ctx.fillStyle = '#f4f8ff';
		ctx.fillRect(0, h - size * 0.5, w, size * 0.5);

		for (const it of items) {
			ctx.save();
			ctx.translate(it.x, it.y);
			ctx.rotate(it.angle);
			if (it.coal) drawCoal(ctx, size);
			else emoji(ctx, it.char, 0, 0, size);
			ctx.restore();
		}

		// Stars on their way to the jar, along a curve that rises first.
		for (const f of flyers) {
			const e = 1 - (1 - f.t) ** 2;
			const x = f.x + (f.tx - f.x) * e;
			const y = f.y + (f.ty - f.y) * e - Math.sin(f.t * Math.PI) * size * 1.5;
			emoji(ctx, '⭐', x, y, size * (0.6 - f.t * 0.25));
		}

		// The sack: a brown bag with a red tie. A present squashes it, then it springs up in a little
		// hop that settles; coal makes it sag and wobble.
		const p = 1 - sack.happy / 0.6;
		const sq = sack.happy ? 1 + Math.sin(p * Math.PI * 3) * (1 - p) * 0.2 : 1;
		const hop = sack.happy ? Math.max(0, Math.sin((p - 0.15) * Math.PI * 1.4)) * size * 0.25 : 0;
		const q = sack.sooty / 0.8;
		ctx.save();
		ctx.translate(sack.x, sackY - hop + q * size * 0.15 + size * 0.75);
		ctx.rotate(Math.sin((1 - q) * Math.PI * 6) * q * 0.2);
		ctx.scale(sq, 1 / sq);
		ctx.translate(0, -size * 0.75);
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

	/** A lump of coal: dark facets with a lighter edge, so it reads against the night sky. */
	function drawCoal(ctx: CanvasRenderingContext2D, size: number) {
		ctx.fillStyle = palette.ink;
		ctx.strokeStyle = '#8a8fa8';
		ctx.lineWidth = Math.max(2, size * 0.05);
		ctx.lineJoin = 'round';
		ctx.beginPath();
		for (let i = 0; i < 7; i++) {
			const a = (i / 7) * Math.PI * 2;
			const r = size * (0.36 + ((i * 37) % 5) * 0.03);
			ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		}
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#5b5870';
		ctx.beginPath();
		ctx.moveTo(-size * 0.2, -size * 0.12);
		ctx.lineTo(-size * 0.04, -size * 0.26);
		ctx.lineTo(size * 0.06, -size * 0.1);
		ctx.closePath();
		ctx.fill();
	}

	/**
	 * Snowy hills far off and a row of rooftops nearer, drifting slowly at different speeds, so the
	 * night has some depth. Both layers repeat across their own width.
	 */
	function skyline(ctx: CanvasRenderingContext2D, w: number, base: number, size: number) {
		// Far hills: a gentle wave, slow.
		const far = drift * 6;
		ctx.fillStyle = '#3a5a9a';
		ctx.beginPath();
		ctx.moveTo(0, base);
		for (let x = 0; x <= w + 20; x += 20) {
			const t = x + far;
			ctx.lineTo(x, base - size * (1.9 + Math.sin(t / (size * 4)) * 0.5 + Math.sin(t / (size * 1.7)) * 0.2));
		}
		ctx.lineTo(w, base);
		ctx.fill();

		// Near rooftops with snowy roofs, chimneys and a few warm windows, a little faster.
		const span = Math.max(w, size * 16);
		const off = (drift * 14) % span;
		const unit = size * 1.1;
		for (const shift of [-off, span - off]) {
			for (const house of houses) {
				const x = shift + house.x * span;
				const hw = house.w * span;
				if (x > w || x + hw < 0) continue;
				const wall = house.h * unit;
				const roof = hw * 0.35;
				const top = base - wall;
				ctx.fillStyle = '#26386b';
				if (house.chimney < 0.5) ctx.fillRect(x + hw * (0.2 + house.chimney * 0.5), top - roof * 0.9, hw * 0.12, roof);
				ctx.beginPath();
				ctx.moveTo(x, base);
				ctx.lineTo(x, top);
				ctx.lineTo(x + hw / 2, top - roof);
				ctx.lineTo(x + hw, top);
				ctx.lineTo(x + hw, base);
				ctx.fill();
				// Snow along the roof.
				ctx.strokeStyle = '#e8f0ff';
				ctx.lineWidth = Math.max(3, size * 0.1);
				ctx.lineCap = 'round';
				ctx.beginPath();
				ctx.moveTo(x + 2, top);
				ctx.lineTo(x + hw / 2, top - roof);
				ctx.lineTo(x + hw - 2, top);
				ctx.stroke();
				if (house.lit) {
					ctx.fillStyle = `${palette.sun}bb`;
					const s = Math.min(hw * 0.22, unit * 0.22);
					ctx.fillRect(x + hw / 2 - s / 2, top + wall * 0.25, s, s);
				}
			}
		}
	}

	/** Sends a star from (x, y) to the jar. */
	function fly(x: number, y: number) {
		if (!jarEl) return;
		const c = canvas.getBoundingClientRect();
		const j = jarEl.getBoundingClientRect();
		flyers.push({ x, y, tx: j.left + j.width / 2 - c.left, ty: j.top + j.height / 2 - c.top, t: 0 });
	}

	let game: CanvasGame;
	onMount(() => {
		game = canvasGame(canvas, step, (g) => {
			if (!sack.x) sack.x = sack.target = g.width / 2;
		});
		// Start loading every present's picture now, so the first of each is drawn whole.
		for (const c of [...GIFTS, '⭐']) emoji(game.ctx, c, -999, -999, 1);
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
			<StarJar count={jarred} {score} label="{score} points" bind:el={jarEl} />
			<span class="best"><Emoji text="🏆" /> {top}</span>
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
