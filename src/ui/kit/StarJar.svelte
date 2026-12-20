<script lang="ts">
	import Emoji from './Emoji.svelte';

	// A score a child can see without reading: a glass jar that fills with each star that lands in
	// it, and empties into a big 🌟 every ten. Small digits beside it are for grown-ups. Games fly
	// stars on their canvas towards `el`, then bump `count` as each one lands.
	let {
		count,
		score,
		label = `${score} stars`,
		el = $bindable()
	}: { count: number; score: number; label?: string; el?: HTMLElement } = $props();
	const uid = $props.id();
	const clip = `jar-${uid}`;
	const level = $derived(Math.max(0, count) % 10);
	const bigs = $derived(Math.floor(Math.max(0, count) / 10));
</script>

<span class="jar" bind:this={el} aria-label={label}>
	<svg viewBox="0 0 40 48" aria-hidden="true">
		<defs><clipPath id={clip}><path d="M8 14h24v26a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" /></clipPath></defs>
		<rect class="fill" clip-path="url(#{clip})" x="0" y={44 - level * 3} width="40" height="48" />
		<path class="glass" d="M8 14h24v26a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" />
		<rect class="lid" x="6" y="6" width="28" height="8" rx="3" />
	</svg>
	{#if bigs > 0}
		{#key bigs}<span class="big"><Emoji text={'🌟'.repeat(Math.min(5, bigs))} /></span>{/key}
	{/if}
	<small>{score}</small>
</span>

<style>
	.jar {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
	}

	svg {
		width: 40px;
		height: 48px;
	}

	.glass {
		fill: rgb(91 180 229 / 0.15);
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.fill {
		fill: var(--sun);
		transition: y var(--dur-ui) var(--ease-out);
	}

	.lid {
		fill: var(--tangerine);
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.big {
		display: inline-block;
		animation: pop 0.5s var(--ease-spring);
	}

	@keyframes pop {
		from {
			scale: 0.2;
		}
	}

	small {
		color: var(--ink-soft);
		font-size: var(--fs-body);
	}

	@media (prefers-reduced-motion: reduce) {
		.big {
			animation: none;
		}
	}
</style>
