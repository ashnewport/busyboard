<script lang="ts">
	import gsap from 'gsap';
	import { play } from '../audio/engine.ts';
	import { holeAt, SHAPES, shapePath, shuffle, type Shape } from '../core/sorter.ts';
	import { burst } from './confetti.ts';
	import { buzz } from './state.svelte.ts';
	import Zoomable from './Zoomable.svelte';
	import GhostHand from './kit/GhostHand.svelte';

	/** Called when every shape is in; the page shows the finish overlay and starts a new round. */
	let { onfinish }: { onfinish: () => void } = $props();

	const centre = (el: Element | null): [number, number] | undefined => {
		if (!el) return;
		const r = el.getBoundingClientRect();
		return [r.left + r.width / 2, r.top + r.height / 2];
	};

	const R = 54;
	const HOLE_R = 62;

	let width = $state(0);
	let height = $state(0);
	let svg: SVGSVGElement | undefined = $state();
	const wide = $derived(width >= height);
	const W = $derived(wide ? 1000 : 640);
	const H = $derived(wide ? 620 : 1000);
	// The box: a lid with holes in a 3 × 2 grid. The tray holds the loose shapes.
	const lid = $derived(wide ? { x: 30, y: 110, w: 520, h: 400 } : { x: 30, y: 30, w: 580, h: 390 });
	const tray = $derived(wide ? { x: 600, y: 60, w: 380, h: 520 } : { x: 30, y: 470, w: 580, h: 500 });
	const trayCols = $derived(wide ? 2 : 3);

	let order: Shape[] = $state(shuffle(SHAPES));
	let pieces = $state(newPieces());
	let dragging: { piece: (typeof pieces)[number]; id: number; dx: number; dy: number } | undefined;

	function newPieces() {
		return shuffle(SHAPES).map((shape, slot) => ({ shape, slot, x: 0, y: 0, placed: false, lifted: false }));
	}

	const holes = $derived(
		order.map((shape, i) => ({
			shape,
			x: lid.x + (lid.w / 3) * ((i % 3) + 0.5),
			y: lid.y + (lid.h / 2) * (Math.floor(i / 3) + 0.5)
		}))
	);

	function home(slot: number) {
		const rows = Math.ceil(SHAPES.length / trayCols);
		return {
			x: tray.x + (tray.w / trayCols) * ((slot % trayCols) + 0.5),
			y: tray.y + (tray.h / rows) * (Math.floor(slot / trayCols) + 0.5)
		};
	}

	// Loose shapes go back to their places when the layout changes.
	$effect(() => {
		void W;
		for (const p of pieces) if (!p.placed) Object.assign(p, home(p.slot));
	});

	function toSvg(e: PointerEvent) {
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg!.getScreenCTM()!.inverse());
		return { x: p.x, y: p.y };
	}

	function down(e: PointerEvent, piece: (typeof pieces)[number]) {
		if (dragging || piece.placed) return;
		const p = toSvg(e);
		gsap.killTweensOf(piece);
		dragging = { piece, id: e.pointerId, dx: piece.x - p.x, dy: piece.y - p.y };
		piece.lifted = true;
		// Draw it last, so it sits on top.
		pieces = [...pieces.filter((q) => q !== piece), piece];
		void play('click-high');
		buzz();
		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		addEventListener('pointercancel', up);
	}

	function move(e: PointerEvent) {
		if (!dragging || e.pointerId !== dragging.id) return;
		const p = toSvg(e);
		dragging.piece.x = p.x + dragging.dx;
		dragging.piece.y = p.y + dragging.dy;
	}

	function up(e: PointerEvent) {
		if (!dragging || e.pointerId !== dragging.id) return;
		removeEventListener('pointermove', move);
		removeEventListener('pointerup', up);
		removeEventListener('pointercancel', up);
		const { piece } = dragging;
		dragging = undefined;
		piece.lifted = false;
		const hole = holeAt(holes, piece.x, piece.y, HOLE_R * 1.2);
		if (hole?.shape.id === piece.shape.id) return post(piece);
		if (hole) {
			void play('boing');
			buzz();
		}
		gsap.to(piece, { ...home(piece.slot), duration: 0.5, ease: 'back.out(1.6)' });
	}

	function post(piece: (typeof pieces)[number]) {
		const hole = holes.find((h) => h.shape.id === piece.shape.id)!;
		piece.placed = true;
		void play('xylophone');
		buzz();
		gsap.to(piece, { x: hole.x, y: hole.y, duration: 0.25, ease: 'power2.out' });
		burst(12);
		if (pieces.every((p) => p.placed)) setTimeout(onfinish, 600);
	}
</script>

<div class="play">
	<Zoomable fill>
	<div class="inner" bind:clientWidth={width} bind:clientHeight={height}>
	{#if width}
		<svg bind:this={svg} viewBox="0 0 {W} {H}" aria-hidden="true">
			<rect class="box" x={lid.x} y={lid.y} width={lid.w} height={lid.h} rx="36" />
			{#each holes as h (h.shape.id)}
				<path class="hole" data-shape={h.shape.id} d={shapePath(h.shape, h.x, h.y, HOLE_R)} />
			{/each}
			{#each pieces as p (p.shape.id)}
				<g
					class="piece"
					data-shape={p.shape.id}
					data-nopan={p.placed ? undefined : ''}
					class:placed={p.placed}
					class:lifted={p.lifted}
					style:--x="{p.x}px"
					style:--y="{p.y}px"
					onpointerdown={(e) => down(e, p)}
					role="presentation"
				>
					<path d={shapePath(p.shape, 0, 0, R)} fill={p.shape.color} />
				</g>
			{/each}
		</svg>
	{/if}
	</div>
	</Zoomable>
</div>
<!-- The same moves as buttons, for keyboards and screen readers. -->
<ul class="sr-only">
	{#each pieces as p (p.shape.id)}
		<li><button disabled={p.placed} onclick={() => post(p)}>Put the {p.shape.label.toLowerCase()} in</button></li>
	{/each}
</ul>

<style>
	.play {
		position: absolute;
		inset: 0;
	}

	.inner {
		height: 100%;
	}

	svg {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
	}

	.box {
		fill: var(--tangerine);
		stroke: var(--tangerine-lip);
		stroke-width: 8;
	}

	.hole {
		fill: var(--ink);
	}

	.piece {
		transform: translate(var(--x), var(--y));
		cursor: grab;
	}

	.piece path {
		stroke: var(--ink);
		stroke-width: 5;
		stroke-linejoin: round;
		filter: drop-shadow(0 6px 0 rgb(46 42 59 / 0.2));
		transition: scale 0.15s;
	}

	.piece.lifted path {
		scale: 1.12;
		filter: drop-shadow(0 14px 6px rgb(46 42 59 / 0.2));
	}

	.piece.placed {
		pointer-events: none;
	}

	.piece.placed path {
		scale: 0.85;
		filter: none;
		opacity: 0.9;
		transition: scale 0.3s;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
