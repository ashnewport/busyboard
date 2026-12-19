<script lang="ts">
	import { TOYS } from '../../core/palette.ts';

	// The app's name in chunky toy letters: each letter a toy colour with its moulded lip.
	let { text }: { text: string } = $props();
	const letters = $derived([...text].map((ch, i) => ({ ch, tone: TOYS[(i * 3) % TOYS.length] })));
</script>

<span class="mark" aria-hidden="true">
	{#each letters as l, i (i)}
		{#if l.ch === ' '}<span class="space"></span>{:else}<span class="letter" style:--tone="var(--{l.tone})" style:--lip-tone="var(--{l.tone}-lip)" style:--tilt="{i % 2 ? 4 : -4}deg">{l.ch}</span>{/if}
	{/each}
</span>

<style>
	.mark {
		display: inline-flex;
		align-items: baseline;
		font-weight: 700;
		letter-spacing: 0.02em;
	}

	.letter {
		display: inline-block;
		color: var(--tone);
		transform: rotate(var(--tilt));
		text-shadow: 0 0.06em 0 var(--lip-tone), 0 0.1em 0.12em rgb(46 42 59 / 0.12);
	}

	.space {
		width: 0.3em;
	}
</style>
