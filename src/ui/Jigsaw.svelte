<script lang="ts">
	import gsap from 'gsap';
	import { untrack } from 'svelte';
	import { play } from '../audio/engine.ts';
	import { makeEdges, nearHome, piecePath, scatter, spot, type Piece } from '../core/jigsaw.ts';
	import { pictures } from '../core/pictures.ts';
	import { burst, party } from './confetti.ts';
	import HomeButton from './HomeButton.svelte';
	import { popIn } from './motion.ts';
	import Picture from './Picture.svelte';
	import { buzz, route } from './state.svelte.ts';
	import Zoomable from './Zoomable.svelte';

	const SIZES = [2, 3, 4];
	const PAD = 0.3; // room around a cell for its tabs, in cells

	let n = $state(2);
	let width = $state(0);
	let height = $state(0);
	let pieces: Piece[] = $state([]);
	let top = $state(1);
	let done = $state(false);
	let scale = $state(1);

	const picture = $derived(pictures.find((p) => route.path === `jigsaw/${p.id}`));
	const edges = $derived(makeEdges(n, (picture ? pictures.indexOf(picture) : 0) * 10 + n));
	const paths = $derived(Array.from({ length: n * n }, (_, i) => piecePath(i % n, Math.floor(i / n), n, edges)));

	// Layout: the board on the left (or top, in portrait) and a tray for loose pieces beside it.
	const layout = $derived.by(() => {
		const m = 16;
		if (width >= height) {
			const cell = Math.max(10, Math.min((height - 2 * m) / n, (width * 0.5 - 2 * m) / n));
			const bx = m;
			const by = (height - n * cell) / 2;
			const tray = { x: bx + n * cell + 2 * m, y: m, w: width - (bx + n * cell + 3 * m), h: height - 2 * m };
			return { cell, bx, by, tray };
		}
		const cell = Math.max(10, Math.min((width - 2 * m) / n, (height * 0.55 - m) / n));
		const bx = (width - n * cell) / 2;
		const by = m;
		const tray = { x: m, y: by + n * cell + 2 * m, w: width - 2 * m, h: height - (by + n * cell + 3 * m) };
		return { cell, bx, by, tray };
	});

	/** The tray in cell units relative to the board, inset so tabs stay on screen. */
	const trayCells = $derived({
		x: (layout.tray.x - layout.bx) / layout.cell + PAD,
		y: (layout.tray.y - layout.by) / layout.cell + PAD,
		w: layout.tray.w / layout.cell - 2 * PAD,
		h: layout.tray.h / layout.cell - 2 * PAD
	});

	function start() {
		if (!width) return;
		pieces = scatter(n, trayCells, Math.floor(Math.random() * 1e9));
		done = false;
	}

	// Start a new puzzle when the picture or size changes, once the page has a size.
	$effect(() => {
		void picture;
		void n;
		if (width && pieces.length !== n * n) start();
	});

	// Keep loose pieces on screen when the window changes shape. Only the layout triggers this:
	// if piece moves did, a piece dragged out of the tray would be thrown straight back.
	$effect(() => {
		const { cell, bx, by } = layout;
		const t = trayCells;
		const minX = -bx / cell + PAD;
		const maxX = (width - bx) / cell - 1 - PAD;
		const minY = -by / cell + PAD;
		const maxY = (height - by) / cell - 1 - PAD;
		untrack(() => {
			for (const p of pieces) {
				if (!p.placed && (p.x < minX || p.x > maxX || p.y < minY || p.y > maxY)) Object.assign(p, spot(t));
			}
		});
	});

	let drag: { piece: Piece; px: number; py: number; x: number; y: number } | undefined;

	function down(e: PointerEvent, piece: Piece) {
		if (piece.placed || done) return;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		drag = { piece, px: e.clientX, py: e.clientY, x: piece.x, y: piece.y };
		gsap.killTweensOf(piece);
		piece.z = ++top;
		void play('click-high');
		buzz();
	}

	function move(e: PointerEvent) {
		if (!drag) return;
		// Screen pixels are bigger than layout pixels when zoomed in.
		drag.piece.x = drag.x + (e.clientX - drag.px) / layout.cell / scale;
		drag.piece.y = drag.y + (e.clientY - drag.py) / layout.cell / scale;
	}

	function up() {
		if (!drag) return;
		const piece = drag.piece;
		drag = undefined;
		if (!nearHome(piece)) return void play('pat');
		piece.placed = true;
		piece.z = 0;
		gsap.to(piece, { x: piece.col, y: piece.row, duration: 0.25, ease: 'back.out(2)' });
		void play('snap');
		buzz();
		burst(10);
		if (pieces.every((p) => p.placed)) {
			done = true;
			party();
			setTimeout(() => void play('tada'), 300);
		}
	}

	function resize(size: number) {
		n = size;
		pieces = [];
		buzz();
	}
</script>

