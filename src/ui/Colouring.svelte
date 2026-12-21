<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { isComplete, loadFills, loadStrokes, MAX_STROKES, saveFillsSoon, saveStrokesSoon, strokePath, type Fills, type Stroke, type Strokes } from '../core/colouring.ts';
	import { SPECIALS, special } from '../core/paints.ts';
	import { BLANK, colourables, PALETTE } from '../core/pictures.ts';
	import { sparkle } from './confetti.ts';
	import Celebrate from './kit/Celebrate.svelte';
	import GameShell from './kit/GameShell.svelte';
	import IconButton from './kit/IconButton.svelte';
	import Page from './kit/Page.svelte';
	import Segmented from './kit/Segmented.svelte';
	import TileGrid from './kit/TileGrid.svelte';
	import { popIn } from './motion.ts';
	import Paints from './Paints.svelte';
	import Picture from './Picture.svelte';
	import Zoomable from './Zoomable.svelte';
	import { buzz, go, route } from './state.svelte.ts';
	import Emoji from './kit/Emoji.svelte';

	const fills: Fills = $state(loadFills(localStorage));
	// Strokes are many and never change once drawn, so they are kept raw: replaced, not proxied.
	let strokes: Strokes = $state.raw(loadStrokes(localStorage));
	let paint = $state(PALETTE[0]);
	/** 0 is fill; otherwise the brush width in picture units. */
	let tool = $state(0);
	/** The picture whose finish overlay is up (every part has a colour), so it can't follow to the next. */
	let finishedId: string | undefined = $state();
	const pictureList = colourables.filter((p) => p.id !== 'blank');
	let svg: SVGSVGElement | undefined = $state();
	// The stroke being drawn. Raw: each move swaps in a new stroke, and the points are never proxied.
	let live: { stroke: Stroke; points: [number, number][]; id: number; travel: number } | undefined = $state.raw();

	const BRUSHES = [8, 18, 36];
	const TOOLS = [
		{ value: '0', label: 'Fill' },
		...BRUSHES.map((size, i) => ({ value: String(size), label: `Brush ${['small', 'medium', 'big'][i]}` }))
	];
	const paints = [...PALETTE, ...SPECIALS.map((s) => s.id), BLANK];
	const picture = $derived(colourables.find((p) => route.path === `colour/${p.id}`));
	const finished = $derived(!!picture && finishedId === picture.id);
	const sparkly = $derived(
		!!picture &&
			(Object.values(fills[picture.id] ?? {}).some((p) => special(p)) ||
				(strokes[picture.id] ?? []).some((s) => special(s.paint)))
	);

	function save() {
		saveFillsSoon(() => $state.snapshot(fills));
		saveStrokesSoon(() => strokes);
	}

	function feedback() {
		const s = special(paint);
		void play(s ? 'sparkle' : 'xylophone');
		if (s) sparkle();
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
		if (picture.id !== 'blank' && !wasComplete && isComplete(picture, mine)) setTimeout(() => (finishedId = picture.id), 400);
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

<!-- The special paints' gradients and glitter live only on this page. They twinkle only in the
	editor, and only once the picture uses one: a still picker opens and scrolls faster. -->
<Paints animate={sparkly} />
{#if picture}
	<GameShell back="#/colour">
		{#snippet controls()}
			<IconButton label="Start again" icon="restart" onclick={clear} hold />
		{/snippet}
		{#snippet dock()}
			<div class="tools">
				<Segmented label="Tools" options={TOOLS} value={String(tool)} onchange={(t) => (tool = Number(t))}>
					{#snippet face(t)}
						{#if t === '0'}<Emoji text="🪣" />{:else}<span class="dot" style:--size="{8 + BRUSHES.indexOf(Number(t)) * 9}px"></span>{/if}
					{/snippet}
				</Segmented>
			</div>
		{/snippet}
		{#snippet tray()}
			<div class="palette" role="radiogroup" aria-label="Paints" use:popIn>
				{#each paints as p (p)}
					<button
						role="radio"
						aria-checked={paint === p}
						aria-label={label(p)}
						style:--swatch={special(p)?.css ?? p}
						onclick={() => ((paint = p), buzz())}
					>
						{#if p === BLANK}<Emoji text="🧽" />{/if}
					</button>
				{/each}
			</div>
		{/snippet}
		<div class="canvas">
			<Zoomable fill>
				<div class="paper" class:brush={tool} data-nopan onpointerdown={down} role="application" aria-label="{picture.label} picture to colour">
					<Picture {picture} fills={fills[picture.id]} strokes={strokes[picture.id]} live={live?.stroke} bind:svg />
				</div>
			</Zoomable>
		</div>
	</GameShell>
	{#if finished}
		<Celebrate
			actions={[
				{ label: 'Keep colouring', emoji: '🖌️', tone: 'sun', onclick: () => (finishedId = undefined) },
				{
					label: 'Next',
					emoji: '➡️',
					onclick: () => {
						finishedId = undefined;
						go(`/colour/${pictureList[(pictureList.indexOf(picture) + 1) % pictureList.length].id}`);
					}
				}
			]}
		/>
	{/if}
{:else}
	<Page title="Colouring" back="#/">
		<TileGrid label="Pictures" min={180}>
			{#each colourables as p (p.id)}
				<a class="pic" href="#/colour/{p.id}" aria-label={p.label} onclick={buzz}>
					<Picture picture={p} fills={fills[p.id]} strokes={strokes[p.id]} />
					{#if p.id === 'blank' && !strokes.blank?.length && !Object.keys(fills.blank ?? {}).length}<span class="hint"><Emoji text="✏️" /></span>{/if}
				</a>
			{/each}
		</TileGrid>
	</Page>
{/if}

<style>
	.pic {
		position: relative;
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

	.hint {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 64px;
		pointer-events: none;
	}

	.canvas {
		/* Square, as big as the play area allows, centred. */
		position: absolute;
		inset: 0;
		width: min(100%, 100cqh);
		max-height: 100%;
		margin: auto;
		aspect-ratio: 1;
		/* Without this, zoomed content would stretch the box instead of scrolling inside it. */
		overflow: hidden;
		border-radius: var(--r-md);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		touch-action: none;
	}

	.paper {
		height: 100%;
	}

	.paper.brush {
		cursor: crosshair;
	}

	.tools {
		margin: 0 auto;
	}

	.palette {
		display: grid;
		grid-template-columns: repeat(3, var(--swatch-size));
		align-content: center;
		gap: var(--space-3);
		height: 100%;
		padding: var(--space-3);
		overflow: auto;
	}

	.palette {
		--swatch-size: var(--hit);
	}

	/* Wide screens: four across, so the palette sits closer to the picture and the pair looks centred. */
	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		.palette {
			grid-template-columns: repeat(4, var(--swatch-size));
		}
	}

	.palette button {
		width: var(--swatch-size);
		height: var(--swatch-size);
		border: 4px solid var(--surface);
		border-radius: 50%;
		background: var(--swatch);
		box-shadow: var(--shadow-1);
		font-size: 32px;
		cursor: pointer;
		transition: transform var(--dur-ui) var(--ease-spring);
	}

	.palette button[aria-checked='true'] {
		border-color: var(--ink);
		transform: scale(1.12);
	}

	.dot {
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
		background: currentColor;
	}

	/* Portrait: five across, as big as the width allows, up to the full child size. */
	@media (orientation: portrait) {
		.palette {
			--swatch-size: min(var(--hit), calc((100vw - 2 * var(--edge-l) - 4 * var(--space-2)) / 5));
			grid-template-columns: repeat(5, var(--swatch-size));
			justify-content: center;
			gap: var(--space-2);
			height: auto;
			/* Room for the chosen swatch to grow without being clipped. */
			padding: var(--space-2);
		}
	}
</style>
