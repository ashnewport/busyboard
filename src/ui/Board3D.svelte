<script lang="ts">
	import { onMount } from 'svelte';
	import { board, type WidgetDef } from '../core/board.ts';
	import type { Board3D } from '../three/board3d.ts';

	let {
		states,
		emojiOf,
		onpress,
		onfail
	}: {
		states: Record<string, number>;
		emojiOf: (id?: string) => string | undefined;
		onpress: (def: WidgetDef) => void;
		onfail: () => void;
	} = $props();

	let container: HTMLDivElement;
	let view: Board3D | undefined = $state();

	onMount(() => {
		let disposed = false;
		// Loaded on demand, so Little mode never downloads Three.js until it is needed.
		import('../three/board3d.ts')
			.then(({ createBoard3D }) => {
				if (disposed) return;
				view = createBoard3D(container, { emojiOf, onPress: onpress });
			})
			.catch(onfail);
		return () => {
			disposed = true;
			view?.dispose();
		};
	});

	$effect(() => {
		for (const def of board) view?.set(def.id, states[def.id]);
	});
</script>

<div class="stage" bind:this={container} role="img" aria-label="3D busy board"></div>
<!-- The same widgets as plain buttons, for keyboards and screen readers. -->
<ul class="sr-only">
	{#each board as def (def.id)}
		<li><button onclick={() => onpress(def)}>{def.label}</button></li>
	{/each}
</ul>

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
