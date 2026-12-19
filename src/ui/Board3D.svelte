<script lang="ts">
	import { onMount } from 'svelte';
	import { play } from '../audio/engine.ts';
	import { board, type WidgetDef } from '../core/board.ts';
	import type { BoardContent } from '../three/boards/types.ts';
	import { burst, party } from './confetti.ts';
	import { buzz } from './state.svelte.ts';

	let {
		which,
		states,
		onpress,
		onfail
	}: {
		which: string;
		states: Record<string, number>;
		onpress: (def: WidgetDef) => void;
		onfail: () => void;
	} = $props();

	let container: HTMLDivElement;
	let content: BoardContent | undefined = $state();

	onMount(() => {
		let disposed = false;
		let dispose = () => {};
		// Loaded on demand, so the 2D board never downloads Three.js.
		Promise.all([import('../three/stage.ts'), import('../three/boards/index.ts')])
			.then(([{ createStage }, { builders }]) => {
				if (disposed) return;
				const stage = createStage(container);
				dispose = stage.dispose;
				content = builders[which]({
					stage,
					onPress: onpress,
					sound: (id) => (void play(id), buzz()),
					celebrate: (kind) => (kind === 'party' ? party() : burst(24))
				});
			})
			.catch(onfail);
		return () => {
			disposed = true;
			dispose();
		};
	});

	$effect(() => {
		for (const def of board) content?.set?.(def.id, states[def.id]);
	});
</script>

<div class="stage" bind:this={container} role="img" aria-label="3D board"></div>
{#if which === 'classic'}
	<!-- The same widgets as plain buttons, for keyboards and screen readers. -->
	<ul class="sr-only">
		{#each board as def (def.id)}
			<li><button onclick={() => onpress(def)}>{def.label}</button></li>
		{/each}
	</ul>
{/if}

<style>
	.stage {
		position: fixed;
		inset: 0;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
