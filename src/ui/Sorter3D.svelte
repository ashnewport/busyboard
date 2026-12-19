<script lang="ts">
	import { onMount } from 'svelte';
	import { play } from '../audio/engine.ts';
	import { SHAPES } from '../core/sorter.ts';
	import type { Sorter3D } from '../three/sorter.ts';
	import { burst } from './confetti.ts';
	import { buzz } from './state.svelte.ts';
	import ZoomControls from './ZoomControls.svelte';
	import type { Stage } from '../three/stage.ts';

	let { onfail, onfinish }: { onfail: () => void; onfinish: () => void } = $props();
	let container: HTMLDivElement;
	let sorter: Sorter3D | undefined;
	let stage: Stage | undefined = $state();
	let zoom = $state(0);

	onMount(() => {
		let disposed = false;
		let dispose = () => {};
		Promise.all([import('../three/stage.ts'), import('../three/sorter.ts')])
			.then(([{ createStage }, { buildSorter }]) => {
				if (disposed) return;
				const s = createStage(container);
				stage = s;
				dispose = s.dispose;
				sorter = buildSorter(s, {
					sound: (id) => (void play(id), buzz()),
					celebrate: () => burst(24),
					finish: onfinish
				});
			})
			.catch(onfail);
		return () => {
			disposed = true;
			dispose();
		};
	});
</script>

<div class="stage" bind:this={container} role="img" aria-label="3D shape sorter"></div>
{#if stage}
	<ZoomControls {zoom} max={2} onzoom={(step) => (stage!.zoomBy(step), (zoom = stage!.zoom))} onpan={(fx, fy) => stage!.panBy(fx, fy)} />
{/if}
<ul class="sr-only">
	{#each SHAPES as s (s.id)}
		<li><button onclick={() => sorter?.post(s.id)}>Put the {s.label.toLowerCase()} in</button></li>
	{/each}
</ul>

<style>
	.stage {
		position: absolute;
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
