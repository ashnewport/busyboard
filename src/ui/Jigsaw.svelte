<script lang="ts">
	import { palette } from '../core/palette.ts';
	import gsap from 'gsap';
	import { untrack } from 'svelte';
	import { play } from '../audio/engine.ts';
	import { looseSize, makeEdges, nearHome, piecePath, scatter, spot, type Piece } from '../core/jigsaw.ts';
	import { pictures } from '../core/pictures.ts';
	import { burst } from './confetti.ts';
	import Celebrate from './kit/Celebrate.svelte';
	import GameShell from './kit/GameShell.svelte';
	import Icon from './kit/Icon.svelte';
	import Page from './kit/Page.svelte';
	import Segmented from './kit/Segmented.svelte';
	import TileGrid from './kit/TileGrid.svelte';
	import Picture from './Picture.svelte';
	import { buzz, go, route } from './state.svelte.ts';
	import Zoomable from './Zoomable.svelte';
	import GhostHand from './kit/GhostHand.svelte';

	const SIZES = [2, 3, 4];
	const SIZE_OPTIONS = SIZES.map((s) => ({ value: String(s) as '2' | '3' | '4', label: `${s * s} pieces` }));
	const PAD = 0.3; // room around a cell for its tabs, in cells

	let n = $state(2);
	let width = $state(0);
	let height = $state(0);
	let pieces: Piece[] = $state([]);
	let top = $state(1);
	let done = $state(false);
	/** The picture whose finish overlay is up (shown a moment after it completes). */
	let finishedId: string | undefined = $state();
	/** The picture and size the current pieces were dealt for. */
	let started = '';
	const centre = (el: Element | null): [number, number] | undefined => {
		if (!el) return;
		const r = el.getBoundingClientRect();
		return [r.left + r.width / 2, r.top + r.height / 2];
	};

	let scale = $state(1);

	const picture = $derived(pictures.find((p) => route.path === `jigsaw/${p.id}`));
	const finished = $derived(!!picture && finishedId === picture.id);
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

	/** How big loose pieces are drawn in the tray: smaller for bigger puzzles and smaller trays. */
	const loose = $derived(looseSize(n, trayCells, [0.85, 0.7, 0.6][n - 2]));

	function start() {
		if (!width) return;
		pieces = scatter(n, trayCells, Math.floor(Math.random() * 1e9), loose);
		done = false;
		finishedId = undefined;
	}

	// Start a new puzzle when the picture or size changes, once the page has a size.
	$effect(() => {
		const key = `${picture?.id}/${n}`;
		if (width && key !== started) {
			started = key;
			start();
		}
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
			// Nothing placed yet (the page may still be settling its size): deal again, neatly.
			if (!held && pieces.length && !pieces.some((p) => p.placed)) {
				pieces = scatter(n, t, Math.floor(Math.random() * 1e9), loose);
				return;
			}
			for (const p of pieces) {
				if (!p.placed && (p.x < minX || p.x > maxX || p.y < minY || p.y > maxY)) Object.assign(p, spot(t, Math.random, loose));
			}
		});
	});

	let drag: { piece: Piece; px: number; py: number; x: number; y: number } | undefined;
	/** The piece in the child's hand: full size, where loose pieces wait smaller in the tray. */
	let held: Piece | undefined = $state();
	/** The piece that just snapped home, which glints for a moment. */
	let glinting: Piece | undefined = $state();

	function down(e: PointerEvent, piece: Piece) {
		if (piece.placed || done) return;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		drag = { piece, px: e.clientX, py: e.clientY, x: piece.x, y: piece.y };
		held = piece;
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
		held = undefined;
		if (!nearHome(piece)) return void play('pat');
		piece.placed = true;
		piece.z = 0;
		gsap.to(piece, { x: piece.col, y: piece.row, duration: 0.25, ease: 'back.out(2)' });
		void play('snap');
		buzz();
		burst(10);
		glinting = piece;
		setTimeout(() => glinting === piece && (glinting = undefined), 700);
		if (pieces.every((p) => p.placed)) {
			done = true;
			setTimeout(() => (finishedId = picture?.id), 900);
		}
	}

	function resize(size: number) {
		if (size === n) return;
		n = size;
		pieces = [];
	}
</script>

