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
	/** The hole the dragged piece is close to and fits, which glows. */
	let near: string | undefined = $state();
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
		const piece = dragging.piece;
		piece.x = p.x + dragging.dx;
		piece.y = p.y + dragging.dy;
		// Glow the right hole as the piece comes near it.
		const hole = holeAt(holes, piece.x, piece.y, HOLE_R * 1.6);
		near = hole?.shape.id === piece.shape.id ? hole.shape.id : undefined;
	}

	function up(e: PointerEvent) {
		if (!dragging || e.pointerId !== dragging.id) return;
		removeEventListener('pointermove', move);
		removeEventListener('pointerup', up);
		removeEventListener('pointercancel', up);
		const { piece } = dragging;
		dragging = undefined;
		near = undefined;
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
			<defs>
				<!-- A shadow inside each hole, from its top edge, so the holes look cut into the lid. -->
				<filter id="inset" x="-20%" y="-20%" width="140%" height="140%">
					<feFlood flood-color="black" flood-opacity="0.55" />
					<feComposite in2="SourceAlpha" operator="out" />
					<feOffset dy="12" />
					<feGaussianBlur stdDeviation="5" />
					<feComposite in2="SourceAlpha" operator="in" />
					<feMerge><feMergeNode in="SourceGraphic" /><feMergeNode /></feMerge>
				</filter>
			</defs>
			<rect class="box" x={lid.x} y={lid.y} width={lid.w} height={lid.h} rx="36" />
			{#each holes as h (h.shape.id)}
				<path class="hole" class:near={near === h.shape.id} data-shape={h.shape.id} d={shapePath(h.shape, h.x, h.y, HOLE_R)} filter="url(#inset)" />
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
					<!-- Moulded: a darker copy below for the lip, the face on top, a soft shine. -->
					<g class="mould">
						<path class="lip" d={shapePath(p.shape, 0, 8, R)} fill={p.shape.color} />
						<path class="face" d={shapePath(p.shape, 0, 0, R)} fill={p.shape.color} />
						<path class="shine" d={shapePath(p.shape, -R * 0.12, -R * 0.14, R * 0.45)} />
					</g>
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
		fill: color-mix(in srgb, var(--ink) 88%, var(--tangerine-lip));
		stroke: var(--tangerine-lip);
		stroke-width: 6;
		stroke-linejoin: round;
		transition: stroke var(--dur-ui);
	}

	.hole.near {
		stroke: var(--sun);
		stroke-width: 10;
		animation: near 0.8s ease-in-out infinite alternate;
	}

	@keyframes near {
		to {
			stroke: var(--surface);
		}
	}

	.piece {
		transform: translate(var(--x), var(--y));
		cursor: grab;
	}

	.mould {
		filter: drop-shadow(0 6px 4px rgb(46 42 59 / 0.18));
		transition: scale 0.15s;
	}

	.lip {
		filter: brightness(0.72);
	}

	.face {
		stroke: rgb(46 42 59 / 0.15);
		stroke-width: 3;
		stroke-linejoin: round;
	}

	.shine {
		fill: rgb(255 255 255 / 0.28);
	}

	.piece.lifted .mould {
		scale: 1.12;
		filter: drop-shadow(0 16px 8px rgb(46 42 59 / 0.22));
	}

	.piece.placed {
		pointer-events: none;
	}

	.piece.placed .mould {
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
