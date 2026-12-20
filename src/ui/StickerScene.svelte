<script lang="ts" generics="T extends { id: string; label: string }">
	import gsap from 'gsap';
	import type { Snippet } from 'svelte';
	import { play } from '../audio/engine.ts';
	import type { DropRule, Placed } from '../core/stickers.ts';
	import GhostHand from './kit/GhostHand.svelte';
	import Zoomable from './Zoomable.svelte';
	import { buzz } from './state.svelte.ts';

	// A picture to decorate: drag stickers from the tray onto it, move them about, or drag them off
	// to put them away. The page draws the picture and each sticker, and decides where drops land.
	// The picture zooms like the other games; pointer maths go through getScreenCTM, so drags still
	// land under the finger when zoomed in.

	let {
		stickers,
		placed = $bindable(),
		scene,
		sticker,
		rule,
		available = () => true,
		locked = () => false,
		onchange,
		W = 400,
		H = 500
	}: {
		stickers: T[];
		placed: Placed[];
		/** The picture behind the stickers, in a W × H space. */
		scene: Snippet;
		/** Draws a sticker centred on 0, 0. */
		sticker: Snippet<[T, Placed | undefined]>;
		rule: DropRule;
		/** Whether the tray still offers a sticker. */
		available?: (id: string) => boolean;
		/** Placed stickers that can no longer be moved. */
		locked?: (p: Placed) => boolean;
		onchange?: (p?: Placed) => void;
		W?: number;
		H?: number;
	} = $props();

	let svg: SVGSVGElement | undefined = $state();
	let tray: HTMLDivElement | undefined = $state();
	let view: HTMLDivElement | undefined = $state();
	let root: HTMLDivElement | undefined = $state();
	/** Maps scene units onto the whole area, for the sticker being dragged (see the markup). */
	let lift = $state('');
	const centre = (el: Element | null | undefined): [number, number] | undefined => {
		if (!el) return;
		const r = el.getBoundingClientRect();
		return [r.left + r.width / 2, r.top + r.height / 2];
	};
	let drag: { item: Placed; fromTray: boolean; start: { x: number; y: number }; pointer: number } | undefined = $state();
	let next = $derived(Math.max(0, ...placed.map((p) => p.uid)) + 1);
	const byId = $derived(Object.fromEntries(stickers.map((s) => [s.id, s])));

	function toScene(e: PointerEvent) {
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg!.getScreenCTM()!.inverse());
		return { x: p.x, y: p.y };
	}

	function begin(e: PointerEvent, item: Placed, fromTray: boolean) {
		if (drag || !svg) return;
		e.preventDefault();
		drag = { item, fromTray, start: { x: item.x, y: item.y }, pointer: e.pointerId };
		const m = svg.getScreenCTM()!;
		const o = root!.getBoundingClientRect();
		lift = `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e - o.left} ${m.f - o.top})`;
		void play('click-high');
		buzz();
		addEventListener('pointermove', move);
		addEventListener('pointerup', end);
		addEventListener('pointercancel', end);
	}

	function fromTray(e: PointerEvent, def: T) {
		if (!svg || !available(def.id)) return;
		begin(e, { uid: next, id: def.id, ...toScene(e) }, true);
	}

	function pick(e: PointerEvent, item: Placed) {
		if (locked(item)) return;
		begin(e, item, false);
		// Lift it to the top.
		placed = [...placed.filter((p) => p !== item), item];
	}

	function move(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.pointer) return;
		const { x, y } = toScene(e);
		drag.item.x = x;
		drag.item.y = y;
	}

	function end(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.pointer) return;
		const box = view!.getBoundingClientRect();
		const seen = e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom;
		removeEventListener('pointermove', move);
		removeEventListener('pointerup', end);
		removeEventListener('pointercancel', end);
		const { item } = drag;
		drag = undefined;
		// When zoomed in, parts of the picture are scrolled out of sight, under the tray or off screen:
		// a drop there is a drop off the picture.
		const inside = seen && item.x > 0 && item.x < W && item.y > 0 && item.y < H;
		const others = placed.filter((p) => p !== item);
		const spot = inside ? rule(item.id, item.x, item.y, others) : undefined;
		if (!spot) {
			// Off the picture, or not allowed there: put it away.
			placed = others;
			void play(inside ? 'boing' : 'swoosh');
			onchange?.();
			return;
		}
		const landed = { ...item, ...spot };
		placed = [...others, landed];
		void play('pop');
		buzz();
		onchange?.(landed);
	}

	/** A tiny bounce when something lands. */
	function landed(el: SVGGElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		gsap.from(el, { scale: 1.25, duration: 0.45, ease: 'back.out(3)', transformOrigin: 'center' });
	}
