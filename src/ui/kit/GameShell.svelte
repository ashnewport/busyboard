<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconButton from './IconButton.svelte';
	import { provideShell } from './shell.svelte.ts';

	// The layout every game sits in: a top bar (hold-to-leave on the left; child controls, then one
	// small white pill of grown-up controls, on the right), the play area, an optional side tray and
	// a bottom dock of child controls. The chrome takes its own space, so it
	// never covers the play area. Full-screen games (canvas) set `overlay`: the play area then fills
	// the screen and the bars float over it.
	let {
		back = '#/',
		children,
		controls,
		parent,
		tray,
		dock,
		overlay = false
	}: {
		back?: string;
		children: Snippet;
		/** Child controls in the top bar, such as restart. */
		controls?: Snippet;
		/** Grown-up controls (2D/3D, piece count), grouped with zoom in one small pill. */
		parent?: Snippet;
		tray?: Snippet;
		dock?: Snippet;
		overlay?: boolean;
	} = $props();

	const shell = provideShell();
	const docked = $derived(!!dock || shell.dock.length > 0);
</script>

<div class="shell enter" class:overlay class:tray={!!tray}>
	<header class="top">
		<IconButton label={back === '#/' ? 'Home' : 'Back'} icon={back === '#/' ? 'home' : 'back'} href={back} hold />
		<div class="controls">
			{@render controls?.()}
			{#if parent || shell.parent.length}
				<div class="pill" role="group" aria-label="Grown-up controls">
					{#each shell.parent as p, i (i)}{@render p()}{/each}
					{@render parent?.()}
				</div>
			{/if}
		</div>
	</header>
	<main class="play">{@render children()}</main>
	{#if tray}<aside class="side">{@render tray()}</aside>{/if}
	{#if docked}
		<footer class="dock">
			{#each shell.dock as d, i (i)}{@render d()}{/each}
			{@render dock?.()}
		</footer>
	{/if}
</div>

<style>
	.shell {
		position: fixed;
		inset: 0;
		display: grid;
		grid-template:
			'top top' auto
			'play side' 1fr
			'dock side' auto / minmax(0, 1fr) auto;
		gap: var(--space-3);
		padding: var(--edge-t) var(--edge-r) var(--edge-b) var(--edge-l);
	}

	.top {
		grid-area: top;
		/* Above the play area, so the zoom arrows that hang below the pill stay on top. */
		position: relative;
		z-index: 2;
		display: flex;
		/* On narrow phones the controls may wrap to a second line; the way out stays top left. */
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--space-3);
		pointer-events: none;
	}

	.top > :global(*),
	.controls > :global(*),
	.dock > :global(*) {
		pointer-events: auto;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		min-height: var(--hit);
		align-items: center;
		justify-content: flex-end;
		gap: var(--space-3);
	}

	.pill {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--space-1);
		padding: 4px;
		border-radius: var(--r-pill);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-2);
	}

	/* A thin divider between groups in the pill. */
	.pill > :global(* + *) {
		padding-left: var(--space-1);
		border-left: 2px solid var(--line);
	}

	.play {
		grid-area: play;
		position: relative;
		/* Lets the play area's contents size themselves to it (cqw, cqh). */
		container-type: size;
		min-width: 0;
		min-height: 0;
	}

	.side {
		grid-area: side;
		min-height: 0;
	}

	.dock {
		grid-area: dock;
		display: flex;
		align-items: flex-end;
		gap: var(--space-3);
		pointer-events: none;
	}

	/* Portrait: the tray moves under the play area. */
	@media (orientation: portrait) {
		.shell.tray {
			grid-template:
				'top' auto
				'play' 1fr
				'side' auto
				'dock' auto / minmax(0, 1fr);
		}
	}

	.overlay .play {
		grid-area: 1 / 1 / -1 / -1;
		margin: calc(-1 * var(--edge-t)) calc(-1 * var(--edge-r)) calc(-1 * var(--edge-b)) calc(-1 * var(--edge-l));
	}

	.overlay .top,
	.overlay .dock {
		z-index: 1;
	}
</style>
