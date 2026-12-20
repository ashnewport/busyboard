<script lang="ts">
	import Icon, { type IconName } from './kit/Icon.svelte';
	import { useSlot } from './kit/shell.svelte.ts';
	import { tick } from './state.svelte.ts';

	// Zoom buttons, and arrows to move around once zoomed. They go in the game shell's grown-up pill.
	let {
		zoom,
		max,
		onzoom,
		onpan
	}: {
		/** Current level, 0 for no zoom. */
		zoom: number;
		max: number;
		onzoom: (step: number) => void;
		/** Moves the view by a fraction of the screen: -1 to 1 on each axis, y up. */
		onpan: (fx: number, fy: number) => void;
	} = $props();

	const arrows: { label: string; icon: IconName; fx: number; fy: number }[] = [
		{ label: 'Move up', icon: 'up', fx: 0, fy: 0.3 },
		{ label: 'Move left', icon: 'left', fx: -0.3, fy: 0 },
		{ label: 'Move right', icon: 'right', fx: 0.3, fy: 0 },
		{ label: 'Move down', icon: 'down', fx: 0, fy: -0.3 }
	];

	const docked = useSlot('parent', controls);
</script>

{#snippet controls()}
	<div class="zoom">
		{#if zoom > 0}
			<div class="pad">
				{#each arrows as a (a.icon)}
					<button aria-label={a.label} style:grid-area={a.icon} onclick={() => (onpan(a.fx, a.fy), tick())}><Icon name={a.icon} size={26} /></button>
				{/each}
			</div>
		{/if}
		<div class="levels">
			<button aria-label="Zoom out" disabled={zoom === 0} onclick={() => (onzoom(-1), tick())}><Icon name="minus" size={26} /></button>
			<button aria-label="Zoom in" disabled={zoom === max} onclick={() => (onzoom(1), tick())}><Icon name="plus" size={26} /></button>
		</div>
	</div>
{/snippet}

{#if !docked}{@render controls()}{/if}

<style>
	.zoom {
		position: relative;
		display: flex;
	}

	.levels {
		display: flex;
		gap: var(--space-1);
	}

	/* The arrows hang below the pill, over the play area: it is zoomed in by then. */
	.pad {
		position: absolute;
		top: calc(100% + var(--space-3));
		right: 0;
		display: grid;
		grid-template-areas: '. up .' 'left . right' '. down .';
		padding: 6px;
		border-radius: var(--r-md);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
	}

	button {
		display: grid;
		place-items: center;
		width: var(--hit-parent);
		height: var(--hit-parent);
		padding: 0;
		border: none;
		border-radius: 50%;
		background: none;
		color: var(--ink);
		cursor: pointer;
	}

	button:disabled {
		opacity: 0.3;
	}

	button:active:not(:disabled) {
		background: var(--bg-deep);
		transform: scale(0.92);
	}
</style>
