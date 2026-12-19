<script lang="ts">
	import { load, type Game } from '../games.ts';

	// Shows a game once its code has loaded (at once, after the first time).
	let { game }: { game: Game } = $props();
</script>

{#await load(game) then m}
	<m.default />
{/await}
