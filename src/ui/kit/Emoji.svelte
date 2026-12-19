<script lang="ts">
	import { emojiIn, emojiUrl } from '../../core/emoji.ts';

	// Bundled emoji art in place of the device's emoji font. `text` may hold several emoji; each is
	// drawn 1em square, so the size follows the surrounding font-size. Decorative: label the parent.
	let { text }: { text: string } = $props();
</script>

{#each emojiIn(text) as e, i (i)}<img class="emoji" src={emojiUrl(e)} alt="" draggable="false" />{/each}

<style>
	.emoji {
		display: inline-block;
		width: 1em;
		height: 1em;
		vertical-align: -0.125em;
		pointer-events: none;
	}
</style>
