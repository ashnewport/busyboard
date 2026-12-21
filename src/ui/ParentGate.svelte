<script lang="ts">
	import { makeQuestion } from '../core/gate.ts';
	import Button from './kit/Button.svelte';
	import Page from './kit/Page.svelte';
	import { go } from './state.svelte.ts';

	// Shown in place of Settings until a grown-up answers a sum. A wrong answer goes straight Home,
	// so a child can't keep guessing.
	let { onpass }: { onpass: () => void } = $props();

	const q = makeQuestion();

	function choose(n: number) {
		if (n === q.answer) onpass();
		else go('#/');
	}
</script>

<Page title="Grown-ups only" back="#/" width={600}>
	<section>
		<h2 aria-label="What is {q.a} + {q.b}?">{q.a} + {q.b} = ?</h2>
		<p>Tap the answer to open Settings.</p>
		<div class="choices">
			{#each q.choices as n (n)}
				<Button tone="sky" onclick={() => choose(n)}>{n}</Button>
			{/each}
		</div>
	</section>
</Page>

<style>
	section {
		display: grid;
		justify-items: center;
		gap: var(--space-3);
		padding: var(--space-6) var(--space-5);
		border-radius: var(--r-md);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-1);
		text-align: center;
	}

	h2 {
		margin: 0;
		font-size: calc(var(--fs-title) * 1.4);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	p {
		margin: 0;
		color: var(--ink-soft);
		font-size: var(--fs-body);
	}

	.choices {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--space-3);
		width: 100%;
		margin-top: var(--space-3);
	}

	/* Four across even on a narrow phone: trim the pill's side padding. */
	.choices :global(button) {
		padding: 0;
	}
</style>
