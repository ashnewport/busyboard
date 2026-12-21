<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SAFE_HOLD_MS } from '../../core/gesture.ts';
	import type { Toy } from '../../core/palette.ts';
	import { pressable } from '../pressable.ts';
	import { buzz, go, tick } from '../state.svelte.ts';
	import Icon, { type IconName } from './Icon.svelte';

	// The round button for chrome (home, back, restart, lights, settings). White by default, or a
	// toy colour. With `hold`, it fires only after a long press (SAFE_HOLD_MS), with a ring that
	// fills meanwhile; a quick tap just wiggles it, as a hint. For leaving, clearing and Settings.
	let {
		label,
		icon,
		children,
		href,
		onclick,
		hold = false,
		pressed,
		tone,
		size = 'child'
	}: {
		label: string;
		icon?: IconName;
		/** Custom content in place of an icon, such as emoji art. */
		children?: Snippet;
		href?: string;
		onclick?: () => void;
		hold?: boolean;
		pressed?: boolean;
		tone?: Toy;
		/** Child controls are 76 px; parent ones 48 px. */
		size?: 'child' | 'parent';
	} = $props();

	function fire() {
		// Leaving makes its own whoosh.
		if (href) {
			buzz();
			go(href);
		} else tick();
		onclick?.();
	}
</script>

{#snippet face()}
	{#if icon}<Icon name={icon} size={size === 'child' ? 38 : 26} />{:else}{@render children?.()}{/if}
{/snippet}

{#if hold}
	<button class="btn {size}" class:toned={tone} style:--tone={tone && `var(--${tone})`} aria-label={label} aria-pressed={pressed} data-leave={href ? '' : undefined} style:--hold="{SAFE_HOLD_MS}ms" use:pressable={{ kind: 'hold', holdMs: SAFE_HOLD_MS, fire }}>
		<span class="face">{@render face()}</span>
		<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="1" /></svg>
	</button>
{:else if href}
	<a class="btn {size}" class:toned={tone} style:--tone={tone && `var(--${tone})`} aria-label={label} {href} onclick={() => (buzz(), onclick?.())}>
		<span class="face">{@render face()}</span>
	</a>
{:else}
	<button class="btn {size}" class:toned={tone} style:--tone={tone && `var(--${tone})`} aria-label={label} aria-pressed={pressed} onclick={fire}>
		<span class="face">{@render face()}</span>
	</button>
{/if}

<style>
	.btn {
		position: relative;
		display: grid;
		flex: none;
		place-items: center;
		width: var(--hit);
		height: var(--hit);
		padding: 0;
		border: none;
		border-radius: var(--r-round);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		color: var(--ink);
		font: inherit;
		font-size: 40px;
		line-height: 1;
		text-decoration: none;
		cursor: pointer;
	}

	.btn.parent {
		width: var(--hit-parent);
		height: var(--hit-parent);
		font-size: 26px;
	}

	.btn.toned {
		background: var(--texture), var(--tone);
		box-shadow: var(--lip), var(--shadow-1);
		color: var(--ink);
	}

	.btn:active {
		transform: translateY(2px) scale(0.96);
		box-shadow: var(--shadow-1);
	}

	.btn.toned:active {
		box-shadow: var(--lip-pressed), var(--shadow-1);
	}

	.btn[aria-pressed='true'] {
		background: var(--sun);
		box-shadow: var(--lip), var(--shadow-1);
	}

	.face {
		display: grid;
		place-items: center;
	}

	.ring {
		position: absolute;
		inset: -6px;
		width: calc(100% + 12px);
		height: calc(100% + 12px);
		rotate: -90deg;
		pointer-events: none;
	}

	.ring circle {
		fill: none;
		stroke: var(--accent);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		opacity: 0;
	}

	/* pressable adds .holding while the press lasts; the ring fills as the hold runs. */
	.btn:global(.holding) .ring circle {
		stroke-dashoffset: 0;
		opacity: 1;
		transition: stroke-dashoffset var(--hold) linear;
	}
</style>
