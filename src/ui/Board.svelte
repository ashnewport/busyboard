<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { ALSO_DRAG, board, GESTURE, surprise, tap, type WidgetDef } from '../core/board.ts';
	import Widget2D from '../two/Widget2D.svelte';
	import Board3D from './Board3D.svelte';
	import { boards3d } from './boards.ts';
	import { burst, party } from './confetti.ts';
	import HomeButton from './HomeButton.svelte';
	import { popIn, squash } from './motion.ts';
	import { pressable } from './pressable.ts';
	import { buzz, viewOf } from './state.svelte.ts';
	import ViewToggle from './ViewToggle.svelte';
	import Zoomable from './Zoomable.svelte';

	const states: Record<string, number> = $state(Object.fromEntries(board.map((w) => [w.id, 0])));
	let webglFailed = $state(false);
	let which = $state('classic');
	const widgets: Record<string, HTMLElement> = {};

	function press(def: WidgetDef, el?: Element) {
		const before = { ...states };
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

<HomeButton />
{#if !webglFailed}
	<ViewToggle game="board" />
{/if}
{#if viewOf('board') === '3d' && !webglFailed}
	{#key which}
		<Board3D {which} {states} onpress={press} onfail={() => (webglFailed = true)} />
	{/key}
	<nav class="picker" aria-label="Boards">
		{#each boards3d as b (b.id)}
			<button aria-label={b.label} aria-pressed={which === b.id} onclick={() => ((which = b.id), buzz())}>{b.emoji}</button>
		{/each}
	</nav>
{:else}
	<main>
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
	</main>
{/if}

<style>
	main {
		position: fixed;
		inset: calc(max(12px, env(safe-area-inset-top)) + 84px) 0 0;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(36vw, 170px), 1fr));
		gap: 14px;
		width: calc(100% - 24px);
		max-width: 1100px;
		margin: 0 auto 24px;
		padding: 18px;
		border-radius: 28px;
		background: #e9b872;
		box-shadow:
			inset 0 0 0 6px #d4a05a,
			0 8px 0 #b9843f;
	}

	button {
		aspect-ratio: 1;
		padding: 8%;
		border: none;
		border-radius: 22px;
		background: #fff5;
		cursor: pointer;
	}

	button:active {
		background: #fff8;
	}

	.widget {
		width: 100%;
		height: 100%;
	}

	/* A long press squeezes the widget slowly, so the wait shows. */
	.hold .widget {
		transition: scale 0.1s;
	}

	.hold:global(.holding) .widget {
		scale: 0.85;
		transition: scale 0.45s ease-in;
	}

	.picker {
		position: fixed;
		bottom: max(16px, env(safe-area-inset-bottom));
		left: 50%;
		z-index: 10;
		display: flex;
		gap: 10px;
		padding: 8px;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		transform: translateX(-50%);
	}

	.picker button {
		width: 64px;
		height: 64px;
		padding: 0;
		border-radius: 50%;
		background: none;
		font-size: 34px;
		aspect-ratio: auto;
	}

	.picker button[aria-pressed='true'] {
		background: #ffe3cf;
		box-shadow: inset 0 0 0 4px var(--accent);
	}
</style>
