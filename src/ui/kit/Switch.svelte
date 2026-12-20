<script lang="ts">
	import { tick } from '../state.svelte.ts';

	// An on/off switch for grown-up settings: a label, and a track with a sliding knob.
	let { label, checked, onchange, hint }: { label: string; checked: boolean; onchange: (on: boolean) => void; hint?: string } = $props();
</script>

<button class="switch" role="switch" aria-checked={checked} onclick={() => (tick(), onchange(!checked))}>
	<span class="text">{label}{#if hint}<small>{hint}</small>{/if}</span>
	<span class="track" aria-hidden="true"><span class="knob"></span></span>
</button>

<style>
	.switch {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		width: 100%;
		min-height: var(--hit-parent);
		padding: 0;
		border: none;
		background: none;
		color: var(--ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	small {
		display: block;
		color: var(--ink-soft);
		font-size: 0.85em;
	}

	.track {
		flex: none;
		position: relative;
		width: 60px;
		height: 36px;
		border-radius: var(--r-pill);
		background: var(--bg-deep);
		box-shadow: var(--well);
		transition: background var(--dur-ui) var(--ease-out);
	}

	.knob {
		position: absolute;
		top: 4px;
		left: 4px;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--surface);
		box-shadow: var(--shadow-1);
		transition: translate var(--dur-ui) var(--ease-spring);
	}

	[aria-checked='true'] .track {
		background: var(--mint);
	}

	[aria-checked='true'] .knob {
		translate: 24px 0;
	}
</style>
