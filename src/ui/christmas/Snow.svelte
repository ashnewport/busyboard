<script lang="ts">
	// Gently falling snow inside an SVG scene, drawn with CSS so the browser animates it cheaply.
	let { count = 26, width = 400, height = 500 }: { count?: number; width?: number; height?: number } = $props();
	const hash = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
	const flakes = $derived(Array.from({ length: count }, (_, i) => ({
		x: hash(i + 1) * width,
		r: 2 + hash(i + 50) * 3,
		duration: 6 + hash(i + 99) * 6,
		delay: -hash(i + 7) * 12
	})));
</script>

<g class="snow" aria-hidden="true" style:--fall="{height + 20}px">
	{#each flakes as f, i (i)}
		<circle cx={f.x} cy="-10" r={f.r} fill="#fff" opacity="0.9" style:animation-duration="{f.duration}s" style:animation-delay="{f.delay}s" />
	{/each}
</g>

<style>
	.snow {
		pointer-events: none;
	}

	circle {
		animation: fall linear infinite;
	}

	@keyframes fall {
		to {
			transform: translate(12px, var(--fall));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		circle {
			animation: none;
			display: none;
		}
	}
</style>
