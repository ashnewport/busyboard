<script lang="ts">
	import { hush, speak } from '../audio/speech.ts';
	import { STORIES, wordAt, wordsOf } from '../core/stories.ts';
	import Celebrate from './kit/Celebrate.svelte';
	import Emoji from './kit/Emoji.svelte';
	import GameShell from './kit/GameShell.svelte';
	import IconButton from './kit/IconButton.svelte';
	import Scene from './kit/Scene.svelte';
	import Tile from './kit/Tile.svelte';
	import TileGrid from './kit/TileGrid.svelte';
	import { route } from './state.svelte.ts';

	// Picture stories read aloud. Each page is read as it opens, the word being said lights up, and
	// tapping a word says it again. #/stories lists them; #/stories/<id> reads one.
	const story = $derived(STORIES.find((s) => s.id === route.path.split('/')[1]));
	let page = $state(0);
	let finished = $state(false);
	/** The word being said, or -1. */
	let reading = $state(-1);
	let fallback: ReturnType<typeof setInterval> | undefined;

	const text = $derived(story?.pages[page].text ?? '');
	const words = $derived(wordsOf(text));

	function read() {
		clearInterval(fallback);
		reading = 0;
		let heard = false;
		// Some voices don't report each word, so step through at a steady pace until one does.
		fallback = setInterval(() => {
			if (!heard && reading < words.length - 1) reading++;
		}, 420);
		const t = text;
		speak(t, {
			onword: (i) => {
				heard = true;
				clearInterval(fallback);
				reading = wordAt(t, i);
			},
			onend: () => {
				clearInterval(fallback);
				reading = -1;
			}
		});
	}

	function sayWord(i: number) {
		clearInterval(fallback);
		reading = i;
		speak(words[i].word.replace(/[^\p{L}']/gu, ''), { onend: () => (reading = -1) });
	}

	function turn(by: number) {
		if (!story) return;
		if (page + by >= story.pages.length) {
			hush();
			finished = true;
			return;
		}
		page = Math.max(0, page + by);
	}

	$effect(() => {
		// Read each page as it opens.
		void story;
		void page;
		if (story && !finished) read();
		return () => {
			clearInterval(fallback);
			hush();
		};
	});

	$effect(() => {
		// A different story starts at its first page.
		void story;
		page = 0;
		finished = false;
	});
</script>

{#if !story}
	<GameShell>
		<div class="shelf">
			<TileGrid label="Stories" min={200} max={3}>
				{#each STORIES as s (s.id)}
					<Tile href="#/stories/{s.id}" label={s.title} tone="lilac">
						{#snippet art()}<Scene emoji={[s.emoji, '📖']} />{/snippet}
					</Tile>
				{/each}
			</TileGrid>
		</div>
	</GameShell>
{:else}
	<GameShell back="#/stories">
		{#snippet controls()}
			<IconButton label="Read to me" icon="speaker" onclick={read} />
		{/snippet}
		<div class="reader">
			<IconButton label="Back a page" icon="left" onclick={() => turn(-1)} />
			<div class="page">
				<div class="picture"><Emoji text={story.pages[page].picture} /></div>
				<p class="text">
					{#each words as w, i (i)}<button class:on={reading === i} onclick={() => sayWord(i)}>{w.word}</button>{' '}{/each}
				</p>
				<p class="count" aria-label="Page {page + 1} of {story.pages.length}">{page + 1} / {story.pages.length}</p>
			</div>
			<IconButton label="Next page" icon="right" onclick={() => turn(1)} />
		</div>
	</GameShell>
	{#if finished}
		<Celebrate
			title="The end!"
			actions={[
				{ label: 'Read again', emoji: '🔁', tone: 'sun', onclick: () => ((page = 0), (finished = false)) },
				{ label: 'Another story', emoji: '📚', onclick: () => (location.hash = '#/stories') }
			]}
		/>
	{/if}
{/if}

<style>
	.shelf {
		height: 100%;
		overflow: auto;
		padding: var(--space-2) var(--space-4) var(--space-5);
	}

	.reader {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--space-3);
		height: 100%;
		padding: var(--space-3);
	}

	.page {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--space-4);
		height: 100%;
		padding: var(--space-5);
		border-radius: var(--r-lg);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		text-align: center;
	}

	.picture {
		font-size: clamp(4rem, 20vmin, 10rem);
		line-height: 1.1;
	}

	.text {
		max-width: 30ch;
		margin: 0;
		font-size: clamp(1.6rem, 4.5vmin, 2.6rem);
		font-weight: 600;
		line-height: 1.5;
	}

	/* Each word is a button, so a tap says it again. */
	.text button {
		padding: 0 0.1em;
		border: none;
		border-radius: var(--r-md);
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
		transition: background-color var(--dur-ui);
	}

	.text button.on {
		background: var(--sun);
	}

	/* Portrait: the page takes the width, and the arrows sit under it. */
	@media (orientation: portrait) {
		.reader {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 1fr auto;
		}

		.page {
			grid-column: 1 / -1;
			grid-row: 1;
		}

		.reader > :global(:first-child) {
			justify-self: start;
		}

		.reader > :global(:last-child) {
			justify-self: end;
		}
	}

	.count {
		margin: 0;
		color: var(--ink-soft);
		font-size: var(--fs-body);
	}
</style>
