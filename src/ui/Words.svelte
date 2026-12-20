<script lang="ts">
	import { untrack } from 'svelte';
	import { hush, speak } from '../audio/speech.ts';
	import { jumble, spellStep, THEMES, type Word } from '../core/words.ts';
	import { burst, sparkle } from './confetti.ts';
	import Button from './kit/Button.svelte';
	import Emoji from './kit/Emoji.svelte';
	import GameShell from './kit/GameShell.svelte';
	import Segmented from './kit/Segmented.svelte';
	import { squash } from './motion.ts';
	import { buzz } from './state.svelte.ts';

	// Picture words in themes. Look: tap a card to hear its word, and each letter lights up in turn.
	// Spell: tap the jumbled letters in order to build the word; each letter is said as it is tapped.
	let themeId = $state(THEMES[0].id);
	let mode = $state<'look' | 'spell'>('look');
	const theme = $derived(THEMES.find((t) => t.id === themeId)!);

	/** The card being read, and how many of its letters are lit. */
	let lit = $state<{ word: string; n: number }>({ word: '', n: 0 });
	let timer: ReturnType<typeof setInterval> | undefined;

	function say(w: Word, el: HTMLElement) {
		squash(el);
		buzz();
		speak(w.word);
		clearInterval(timer);
		lit = { word: w.word, n: 0 };
		timer = setInterval(() => {
			lit.n++;
			if (lit.n > w.word.length + 3) {
				clearInterval(timer);
				lit = { word: '', n: 0 };
			}
		}, 160);
	}

	// Spelling: the words of the theme in a shuffled order, one at a time.
	let order = $state<Word[]>([]);
	let at = $state(0);
	let tiles = $state<{ letter: string; used: boolean }[]>([]);
	let placed = $state(0);
	const current = $derived(order[at % Math.max(1, order.length)]);
	const done = $derived(!!current && placed === current.word.length);

	function startSpelling() {
		order = [...theme.words].sort(() => Math.random() - 0.5);
		at = 0;
		deal();
	}

	function deal() {
		placed = 0;
		tiles = order.length ? jumble(order[at % order.length].word).map((letter) => ({ letter, used: false })) : [];
	}

	function tap(t: (typeof tiles)[number], el: HTMLElement) {
		if (t.used || done) return;
		speak(t.letter.toUpperCase(), { rate: 0.9 });
		const next = spellStep(current.word, placed, t.letter);
		if (next === placed) {
			el.animate([{ translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 220 });
			return;
		}
		t.used = true;
		placed = next;
		sparkle();
		buzz();
		if (next === current.word.length) {
			setTimeout(() => speak(current.word), 700);
			burst();
		}
	}

	function nextWord() {
		at++;
		deal();
	}

	$effect(() => {
		// A new theme or mode starts spelling afresh.
		void themeId;
		if (mode === 'spell') untrack(startSpelling);
		return () => {
			clearInterval(timer);
			hush();
		};
	});
</script>

{#snippet themes()}
	<Segmented label="Themes" options={THEMES.map((t) => ({ value: t.id, label: t.label }))} value={themeId} onchange={(id) => (themeId = id)}>
		{#snippet face(id)}<Emoji text={THEMES.find((t) => t.id === id)!.emoji} />{/snippet}
	</Segmented>
{/snippet}

{#snippet modes()}
	<Segmented
		label="Mode"
		size="parent"
		bare
		options={[
			{ value: 'look', label: 'Look and listen' },
			{ value: 'spell', label: 'Spell it' }
		]}
		value={mode}
		onchange={(m) => (mode = m)}
	>
		{#snippet face(m)}<Emoji text={m === 'look' ? '👀' : '🔤'} />{/snippet}
	</Segmented>
{/snippet}

<GameShell dock={themes} parent={modes}>
	{#if mode === 'look'}
		<div class="cards">
			{#each theme.words as w (w.word)}
				<button class="card" aria-label={w.word} onclick={(e) => say(w, e.currentTarget)}>
					<span class="pic"><Emoji text={w.emoji} /></span>
					<span class="word" aria-hidden="true">
						{#each w.word as letter, i (i)}<span class:on={lit.word === w.word && lit.n > i}>{letter}</span>{/each}
					</span>
				</button>
			{/each}
		</div>
	{:else if current}
		<div class="spell">
			<button class="pic big" aria-label="Hear the word" onclick={() => speak(current.word)}><Emoji text={current.emoji} /></button>
			<div class="slots" aria-label="{current.word.slice(0, placed)}{done ? '' : ' …'}">
				{#each current.word as letter, i (i)}
					<span class="slot" class:filled={i < placed}>{i < placed ? letter : ''}</span>
				{/each}
			</div>
			{#if done}
				<Button tone="sun" onclick={nextWord}><Emoji text="▶️" /> Next word</Button>
			{:else}
				<div class="tiles" role="group" aria-label="Letters">
					{#each tiles as t, i (i)}
						<button class="tile" aria-label="Letter {t.letter}" disabled={t.used} onclick={(e) => tap(t, e.currentTarget)}>{t.letter}</button>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</GameShell>

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		align-content: start;
		gap: var(--space-4);
		height: 100%;
		overflow: auto;
		padding: var(--space-2) var(--space-4) var(--space-5);
	}

	.card {
		display: grid;
		justify-items: center;
		gap: var(--space-2);
		padding: var(--space-4) var(--space-2);
		border: none;
		border-radius: var(--r-lg);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}

	.pic {
		font-size: 4.5rem;
		line-height: 1;
	}

	.word {
		font-size: 2rem;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	/* Each letter lights up in turn as the word is said. */
	.word span {
		display: inline-block;
		transition:
			color var(--dur-ui),
			scale var(--dur-ui) var(--ease-spring);
	}

	.word .on {
		color: var(--accent);
		scale: 1.2;
	}

	.spell {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--space-5);
		height: 100%;
		padding: var(--space-4);
	}

	.pic.big {
		padding: var(--space-4);
		border: none;
		border-radius: 50%;
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
		font-size: clamp(5rem, 18vmin, 9rem);
		cursor: pointer;
	}

	.slots,
	.tiles {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-3);
	}

	.slot,
	.tile {
		display: grid;
		place-items: center;
		width: var(--hit);
		height: var(--hit);
		border-radius: var(--r-md);
		font-size: 2.4rem;
		font-weight: 600;
	}

	.slot {
		background: var(--bg-deep);
		box-shadow: var(--well);
	}

	.slot.filled {
		background: var(--mint);
		box-shadow: var(--lip);
	}

	.tile {
		border: none;
		background: var(--sun);
		box-shadow: var(--lip), var(--shadow-1);
		color: var(--ink);
		font-family: inherit;
		cursor: pointer;
	}

	.tile:disabled {
		opacity: 0.2;
		box-shadow: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.word span {
			transition: none;
		}
	}
</style>
