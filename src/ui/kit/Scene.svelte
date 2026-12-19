<script lang="ts">
	import Emoji from './Emoji.svelte';

	// Tile art: a main emoji on a soft ground shadow with up to two smaller ones around it, so a tile
	// reads as a little scene. Sizes follow the surrounding font-size.
	let { emoji }: { emoji: string[] } = $props();
	const [main, a, b] = $derived(emoji);
</script>

<span class="scene">
	<span class="ground"></span>
	<span class="main"><Emoji text={main} /></span>
	{#if a}<span class="a"><Emoji text={a} /></span>{/if}
	{#if b}<span class="b"><Emoji text={b} /></span>{/if}
</span>

<style>
	.scene {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		container-type: size;
	}

	/* Sized from the tile, not the page, so big and small tiles look alike. */
	.scene > span {
		position: absolute;
		line-height: 1;
		font-size: 62cqh;
	}

	.main {
		left: 50%;
		top: 50%;
		transform: translate(-50%, -54%);
		filter: drop-shadow(0 0.04em 0 rgb(46 42 59 / 0.14));
	}

	.ground {
		left: 50%;
		top: 50%;
		width: 0.9em;
		height: 0.16em;
		transform: translate(-50%, 0.4em);
		border-radius: 50%;
		background: rgb(46 42 59 / 0.16);
	}

	.scene > .a {
		right: 10%;
		top: 10%;
		font-size: 26cqh;
		transform: rotate(12deg);
	}

	.scene > .b {
		left: 9%;
		bottom: 10%;
		font-size: 24cqh;
		transform: rotate(-10deg);
	}
</style>
