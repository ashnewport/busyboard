<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { isComplete, loadFills, loadStrokes, MAX_STROKES, saveFillsSoon, saveStrokesSoon, strokePath, type Fills, type Stroke, type Strokes } from '../core/colouring.ts';
	import { SPECIALS, special } from '../core/paints.ts';
	import { BLANK, colourables, PALETTE } from '../core/pictures.ts';
	import { burst, party } from './confetti.ts';
	import HomeButton from './HomeButton.svelte';
	import { popIn } from './motion.ts';
	import Paints from './Paints.svelte';
	import Picture from './Picture.svelte';
	import Zoomable from './Zoomable.svelte';
	import { buzz, route } from './state.svelte.ts';

	const fills: Fills = $state(loadFills(localStorage));
	// Strokes are many and never change once drawn, so they are kept raw: replaced, not proxied.
	let strokes: Strokes = $state.raw(loadStrokes(localStorage));
	let paint = $state(PALETTE[0]);
	/** 0 is fill; otherwise the brush width in picture units. */
	let tool = $state(0);
	let svg: SVGSVGElement | undefined = $state();
	// The stroke being drawn. Raw: each move swaps in a new stroke, and the points are never proxied.
	let live: { stroke: Stroke; points: [number, number][]; id: number; travel: number } | undefined = $state.raw();

	const BRUSHES = [8, 18, 36];
	const paints = [...PALETTE, ...SPECIALS.map((s) => s.id), BLANK];
	const picture = $derived(colourables.find((p) => route.path === `colour/${p.id}`));

	function save() {
		saveFillsSoon(() => $state.snapshot(fills));
		saveStrokesSoon(() => strokes);
	}

	function feedback() {
		const s = special(paint);
		void play(s ? 'sparkle' : 'xylophone');
		if (s) burst(8);
		buzz();
	}

	function regionAt(x: number, y: number): string | undefined {
		const el = document.elementFromPoint(x, y);
		return el instanceof SVGPathElement && svg?.contains(el) ? el.dataset.region : undefined;
	}

	function toPicture(e: PointerEvent): [number, number] {
		const m = svg!.getScreenCTM()!.inverse();
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
		return [p.x, p.y];
	}

	function fill(id: string) {
		if (!picture) return;
		const mine = (fills[picture.id] ??= {});
		if ((mine[id] ?? BLANK) === paint) return;
		const wasComplete = isComplete(picture, mine);
		mine[id] = paint;
		// The rubber clears scribbles too.
		if (paint === BLANK && strokes[picture.id]) strokes = { ...strokes, [picture.id]: strokes[picture.id].filter((s) => s.region !== id) };
		save();
		feedback();
		if (picture.id !== 'blank' && !wasComplete && isComplete(picture, mine)) {
			party();
			setTimeout(() => void play('tada'), 300);
		}
	}

	function down(e: PointerEvent) {
		if (live || !picture || !svg) return;
		const region = regionAt(e.clientX, e.clientY);
		if (!region) return;
		if (!tool) return fill(region);
		const point = toPicture(e);
		live = { stroke: { region, paint, size: tool, d: strokePath([point]) }, points: [point], id: e.pointerId, travel: 0 };
		void play(special(paint) ? 'sparkle' : 'brush');
		buzz();
		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		addEventListener('pointercancel', up);
	}

	function move(e: PointerEvent) {
		if (!live || e.pointerId !== live.id) return;
		const point = toPicture(e);
		const [lx, ly] = live.points[live.points.length - 1];
		live.travel += Math.hypot(point[0] - lx, point[1] - ly);
		live.points.push(point);
		live = { ...live, stroke: { ...live.stroke, d: strokePath(live.points) } };
		if (live.travel > 90) {
			live.travel = 0;
			void play('brush');
		}
	}

	function up(e: PointerEvent) {
		if (!live || e.pointerId !== live.id || !picture) return;
		removeEventListener('pointermove', move);
		removeEventListener('pointerup', up);
		removeEventListener('pointercancel', up);
		strokes = { ...strokes, [picture.id]: [...(strokes[picture.id] ?? []), live.stroke].slice(-MAX_STROKES) };
		live = undefined;
		save();
	}

	function clear() {
		if (!picture) return;
		fills[picture.id] = {};
		strokes = { ...strokes, [picture.id]: [] };
		save();
		void play('swoosh');
		buzz();
	}

	function label(p: string) {
		return p === BLANK ? 'Rubber' : (special(p)?.label ?? `Colour ${p}`);
	}
</script>

<!-- The special paints' gradients and glitter live only on this page, so their animations
	do not run elsewhere. -->
