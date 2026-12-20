<script lang="ts" generics="T extends string">
	import type { Snippet } from 'svelte';
	import { tick } from '../state.svelte.ts';

	// A pill of choices with the chosen one raised. Each option shows its `face` snippet (an icon,
	// emoji art or a swatch); `label` names it for screen readers.
	let {
		label,
		options,
		value,
		onchange,
		face,
		size = 'child',
		bare = false
	}: {
		label: string;
		options: { value: T; label: string }[];
		value: T;
		onchange: (value: T) => void;
		face: Snippet<[T]>;
		size?: 'child' | 'parent';
		/** No pill of its own, for use inside another (the shell's grown-up pill). */
		bare?: boolean;
	} = $props();
</script>

<div class="segmented {size}" class:bare role="group" aria-label={label}>
	{#each options as o (o.value)}
		<button aria-label={o.label} aria-pressed={value === o.value} onclick={() => (onchange(o.value), tick())}>
			{@render face(o.value)}
		</button>
	{/each}
</div>

<style>
	.segmented {
		display: flex;
		flex: none;
		gap: var(--space-1);
		padding: 6px;
		border-radius: var(--r-pill);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
	}

	.bare {
		padding: 0;
		background: none;
		box-shadow: none;
	}

	button {
		display: grid;
		place-items: center;
		/* Shrinks a little on narrow phones, so four choices fit beside the zoom buttons. */
		min-width: min(calc(var(--hit) - 12px), 13vw);
		height: calc(var(--hit) - 12px);
		padding: 0 var(--space-2);
		border: none;
		border-radius: var(--r-pill);
		background: none;
		color: var(--ink-soft);
		font: inherit;
		font-size: 34px;
		line-height: 1;
		cursor: pointer;
	}

	.parent button {
		min-width: calc(var(--hit-parent) - 4px);
		height: calc(var(--hit-parent) - 4px);
		font-size: 24px;
	}

	button[aria-pressed='true'] {
		background: var(--accent);
		box-shadow: var(--lip);
		color: var(--ink);
	}

	button:active {
		transform: scale(0.94);
	}
</style>
