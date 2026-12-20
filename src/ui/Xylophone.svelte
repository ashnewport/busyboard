<script lang="ts">
	import { play } from '../audio/engine.ts';
	import type { Toy } from '../core/palette.ts';
	import { BAR_SOUNDS, BARS, SONGS, step, type Song } from '../core/xylophone.ts';
	import Celebrate from './kit/Celebrate.svelte';
	import Emoji from './kit/Emoji.svelte';
	import GameShell from './kit/GameShell.svelte';
	import Segmented from './kit/Segmented.svelte';
	import { squash } from './motion.ts';
	import { buzz } from './state.svelte.ts';

	// Eight rainbow bars, longest and lowest first. Tap a bar, or slide a finger across them for a
	// glissando. Pick a song and the next bar to play glows, moving on as the child plays it.
	const TONES: Toy[] = ['coral', 'tangerine', 'sun', 'mint', 'sky', 'ocean', 'lilac', 'blush'];
	const bars = BARS.map((_, i) => ({ i, tone: TONES[i], length: 100 - i * 5.5 }));

	let mode = $state<'free' | Song['id']>('free');
	const song = $derived(SONGS.find((s) => s.id === mode));
	/** How far through the song the child is. */
	let at = $state(0);
	let finished = $state(false);
	const next = $derived(song && !finished ? song.notes[at] : undefined);

	const els: HTMLElement[] = [];
	/** The bar each finger is on, so sliding plays a bar once as the finger enters it. */
	const fingers = new Map<number, number>();

	function strike(i: number) {
		void play(BAR_SOUNDS[i]);
		buzz();
		squash(els[i]);
		if (!song || finished) return;
		at = step(song, at, i);
		if (at === song.notes.length) setTimeout(() => (finished = true), 500);
	}

	function barAt(e: PointerEvent): number | undefined {
		const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-bar]');
		return el ? Number(el.dataset.bar) : undefined;
	}

	function down(e: PointerEvent) {
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		const i = barAt(e);
		fingers.set(e.pointerId, i ?? -1);
		if (i !== undefined) strike(i);
	}

	function move(e: PointerEvent) {
		if (!fingers.has(e.pointerId)) return;
		const i = barAt(e);
		if (i === undefined || i === fingers.get(e.pointerId)) return;
		fingers.set(e.pointerId, i);
		strike(i);
	}

	function up(e: PointerEvent) {
		fingers.delete(e.pointerId);
	}

	function choose(m: typeof mode) {
		mode = m;
		at = 0;
		finished = false;
	}
</script>

{#snippet songs()}
	<Segmented label="Songs" options={[{ value: 'free', label: 'Play freely' }, ...SONGS.map((s) => ({ value: s.id, label: s.label }))]} value={mode} onchange={choose}>
		{#snippet face(m)}<Emoji text={SONGS.find((s) => s.id === m)?.emoji ?? '🎶'} />{/snippet}
	</Segmented>
{/snippet}

<GameShell dock={songs}>
	<div class="frame">
		<div
			class="bars"
			role="group"
			aria-label="Xylophone"
			onpointerdown={down}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={up}
		>
			{#each bars as b (b.i)}
				<button
					class="bar"
					class:next={next === b.i}
					data-bar={b.i}
					aria-label="Bar {b.i + 1}"
					style:--tone="var(--{b.tone})"
					style:--tone-lip="var(--{b.tone}-lip)"
					style:--length="{b.length}%"
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), strike(b.i))}
				>
					<span class="body" bind:this={els[b.i]}><span class="nail"></span><span class="nail"></span></span>
				</button>
			{/each}
		</div>
	</div>
</GameShell>

{#if finished}
	<Celebrate
		actions={[
			{ label: 'Again', emoji: '🔁', tone: 'sun', onclick: () => choose(mode) },
			{ label: 'Play freely', emoji: '🎶', onclick: () => choose('free') }
		]}
	/>
{/if}

<style>
	/* A wooden frame with two rails the bars rest on. */
	.frame {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
	}

	.bars {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 2%;
		width: 100%;
		height: 100%;
		max-width: 1000px;
		max-height: 640px;
		padding: var(--space-5);
		border-radius: var(--r-lg);
		background: var(--wood);
		box-shadow: inset 0 0 0 6px var(--wood-rim), 0 8px 0 var(--wood-lip), var(--shadow-2);
		touch-action: none;
		user-select: none;
	}

	/* The rails: two dark strips across the frame, under the bars. */
	.bars::before,
	.bars::after {
		content: '';
		position: absolute;
		left: var(--space-4);
		right: var(--space-4);
		height: 14px;
		border-radius: var(--r-pill);
		background: var(--wood-lip);
	}

	.bars::before {
		top: 22%;
	}

	.bars::after {
		bottom: 22%;
	}

	.bar {
		position: relative;
		z-index: 1;
		display: grid;
		place-items: center;
		flex: 1;
		height: 100%;
		padding: 0;
		border: none;
		background: none;
		cursor: pointer;
	}

	.body {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		height: var(--length);
		padding: 18% 0;
		border-radius: var(--r-md);
		background: var(--texture), var(--tone);
		box-shadow: inset 0 -6px 0 var(--tone-lip), var(--shadow-1);
		pointer-events: none;
	}

	.nail {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: var(--surface);
		box-shadow: inset 0 -2px 0 rgb(46 42 59 / 0.25);
	}

	/* In a song, the bar to play next glows and bobs. */
	.next .body {
		box-shadow: inset 0 -6px 0 var(--tone-lip), 0 0 0 5px var(--surface), 0 0 0 10px var(--sun), var(--shadow-2);
		animation: bob 0.9s ease-in-out infinite alternate;
	}

	@keyframes bob {
		to {
			translate: 0 -6px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.next .body {
			animation: none;
		}
	}

	/* Portrait: the bars lie across, stacked, the long low one at the top. */
	@media (orientation: portrait) {
		.bars {
			flex-direction: column;
			gap: 1.5%;
		}

		.bars::before,
		.bars::after {
			top: var(--space-4);
			bottom: var(--space-4);
			left: auto;
			right: auto;
			width: 14px;
			height: auto;
		}

		.bars::before {
			left: 22%;
		}

		.bars::after {
			right: 22%;
		}

		.bar {
			width: 100%;
			height: auto;
		}

		.body {
			flex-direction: row;
			width: var(--length);
			height: 100%;
			padding: 0 14%;
		}

		@keyframes bob {
			to {
				translate: 6px 0;
			}
		}
	}
</style>
