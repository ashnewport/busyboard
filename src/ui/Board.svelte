<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { board, surprise, tap, type WidgetDef } from '../core/board.ts';
	import { allSounds } from '../core/catalog.ts';
	import Widget2D from '../two/Widget2D.svelte';
	import HomeButton from './HomeButton.svelte';
	import Board3D from './Board3D.svelte';
	import { burst, party } from './confetti.ts';
	import { buzz, settings } from './state.svelte.ts';

	let webglFailed = $state(false);

	const states: Record<string, number> = $state(Object.fromEntries(board.map((w) => [w.id, 0])));
	const emojiOf = (id?: string) => allSounds.find((s) => s.id === id)?.emoji;

	function press(def: WidgetDef) {
		const before = { ...states };
		const result = tap(def, states[def.id]);
		states[def.id] = result.state;
		void play(result.sound);
		buzz();
		const win = surprise(def, before, states);
		if (win === 'pop') burst(24);
		if (win === 'party') {
			party();
			setTimeout(() => void play('fanfare'), 300);
		}
	}
</script>

<HomeButton />
{#if settings.age === 'big' && !webglFailed}
	<Board3D {states} {emojiOf} onpress={press} onfail={() => (webglFailed = true)} />
{:else}
<main>
	<div class="board">
		{#each board as def (def.id)}
			<button aria-label={def.label} onclick={() => press(def)}>
				<Widget2D {def} state={states[def.id]} emoji={emojiOf(def.animal)} />
			</button>
		{/each}
	</div>
</main>
{/if}

<style>
	main {
		padding: calc(max(12px, env(safe-area-inset-top)) + 84px) 12px 24px;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(36vw, 170px), 1fr));
		gap: 14px;
		max-width: 1100px;
		margin: 0 auto;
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
		touch-action: manipulation;
	}

	button:active {
		background: #fff8;
	}
</style>
