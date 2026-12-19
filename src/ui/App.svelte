<script lang="ts">
	import { setVolume, unlock } from '../audio/engine.ts';
	import { findCategory } from '../core/catalog.ts';
	import Board from './Board.svelte';
	import Home from './Home.svelte';
	import SettingsPage from './SettingsPage.svelte';
	import Soundboard from './Soundboard.svelte';
	import { route, settings } from './state.svelte.ts';

	const category = $derived(findCategory(route.path));

	// Audio may only start after a user gesture, so start it on the first touch anywhere.
	function firstGesture() {
		unlock();
		setVolume(settings.volume, settings.muted);
	}
</script>

<svelte:window onpointerdown={firstGesture} oncontextmenu={(e) => e.preventDefault()} />

{#if route.path === 'board'}
	<Board />
{:else if category}
	<Soundboard {category} />
{:else if route.path === 'settings'}
	<SettingsPage />
{:else}
	<Home />
{/if}
