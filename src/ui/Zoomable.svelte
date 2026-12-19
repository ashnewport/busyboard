<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import ZoomControls from './ZoomControls.svelte';

	// A zoomable, pannable area. The content is scaled with a transform, so pointer maths that use
	// getScreenCTM or elementFromPoint keep working; code that uses raw pixel moves divides by `scale`.
	// Drag anywhere not marked data-nopan to move around, or use the arrows.

	const ZOOMS = [1, 1.5, 2.2];

	let {
		children,
		fill = false,
		scale = $bindable(1),
		lift = false
	}: {
		children: Snippet;
		/** The content is exactly the box's size, rather than its own height. */
		fill?: boolean;
		scale?: number;
		lift?: boolean;
	} = $props();

	let box: HTMLDivElement;
	let level = $state(0);
	let bw = $state(0);
	let bh = $state(0);
	let ch = $state(0);
	let pan: { x: number; y: number; left: number; top: number; moved: boolean } | undefined;

	$effect(() => {
		scale = ZOOMS[level];
	});

	async function zoomBy(step: number) {
		const next = Math.min(ZOOMS.length - 1, Math.max(0, level + step));
		if (next === level) return;
		// Keep the middle of the view where it is.
		const k = ZOOMS[next] / ZOOMS[level];
		const cx = (box.scrollLeft + bw / 2) * k - bw / 2;
		const cy = (box.scrollTop + bh / 2) * k - bh / 2;
		level = next;
		await tick();
		box.scrollTo(cx, cy);
	}

	function panBy(fx: number, fy: number) {
		box.scrollBy({ left: fx * bw, top: -fy * bh, behavior: 'smooth' });
	}

	function down(e: PointerEvent) {
		if (pan || e.button > 0 || (e.target as Element).closest('[data-nopan]')) return;
		pan = { x: e.clientX, y: e.clientY, left: box.scrollLeft, top: box.scrollTop, moved: false };
		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		addEventListener('pointercancel', up);
	}

	function move(e: PointerEvent) {
		if (!pan) return;
		const dx = e.clientX - pan.x;
		const dy = e.clientY - pan.y;
		if (!pan.moved && Math.hypot(dx, dy) < 10) return;
		pan.moved = true;
		box.scrollLeft = pan.left - dx;
		box.scrollTop = pan.top - dy;
	}

	function up() {
		removeEventListener('pointermove', move);
		removeEventListener('pointerup', up);
		removeEventListener('pointercancel', up);
		// A drag that moved the view is not also a click on whatever it started on.
		if (pan?.moved) {
			const swallow = (e: Event) => (e.stopPropagation(), e.preventDefault());
			addEventListener('click', swallow, { capture: true, once: true });
			setTimeout(() => removeEventListener('click', swallow, { capture: true }), 300);
		}
		pan = undefined;
	}
</script>

<div class="zoomable" role="presentation" bind:this={box} bind:clientWidth={bw} bind:clientHeight={bh} onpointerdown={down}>
	<div class="sizer" style:width="{bw * scale}px" style:height="{(fill ? bh : Math.max(ch, bh)) * scale}px">
		<div class="content" bind:offsetHeight={ch} style:width="{bw}px" style:height={fill ? `${bh}px` : null} style:min-height="{bh}px" style:scale>
			{@render children()}
		</div>
	</div>
</div>
<ZoomControls zoom={level} max={ZOOMS.length - 1} onzoom={zoomBy} onpan={panBy} {lift} />

<style>
	.zoomable {
		width: 100%;
		height: 100%;
		overflow: auto;
		overscroll-behavior: contain;
		touch-action: none;
		scrollbar-width: none;
	}

	.zoomable::-webkit-scrollbar {
		display: none;
	}

	.sizer {
		position: relative;
		overflow: hidden;
	}

	.content {
		position: relative;
		transform-origin: 0 0;
	}
</style>