{#if picture}
	<GameShell back="#/jigsaw">
		{#snippet parent()}
			<Segmented label="Pieces" size="parent" bare options={SIZE_OPTIONS} value={String(n) as '2' | '3' | '4'} onchange={(s) => resize(Number(s))}>
				{#snippet face(s)}<Icon name="grid{s}" size={26} />{/snippet}
			</Segmented>
		{/snippet}
	<div class="play">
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
						<path {d} fill="none" stroke={palette.ink} stroke-opacity="0.25" stroke-width="0.02" />
					{/each}
				{/if}
			</svg>
			{#each pieces as piece, i (i)}
				{@const d = paths[piece.row * n + piece.col]}
				<svg
					class="piece"
					class:placed={piece.placed}
					class:loose={!piece.placed && piece !== held}
					class:glint={piece === glinting}
					style:--loose={loose}
					style:width="{(1 + 2 * PAD) * layout.cell}px"
					style:height="{(1 + 2 * PAD) * layout.cell}px"
					style:transform="translate({layout.bx + (piece.x - PAD) * layout.cell}px, {layout.by + (piece.y - PAD) * layout.cell}px)"
					style:z-index={piece.z ?? 1}
					viewBox="{piece.col - PAD} {piece.row - PAD} {1 + 2 * PAD} {1 + 2 * PAD}"
					aria-hidden="true"
					opacity={done ? 0 : 1}
				>
					<clipPath id="piece-{i}"><path {d} /></clipPath>
					<g class="body" style:transform-origin="{piece.col + 0.5}px {piece.row + 0.5}px">
					<!-- A drawn lift shadow: far cheaper to repaint while dragging than a CSS filter. -->
					<path class="shade" {d} transform="translate(0 0.05)" fill={palette.ink} />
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
						<rect x="0" y="0" width={n} height={n} fill={palette.surface} />
						<g transform="scale({n / 400})">
							{#each picture.regions as r (r.id)}
								<path d={r.d} fill={picture.colours[r.id]} />
							{/each}
						</g>
					</g>
					<path class="rim" {d} fill="none" stroke={palette.ink} />
					</g>
				</svg>
			{/each}
		{/if}
		</div>
		</Zoomable>
	</div>
	</GameShell>
	<GhostHand
		active={!done && !pieces.some((p) => p.placed)}
		where={() => {
			const i = pieces.findIndex((p) => !p.placed);
			const from = centre(document.querySelectorAll('.piece')[i]);
			const ghost = document.querySelector('.ghost')?.getBoundingClientRect();
			if (!from || !ghost) return;
			const p = pieces[i];
			return { from, to: [ghost.left + ((p.col + 0.5) / n) * ghost.width, ghost.top + ((p.row + 0.5) / n) * ghost.height] };
		}}
	/>
	{#if finished}
		<Celebrate
			actions={[
				{ label: 'Again', emoji: '🔁', tone: 'sun', onclick: start },
				{ label: 'Next', emoji: '➡️', onclick: () => (go(`/jigsaw/${pictures[(pictures.indexOf(picture) + 1) % pictures.length].id}`)) }
			]}
		/>
	{/if}
{:else}
	<Page title="Jigsaw" back="#/">
		<TileGrid label="Pictures" min={180}>
			{#each pictures as p (p.id)}
				<a class="pic" href="#/jigsaw/{p.id}" aria-label={p.label} onclick={buzz}>
					<Picture picture={p} fills={p.colours} />
				</a>
			{/each}
		</TileGrid>
	</Page>
{/if}

<style>
	.pic {
		display: block;
		aspect-ratio: 1;
		overflow: hidden;
		border: var(--space-2) solid var(--surface);
		border-radius: var(--r-lg);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
	}

	.pic :global(svg) {
		border-radius: calc(var(--r-lg) - var(--space-2));
	}

	.pic:active {
		transform: translateY(2px) scale(0.97);
		box-shadow: var(--shadow-1);
	}

	.play {
		position: absolute;
		inset: 0;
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
		border-radius: var(--r-sm);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		transition: opacity 0.5s;
	}

	/* Loose pieces wait smaller (more so in bigger puzzles), so they fit in the tray without a pile. */
	/* Scaled about the piece's own cell centre, in picture units (set inline). */
	.body {
		transform-box: view-box;
		transition: scale var(--dur-ui) var(--ease-out);
	}

	/* A bright flash when a piece snaps home. */
	.glint .body {
		animation: glint 0.6s var(--ease-out);
	}

	@keyframes glint {
		30% {
			filter: brightness(1.5);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.glint .body {
			animation: none;
		}
	}

	.loose .body {
		scale: var(--loose);
	}

	.piece {
		position: absolute;
		top: 0;
		left: 0;
		overflow: visible;
		pointer-events: none;
		transition: opacity 0.6s 0.3s;
	}

	/* A dark rim and a lift shadow, so pieces piled on each other read as separate. */
	.shade {
		opacity: 0.25;
	}

	.rim {
		stroke-width: 0.04;
	}

	.placed .shade {
		display: none;
	}

	.placed .rim {
		stroke-width: 0.025;
	}

	.grab {
		pointer-events: auto;
		cursor: grab;
	}

	.placed .grab {
		pointer-events: none;
	}
</style>