</script>

<div class="stickers" bind:this={root}>
<div class="scene" bind:this={view}>
	<Zoomable fill>
	<svg bind:this={svg} viewBox="0 0 {W} {H}" aria-hidden="true">
		<!-- The backdrop is clipped to rounded corners; stickers may still hang over the edge. -->
		<clipPath id="scene-corners"><rect width={W} height={H} rx={W * 0.05} /></clipPath>
		<g clip-path="url(#scene-corners)">{@render scene()}</g>
		{#each placed as p (p.uid)}
			{#if byId[p.id] && drag?.item !== p}
				<g class="placed" data-nopan={!locked(p) || undefined} class:locked={locked(p)} transform="translate({p.x} {p.y})" onpointerdown={(e) => pick(e, p)} role="presentation">
					<g use:landed>{@render sticker(byId[p.id], p)}</g>
				</g>
			{/if}
		{/each}
	</svg>
	</Zoomable>
</div>
<!-- The sticker being dragged floats above everything, so it stays under the finger over the tray
     or past the edge of a zoomed-in picture, which clips what is inside it. -->
{#if drag}
	<svg class="lift" aria-hidden="true">
		<g transform={lift}>
			<g class="dragging" transform="translate({drag.item.x} {drag.item.y})">
				{@render sticker(byId[drag.item.id], drag.fromTray ? undefined : drag.item)}
			</g>
		</g>
	</svg>
{/if}
<div class="tray" role="group" aria-label="Stickers" bind:this={tray}>
	{#each stickers as s (s.id)}
		<button aria-label={s.label} disabled={!available(s.id)} onpointerdown={(e) => fromTray(e, s)}>
			<svg viewBox="-34 -34 68 68" aria-hidden="true">{@render sticker(s, undefined)}</svg>
		</button>
	{/each}
</div>
</div>
<GhostHand
	active={placed.length === 0}
	where={() => {
		const from = centre(tray?.querySelector('button:not(:disabled)'));
		const to = centre(view);
		return from && to ? { from, to } : undefined;
	}}
/>

<style>
	/* The scene beside its tray (below it in portrait), filling the play area. */
	.stickers {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(170px, 30%);
		grid-template-rows: minmax(0, 1fr);
		gap: var(--space-4);
	}

	@media (orientation: portrait) {
		.stickers {
			grid-template-columns: none;
			grid-template-rows: minmax(0, 1fr) auto;
		}
	}

	.scene {
		min-width: 0;
		min-height: 0;
		/* Without this, zoomed content would stretch the box instead of scrolling inside it. */
		overflow: hidden;
		border-radius: var(--r-md);
	}

	/* The picture keeps its shape inside whatever space the page gives it. */
	.scene svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		border-radius: var(--r-md);
		touch-action: none;
	}

	.placed {
		cursor: grab;
	}

	.placed.locked {
		cursor: default;
	}

	.lift {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.dragging {
		pointer-events: none;
		filter: drop-shadow(0 10px 6px rgb(46 42 59 / 0.3));
	}

	.tray {
		/* Bigger items where the side tray has room. */
		--item: var(--hit);
		display: grid;
		grid-template-columns: repeat(auto-fill, var(--item));
		align-content: start;
		justify-content: center;
		gap: var(--space-2);
		overflow: auto;
		padding: var(--space-3);
		border-radius: var(--r-lg);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		touch-action: none;
	}

	@media (orientation: landscape) {
		.tray {
			--item: clamp(var(--hit), 8.5vw, 112px);
		}
	}

	.tray button {
		width: var(--item);
		height: var(--item);
		padding: var(--space-1);
		border: none;
		border-radius: var(--r-md);
		background: var(--bg-deep);
		box-shadow: var(--well);
		cursor: grab;
	}

	.tray button:disabled {
		opacity: 0.3;
	}

	.tray svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
</style>