<Paints />
<HomeButton />
{#if picture}
	<div class="tools" role="radiogroup" aria-label="Tools" use:popIn>
		<button role="radio" aria-checked={tool === 0} aria-label="Fill" onclick={() => ((tool = 0), buzz())}>🪣</button>
		{#each BRUSHES as size, i (size)}
			<button role="radio" aria-checked={tool === size} aria-label="Brush {['small', 'medium', 'big'][i]}" onclick={() => ((tool = size), buzz())}>
				<span class="dot" style:--size="{8 + i * 9}px"></span>
			</button>
		{/each}
	</div>
	<button class="clear" aria-label="Start again" onclick={clear}>🔄</button>
	<main class="editor">
		<div class="canvas">
			<Zoomable fill>
				<div class="paper" class:brush={tool} data-nopan onpointerdown={down} role="application" aria-label="{picture.label} picture to colour">
					<Picture {picture} fills={fills[picture.id]} strokes={strokes[picture.id]} live={live?.stroke} bind:svg />
				</div>
			</Zoomable>
		</div>
		<div class="palette" role="radiogroup" aria-label="Paints" use:popIn>
			{#each paints as p (p)}
				<button
					role="radio"
					aria-checked={paint === p}
					aria-label={label(p)}
					style:--swatch={special(p)?.css ?? p}
					onclick={() => ((paint = p), buzz())}
				>
					{p === BLANK ? '🧽' : ''}
				</button>
			{/each}
		</div>
	</main>
{:else}
	<main class="chooser">
		<h1>Colouring</h1>
		<div class="grid" use:popIn>
			{#each colourables as p (p.id)}
				<a href="#/colour/{p.id}" aria-label={p.label} onclick={buzz}>
					<Picture picture={p} fills={fills[p.id]} strokes={strokes[p.id]} />
					{#if p.id === 'blank' && !strokes.blank?.length && !Object.keys(fills.blank ?? {}).length}<span class="hint">✏️</span>{/if}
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
		position: relative;
		display: block;
		aspect-ratio: 1;
		border-radius: 28px;
		box-shadow: 0 6px 0 #0003;
	}

	.hint {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 64px;
		pointer-events: none;
	}

	.editor {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 20px;
		height: 100dvh;
		padding: calc(max(12px, env(safe-area-inset-top)) + 84px) 16px 16px;
	}

	.canvas {
		flex: none;
		width: min(100%, calc(100dvh - 120px));
		aspect-ratio: 1;
		/* Without this, zoomed content would stretch the box instead of scrolling inside it. */
		overflow: hidden;
		border-radius: 24px;
		touch-action: none;
	}

	.paper {
		height: 100%;
	}

	.paper.brush {
		cursor: crosshair;
	}

	.palette {
		display: grid;
		grid-template-columns: repeat(3, 56px);
		gap: 10px;
	}

	.palette button {
		width: 56px;
		height: 56px;
		border: 4px solid #fff;
		border-radius: 50%;
		background: var(--swatch);
		box-shadow: 0 4px 0 #0003;
		font-size: 26px;
		cursor: pointer;
		transition: transform 0.15s;
	}

	.palette button[aria-checked='true'] {
		border-color: var(--ink);
		transform: scale(1.15);
	}

	.tools {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		left: 50%;
		z-index: 10;
		display: flex;
		gap: 6px;
		padding: 6px;
		border-radius: 40px;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		translate: -50% 0;
	}

	.tools button {
		display: grid;
		place-items: center;
		width: 60px;
		height: 60px;
		border: none;
		border-radius: 50%;
		background: none;
		font-size: 30px;
		cursor: pointer;
	}

	.tools button[aria-checked='true'] {
		background: var(--accent, #ff8a3d);
	}

	.dot {
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
		background: var(--ink);
	}

	.clear {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		right: max(12px, env(safe-area-inset-right));
		z-index: 10;
		width: 72px;
		height: 72px;
		border: none;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		font-size: 36px;
		cursor: pointer;
	}

	@media (orientation: portrait) {
		.editor {
			flex-direction: column;
			justify-content: flex-start;
		}

		.canvas {
			width: min(100%, calc(100dvh - 330px));
		}

		.palette {
			grid-template-columns: repeat(6, 48px);
			gap: 8px;
		}

		.palette button {
			width: 48px;
			height: 48px;
		}
	}

	@media (max-width: 480px) {
		.tools button {
			width: 50px;
			height: 50px;
		}

		.clear {
			width: 60px;
			height: 60px;
			font-size: 30px;
		}
	}
</style>
