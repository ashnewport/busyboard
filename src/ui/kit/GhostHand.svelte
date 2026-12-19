<script lang="ts">
	import Emoji from './Emoji.svelte';

	// Shows how to play without words: after a while with no touch, a hand drags from one point to
	// another (or presses and holds, when there's no `to`). Any touch hides it. It shows first after
	// 5 s idle, then again only after a longer idle, and never once `active` goes false (the child
	// has done it). Points are in screen pixels, worked out when the hand appears.
	type Point = [number, number];
	let { where, active = true }: { where: () => { from: Point; to?: Point } | undefined; active?: boolean } = $props();

	const FIRST_MS = 5000;
	const LATER_MS = 20000;
	let shown: { from: Point; to?: Point } | undefined = $state();
	let shows = 0;

	$effect(() => {
		if (!active) return void (shown = undefined);
		let timer: ReturnType<typeof setTimeout>;
		const arm = () => {
			clearTimeout(timer);
			shown = undefined;
			timer = setTimeout(
				() => {
					shown = where();
					shows++;
				},
				shows ? LATER_MS : FIRST_MS
			);
		};
		arm();
		addEventListener('pointerdown', arm, true);
		return () => {
			clearTimeout(timer);
			removeEventListener('pointerdown', arm, true);
		};
	});
</script>

{#if shown}
	{@const to = shown.to ?? shown.from}
	<div
		class="hand"
		class:hold={!shown.to}
		aria-hidden="true"
		style:--fx="{shown.from[0]}px"
		style:--fy="{shown.from[1]}px"
		style:--tx="{to[0]}px"
		style:--ty="{to[1]}px"
	>
		<span class="ring"></span>
		<Emoji text="👆" />
	</div>
{/if}

<style>
	/* The fingertip is near the top middle of the art, so the art sits just below the point. */
	.hand {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 15;
		font-size: 64px;
		line-height: 1;
		pointer-events: none;
		filter: drop-shadow(0 6px 8px rgb(46 42 59 / 0.3));
		translate: calc(var(--fx) - 0.45em) calc(var(--fy) - 0.06em);
		opacity: 0;
		animation: drag 2.2s var(--ease-out) 3 forwards;
	}

	.hand.hold {
		animation-name: hold;
	}

	@keyframes drag {
		0% {
			opacity: 0;
			scale: 1.15;
		}
		12% {
			opacity: 1;
			scale: 1;
		}
		22% {
			scale: 0.88;
			translate: calc(var(--fx) - 0.45em) calc(var(--fy) - 0.06em);
		}
		72% {
			opacity: 1;
			scale: 0.88;
			translate: calc(var(--tx) - 0.45em) calc(var(--ty) - 0.06em);
		}
		85% {
			scale: 1;
			translate: calc(var(--tx) - 0.45em) calc(var(--ty) - 0.06em);
		}
		100% {
			opacity: 0;
			translate: calc(var(--tx) - 0.45em) calc(var(--ty) - 0.06em);
		}
	}

	@keyframes hold {
		0% {
			opacity: 0;
			scale: 1.15;
		}
		15% {
			opacity: 1;
			scale: 1;
		}
		25%,
		80% {
			opacity: 1;
			scale: 0.88;
		}
		100% {
			opacity: 0;
			scale: 1;
		}
	}

	/* A ring grows from the fingertip while the hand holds. */
	.ring {
		position: absolute;
		top: 0.06em;
		left: 0.45em;
		width: 0.9em;
		height: 0.9em;
		border: 4px solid var(--accent);
		border-radius: 50%;
		opacity: 0;
		translate: -50% -50%;
	}

	.hold .ring {
		animation: ring 2.2s linear 3;
	}

	@keyframes ring {
		25% {
			opacity: 0.9;
			scale: 0.3;
		}
		80% {
			opacity: 0.9;
			scale: 1;
		}
		90%,
		100% {
			opacity: 0;
			scale: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hand,
		.hand.hold {
			opacity: 1;
			animation: none;
		}
	}
</style>
