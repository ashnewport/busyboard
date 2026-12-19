<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { ALSO_DRAG, board, GESTURE, surprise, tap, type WidgetDef } from '../core/board.ts';
	import Widget2D from '../two/Widget2D.svelte';
	import Board3D from './Board3D.svelte';
	import { boards3d } from './boards.ts';
	import { burst, party } from './confetti.ts';
	import GameShell from './kit/GameShell.svelte';
	import GhostHand from './kit/GhostHand.svelte';
	import Segmented from './kit/Segmented.svelte';
	import { popIn, squash } from './motion.ts';
	import { pressable } from './pressable.ts';
	import { buzz, viewOf } from './state.svelte.ts';
	import ViewToggle from './ViewToggle.svelte';
	import Zoomable from './Zoomable.svelte';

	const states: Record<string, number> = $state(Object.fromEntries(board.map((w) => [w.id, 0])));
	let webglFailed = $state(false);
	let which = $state('classic');
	const widgets: Record<string, HTMLElement> = {};
	const is3d = $derived(viewOf('board') === '3d' && !webglFailed);
	/** Something has been worked, so the hand hint is no longer needed. */
	let used = $state(false);

	function press(def: WidgetDef, el?: Element) {
		const before = { ...states };
		used = true;
		const result = tap(def, states[def.id]);
		states[def.id] = result.state;
		void play(result.sound);
		buzz();
		if (el) squash(el);
		const win = surprise(def, before, states);
		if (win === 'pop') burst(24);
		if (win === 'party') {
			party();
			setTimeout(() => void play('tada'), 300);
		}
	}
</script>

{#snippet picker()}
	<Segmented label="Boards" options={boards3d.map((b) => ({ value: b.id, label: b.label }))} value={which} onchange={(id) => (which = id)}>
		{#snippet face(id)}<img class="thumb" src="boards/{id}.png" alt="" draggable="false" />{/snippet}
	</Segmented>
{/snippet}

<GameShell dock={is3d ? picker : undefined}>
	{#snippet parent()}
		{#if !webglFailed}<ViewToggle game="board" />{/if}
	{/snippet}
{#if is3d}
	{#key which}
		<Board3D {which} {states} onpress={press} onfail={() => (webglFailed = true)} />
	{/key}
{:else}
		<Zoomable>
		<div class="board" use:popIn>
			{#each board as def (def.id)}
				<button
					aria-label={def.label}
					class:hold={GESTURE[def.kind] === 'hold'}
					data-nopan={GESTURE[def.kind] || ALSO_DRAG[def.kind] ? '' : undefined}
					use:pressable={{ kind: GESTURE[def.kind] ?? 'tap', alsoDrag: ALSO_DRAG[def.kind], fire: () => press(def, widgets[def.id]) }}
				>
					<div class="widget" bind:this={widgets[def.id]}><Widget2D {def} state={states[def.id]} /></div>
				</button>
			{/each}
		</div>
		</Zoomable>
	<GhostHand
		active={!used}
		where={() => {
			const r = document.querySelector('.board button.hold')?.getBoundingClientRect();
			return r && r.top < innerHeight - 40 ? { from: [r.left + r.width / 2, r.top + r.height / 2] } : undefined;
		}}
	/>
{/if}
</GameShell>

<style>
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(30vw, 170px), 1fr));
		gap: 14px;
		width: calc(100% - 24px);
		max-width: 1100px;
		margin: 0 auto 24px;
		padding: 18px;
		border-radius: 28px;
		background: var(--wood);
		box-shadow:
			inset 0 0 0 6px var(--wood-rim),
			0 8px 0 var(--wood-lip),
			var(--shadow-2);
	}

	button {
		aspect-ratio: 1;
		padding: 8%;
		border: none;
		border-radius: 22px;
		/* A deep, darker well so the bright widgets stand out from the wood. */
		background: color-mix(in srgb, var(--wood-lip) 30%, var(--wood));
		box-shadow: inset 0 4px 10px rgb(46 42 59 / 0.24), inset 0 -2px 0 rgb(255 255 255 / 0.3);
		cursor: pointer;
	}

	button:active {
		background: color-mix(in srgb, var(--wood-lip) 20%, var(--wood));
	}

	/* Each widget sits on a darker moulded lip, so flat art reads as two-tone plastic. */
	/* A picture of each 3D board in the picker (made by `pnpm thumbs`). */
	.thumb {
		width: calc(var(--hit) - 16px);
		height: calc(var(--hit) - 16px);
		pointer-events: none;
	}

	.widget {
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 4px 0 rgb(46 42 59 / 0.2));
	}

	/* A long press squeezes the widget slowly, so the wait shows. */
	.hold .widget {
		transition: scale 0.1s;
	}

	.hold:global(.holding) .widget {
		scale: 0.85;
		transition: scale 0.45s ease-in;
	}
</style>
