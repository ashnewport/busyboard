<script lang="ts">
	import { setVolume, unlock } from '../audio/engine.ts';
	import Board from './Board.svelte';
	import Christmas from './christmas/Christmas.svelte';
	import Colouring from './Colouring.svelte';
	import Jets from './Jets.svelte';
	import Home from './Home.svelte';
	import Jigsaw from './Jigsaw.svelte';
	import Sorter from './Sorter.svelte';
	import SettingsPage from './SettingsPage.svelte';
	import Soundboard from './Soundboard.svelte';
	import { route, settings } from './state.svelte.ts';

	// Audio may only start after a user gesture, so start it on the first touch anywhere.
	function firstGesture() {
		unlock();
		setVolume(settings.volume, settings.muted);
	}
</script>

<svelte:window onpointerdown={firstGesture} oncontextmenu={(e) => e.preventDefault()} />

{#if route.path === 'board'}
	<Board />
{:else if route.path === 'colour' || route.path.startsWith('colour/')}
	<Colouring />
{:else if route.path === 'jigsaw' || route.path.startsWith('jigsaw/')}
	<Jigsaw />
{:else if route.path === 'christmas' || route.path.startsWith('christmas/')}
	<Christmas />
{:else if route.path === 'jets'}
	<Jets />
{:else if route.path === 'sorter'}
	<Sorter />
{:else if route.path === 'sounds'}
	<Soundboard />
{:else if route.path === 'settings'}
	<SettingsPage />
{:else}
	<Home />
{/if}