<HomeButton />
{#if picture}
	<div class="sizes" role="group" aria-label="Pieces">
		{#each SIZES as s (s)}
			<button aria-pressed={n === s} aria-label="{s * s} pieces" onclick={() => resize(s)}>{s * s}</button>
		{/each}
	</div>
	<main class="play">
		<Zoomable fill bind:scale>
		<div class="inner" bind:clientWidth={width} bind:clientHeight={height}>
		{#if width}
			<svg
				class="ghost"
				style:left="{layout.bx}px"
				style:top="{layout.by}px"
				style:width="{n * layout.cell}px"
				style:height="{n * layout.cell}px"
				viewBox="0 0 {n} {n}"
				aria-hidden="true"
			>
				<g transform="scale({n / 400})" opacity={done ? 1 : 0.2}>
					{#each picture.regions as r (r.id)}
						<path d={r.d} fill={picture.colours[r.id]} />
					{/each}
				</g>
				{#if !done}
					{#each paths as d, i (i)}
						<path {d} fill="none" stroke="#2b2140" stroke-opacity="0.25" stroke-width="0.02" />
					{/each}
				{/if}
			</svg>
			{#each pieces as piece, i (i)}
				{@const d = paths[piece.row * n + piece.col]}
				<svg
					class="piece"
					class:placed={piece.placed}
					style:width="{(1 + 2 * PAD) * layout.cell}px"
					style:height="{(1 + 2 * PAD) * layout.cell}px"
					style:transform="translate({layout.bx + (piece.x - PAD) * layout.cell}px, {layout.by + (piece.y - PAD) * layout.cell}px)"
					style:z-index={piece.z ?? 1}
					viewBox="{piece.col - PAD} {piece.row - PAD} {1 + 2 * PAD} {1 + 2 * PAD}"
					aria-hidden="true"
					opacity={done ? 0 : 1}
				>
					<clipPath id="piece-{i}"><path {d} /></clipPath>
					<g
						class="grab"
						data-nopan
						clip-path="url(#piece-{i})"
						role="presentation"
						onpointerdown={(e) => down(e, piece)}
						onpointermove={move}
						onpointerup={up}
						onpointercancel={up}
					>
						<rect x="0" y="0" width={n} height={n} fill="#fff" />
						<g transform="scale({n / 400})">
							{#each picture.regions as r (r.id)}
								<path d={r.d} fill={picture.colours[r.id]} />
							{/each}
						</g>
					</g>
					<path {d} fill="none" stroke="#2b2140" stroke-width="0.025" />
				</svg>
			{/each}
		{/if}
		</div>
		</Zoomable>
	</main>
{:else}
	<main class="chooser">
		<h1>Jigsaw</h1>
		<div class="grid" use:popIn>
			{#each pictures as p (p.id)}
				<a href="#/jigsaw/{p.id}" aria-label={p.label} onclick={buzz}>
					<Picture picture={p} fills={p.colours} />
				</a>
			{/each}
		</div>
	</main>
{/if}

<style>
	.chooser {
		max-width: 960px;
		margin: 0 auto;
		padding: max(16px, env(safe-area-inset-top)) 16px 32px;
	}

	h1 {
		margin: 12px 0 20px;
		min-height: 56px;
		text-align: center;
		font-size: clamp(1.8rem, 6vw, 3rem);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(40vw, 200px), 1fr));
		gap: 16px;
	}

	.grid a {
		display: block;
		aspect-ratio: 1;
		border-radius: 28px;
		box-shadow: 0 6px 0 #0003;
	}

	.play {
		position: fixed;
		inset: calc(max(12px, env(safe-area-inset-top)) + 84px) 0 0;
		overflow: hidden;
		touch-action: none;
	}

	.inner {
		position: relative;
		height: 100%;
		overflow: hidden;
	}

	.ghost {
		position: absolute;
		border-radius: 8px;
		background: #fff;
		box-shadow: 0 6px 0 #0002;
		transition: opacity 0.5s;
	}

	.piece {
		position: absolute;
		top: 0;
		left: 0;
		overflow: visible;
		pointer-events: none;
		/* A dark rim and a lift shadow, so pieces piled on each other read as separate. */
		filter: drop-shadow(0 0 1.5px #0009) drop-shadow(0 6px 4px #0005);
		transition: opacity 0.6s 0.3s;
	}

	.piece.placed {
		filter: none;
	}

	.grab {
		pointer-events: auto;
		cursor: grab;
	}

	.placed .grab {
		pointer-events: none;
	}

	.sizes {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		right: max(12px, env(safe-area-inset-right));
		z-index: 10;
		display: flex;
		padding: 6px;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
	}

	.sizes button {
		min-width: 60px;
		height: 60px;
		border: none;
		border-radius: 999px;
		background: none;
		font: inherit;
		font-size: 1.4rem;
		font-weight: 800;
		color: var(--ink);
		cursor: pointer;
	}

	.sizes button[aria-pressed='true'] {
		background: var(--accent);
		color: #fff;
	}
</style>
