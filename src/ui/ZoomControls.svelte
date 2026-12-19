<script lang="ts">
	import { buzz } from './state.svelte.ts';

	let {
		zoom,
		max,
		onzoom,
		onpan,
		lift = false
	}: {
		/** Current level, 0 for no zoom. */
		zoom: number;
		max: number;
		onzoom: (step: number) => void;
		/** Moves the view by a fraction of the screen: -1 to 1 on each axis, y up. */
		onpan: (fx: number, fy: number) => void;
		/** Sits higher, above a picker at the bottom of the screen. */
		lift?: boolean;
	} = $props();

	const arrows = [
		{ label: 'Move up', icon: '▲', fx: 0, fy: 0.3, area: 'up' },
		{ label: 'Move left', icon: '◀', fx: -0.3, fy: 0, area: 'left' },
		{ label: 'Move right', icon: '▶', fx: 0.3, fy: 0, area: 'right' },
		{ label: 'Move down', icon: '▼', fx: 0, fy: -0.3, area: 'down' }
	];
</script>

<div class="zoom" class:lift>
	{#if zoom > 0}
		<div class="pad">
			{#each arrows as a (a.area)}
				<button aria-label={a.label} style:grid-area={a.area} onclick={() => (onpan(a.fx, a.fy), buzz())}>{a.icon}</button>
			{/each}
		</div>
	{/if}
	<div class="levels">
		<button aria-label="Zoom out" disabled={zoom === 0} onclick={() => (onzoom(-1), buzz())}>−</button>
		<button aria-label="Zoom in" disabled={zoom === max} onclick={() => (onzoom(1), buzz())}>+</button>
	</div>
</div>

<style>
	.zoom {
		position: fixed;
		left: max(12px, env(safe-area-inset-left));
		bottom: max(12px, env(safe-area-inset-bottom));
		z-index: 10;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}

	.zoom.lift {
		bottom: calc(max(12px, env(safe-area-inset-bottom)) + 92px);
	}

	.levels,
	.pad {
		display: flex;
		gap: 4px;
		padding: 5px;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
	}

	.pad {
		display: grid;
		grid-template-areas: '. up .' 'left . right' '. down .';
		border-radius: 24px;
	}

	button {
		width: 52px;
		height: 52px;
		border: none;
		border-radius: 50%;
		background: none;
		font: inherit;
		font-size: 2rem;
		font-weight: 800;
		color: var(--ink);
		cursor: pointer;
	}

	.pad button {
		width: 40px;
		height: 40px;
		font-size: 1.1rem;
	}

	button:disabled {
		opacity: 0.3;
	}

	button:active:not(:disabled) {
		background: #ffe3cf;
	}
</style>
