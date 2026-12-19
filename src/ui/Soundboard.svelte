<script lang="ts">
	import { play } from '../audio/engine.ts';
	import { sounds } from '../core/catalog.ts';
	import type { Toy } from '../core/palette.ts';
	import { sparkle } from './confetti.ts';
	import Emoji from './kit/Emoji.svelte';
	import Page from './kit/Page.svelte';
	import { popIn, squash } from './motion.ts';
	import { buzz } from './state.svelte.ts';

	// Sounds in families, one colour each, so the board reads as an instrument and not a list.
	const FAMILIES: { tone: Toy; ids: string[] }[] = [
		{ tone: 'sky', ids: ['drum', 'clap', 'cymbal', 'shaker', 'piano', 'xylophone', 'guitar', 'trumpet', 'bell', 'music-box'] },
		{ tone: 'mint', ids: ['boing', 'pop', 'clown-horn', 'wobble', 'bubbles', 'slide-up', 'slide-down'] },
		{ tone: 'lilac', ids: ['zap', 'coin', 'tada'] }
	];
	const groups = FAMILIES.map((f) => ({ tone: f.tone, sounds: f.ids.map((id) => sounds.find((s) => s.id === id)!) }));

	/** The tile that is lit up after a tap. */
	let lit: string | undefined = $state();
	let timer: ReturnType<typeof setTimeout> | undefined;

	function tap(e: MouseEvent, id: string) {
		void play(id);
		buzz();
		sparkle();
		squash(e.currentTarget as Element);
		lit = id;
		clearTimeout(timer);
		timer = setTimeout(() => (lit = undefined), 450);
	}
</script>

<Page title="Sounds" back="#/" hold>
	{#snippet heading()}<Emoji text="🎵" />{/snippet}
	<div class="families" use:popIn>
		{#each groups as g (g.tone)}
			<div class="grid" style:--tile="var(--{g.tone})" style:--tile-lip="var(--{g.tone}-lip)">
				{#each g.sounds as s (s.id)}
					<button aria-label={s.label} class:lit={lit === s.id} onclick={(e) => tap(e, s.id)}>
						<span aria-hidden="true"><Emoji text={s.emoji} /></span>
					</button>
				{/each}
			</div>
		{/each}
	</div>
</Page>

<style>
	.families {
		display: grid;
		gap: var(--space-6);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(25vw, 130px), 1fr));
		gap: var(--space-4);
	}

	button {
		aspect-ratio: 1;
		border: none;
		border-radius: var(--r-lg);
		background: var(--tile);
		box-shadow: inset 0 -5px 0 var(--tile-lip), var(--shadow-1);
		line-height: 1;
		container-type: inline-size;
		cursor: pointer;
		touch-action: manipulation;
		transition: box-shadow var(--dur-ui) var(--ease-out), filter var(--dur-ui) var(--ease-out);
	}

	button span {
		font-size: 50cqw;
	}

	button:active {
		box-shadow: inset 0 -2px 0 var(--tile-lip), var(--shadow-1);
	}

	/* Light up after a tap: brighter, with a glow ring. */
	button.lit {
		filter: brightness(1.12) saturate(1.1);
		box-shadow: inset 0 -5px 0 var(--tile-lip), 0 0 0 5px var(--surface), 0 0 0 10px var(--tile), var(--shadow-2);
	}
</style>
