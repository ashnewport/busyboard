<script lang="ts">
	import gsap from 'gsap';
	import { play } from '../audio/engine.ts';
	import { isComplete, loadFills, saveFills, type Fills } from '../core/colouring.ts';
	import { BLANK, PALETTE, pictures } from '../core/pictures.ts';
	import { party } from './confetti.ts';
	import HomeButton from './HomeButton.svelte';
	import { popIn } from './motion.ts';
	import Picture from './Picture.svelte';
	import { buzz, route } from './state.svelte.ts';

	const fills: Fills = $state(loadFills(localStorage));
	let colour = $state(PALETTE[0]);
	let svg: SVGSVGElement | undefined = $state();

	const picture = $derived(pictures.find((p) => route.path === `colour/${p.id}`));

	function paintAt(x: number, y: number) {
		if (!picture) return;
		const el = document.elementFromPoint(x, y);
		const id = el instanceof SVGPathElement && svg?.contains(el) ? el.dataset.region : undefined;
		if (!id) return;
		const mine = (fills[picture.id] ??= {});
		if ((mine[id] ?? BLANK) === colour) return;
		const wasComplete = isComplete(picture, mine);
		mine[id] = colour;
		saveFills(localStorage, fills);
		void play('xylophone');
		buzz();
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			gsap.fromTo(el, { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.4)' });
		}
		if (!wasComplete && isComplete(picture, mine)) {
			party();
			setTimeout(() => void play('tada'), 300);
		}
	}

	// Tap to fill. Painting on drag was tried, but one swipe repainted half the picture.
	function down(e: PointerEvent) {
		paintAt(e.clientX, e.clientY);
	}

	function clear() {
		if (!picture) return;
		fills[picture.id] = {};
		saveFills(localStorage, fills);
		void play('swoosh');
		buzz();
	}
</script>

<HomeButton />
{#if picture}
	<button class="clear" aria-label="Start again" onclick={clear}>🔄</button>
	<main class="editor">
		<div class="canvas" onpointerdown={down} role="application" aria-label="{picture.label} picture to colour">
			<Picture {picture} fills={fills[picture.id]} bind:svg />
		</div>
		<div class="palette" role="radiogroup" aria-label="Colours" use:popIn>
			{#each [...PALETTE, BLANK] as c (c)}
				<button
					role="radio"
					aria-checked={colour === c}
					aria-label={c === BLANK ? 'Rubber' : `Colour ${c}`}
					style:--swatch={c}
					onclick={() => ((colour = c), buzz())}
				>
					{c === BLANK ? '🧽' : ''}
				</button>
			{/each}
		</div>
	</main>
{:else}
	<main class="chooser">
		<h1>Colouring</h1>
		<div class="grid" use:popIn>
			{#each pictures as p (p.id)}
				<a href="#/colour/{p.id}" aria-label={p.label} onclick={buzz}>
					<Picture picture={p} fills={fills[p.id]} />
				</a>
			{/each}
		</div>
	</main>
{/if}

<style>
	.chooser {
		max-width: 960px;
		margin: 0 auto;
		padding: max(16px, env(safe-area-inset-top)) 16px 32px;
	}

	h1 {
		margin: 12px 0 20px;
		min-height: 56px;
		text-align: center;
		font-size: clamp(1.8rem, 6vw, 3rem);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(40vw, 200px), 1fr));
		gap: 16px;
	}

	.grid a {
		display: block;
		aspect-ratio: 1;
		border-radius: 28px;
		box-shadow: 0 6px 0 #0003;
	}

	.editor {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 20px;
		height: 100dvh;
		padding: calc(max(12px, env(safe-area-inset-top)) + 84px) 16px 16px;
	}

	.canvas {
		width: min(100%, calc(100dvh - 120px));
		aspect-ratio: 1;
		touch-action: none;
	}

	.palette {
		display: grid;
		grid-template-columns: repeat(2, 64px);
		gap: 12px;
	}

	.palette button {
		width: 64px;
		height: 64px;
		border: 4px solid #fff;
		border-radius: 50%;
		background: var(--swatch);
		box-shadow: 0 4px 0 #0003;
		font-size: 30px;
		cursor: pointer;
		transition: transform 0.15s;
	}

	.palette button[aria-checked='true'] {
		border-color: var(--ink);
		transform: scale(1.15);
	}

	.clear {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		right: max(12px, env(safe-area-inset-right));
		z-index: 10;
		width: 72px;
		height: 72px;
		border: none;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		font-size: 36px;
		cursor: pointer;
	}

	@media (orientation: portrait) {
		.editor {
			flex-direction: column;
			justify-content: flex-start;
		}

		.canvas {
			width: min(100%, calc(100dvh - 330px));
		}

		.palette {
			grid-template-columns: repeat(6, 52px);
			gap: 10px;
		}

		.palette button {
			width: 52px;
			height: 52px;
		}
	}
</style>
