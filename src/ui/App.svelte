<script lang="ts">
	import { setVolume, unlock } from '../audio/engine.ts';
	import { find } from './games.ts';
	import Home from './Home.svelte';
	import Lazy from './kit/Lazy.svelte';
	import SettingsPage from './SettingsPage.svelte';
	import { route, settings } from './state.svelte.ts';

	// Audio may only start after a user gesture, so start it on the first touch anywhere.
	function firstGesture() {
		unlock();
		setVolume(settings.volume, settings.muted);
	}

	const game = $derived(find(route.path));
</script>

<svelte:window onpointerdown={firstGesture} oncontextmenu={(e) => e.preventDefault()} />

{#if game}
	{#key game.id}
		<Lazy {game} />
	{/key}
{:else if route.path === 'settings'}
	<SettingsPage />
{:else}
	<Home />
{/if}
