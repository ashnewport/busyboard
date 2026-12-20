<script lang="ts">
	import { play } from '../audio/engine.ts';
	import type { Toy } from '../core/palette.ts';
	import { NOTES, PAN_SONGS, step, type PanSong } from '../core/steelpan.ts';
	import Celebrate from './kit/Celebrate.svelte';
	import Emoji from './kit/Emoji.svelte';
	import GameShell from './kit/GameShell.svelte';
	import Segmented from './kit/Segmented.svelte';
	import { squash } from './motion.ts';
	import { buzz } from './state.svelte.ts';

	// Two steel pans (real recordings, see docs/CREDITS.md), low on the left and high on the right (low on top in portrait). Each has all
	// twelve notes in a ring, C at the bottom and rising clockwise: the plain notes in colour, the
	// sharps in steel. Tap a note, or slide across; pick a song and the next note glows.
	const TONES: Toy[] = ['coral', 'tangerine', 'sun', 'mint', 'sky', 'ocean', 'lilac'];
	const pans = [NOTES.slice(0, 12), NOTES.slice(12)].map((notes) =>
		notes.map((n, k) => {
			const a = Math.PI / 2 + (k / 12) * Math.PI * 2;
			const natural = NOTES.slice(0, (n.i % 12) + 1).filter((m) => !m.sharp).length - 1;
			return { ...n, x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 38, tone: n.sharp ? undefined : TONES[natural] };
		})
	);

	let mode = $state<'free' | PanSong['id']>('free');
	const song = $derived(PAN_SONGS.find((s) => s.id === mode));
	let at = $state(0);
	let finished = $state(false);
	const next = $derived(song && !finished ? song.notes[at] : undefined);

	const els: HTMLElement[] = [];
	/** The note each finger is on, so sliding plays a note once as the finger enters it. */
	const fingers = new Map<number, number>();

	function strike(i: number) {
		void play(NOTES[i].sound);
		buzz();
		squash(els[i]);
		if (!song || finished) return;
		at = step(song, at, i);
		if (at === song.notes.length) setTimeout(() => (finished = true), 500);
	}

	function noteAt(e: PointerEvent): number | undefined {
		const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-note]');
		return el ? Number(el.dataset.note) : undefined;
	}

	function down(e: PointerEvent) {
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		const i = noteAt(e);
		fingers.set(e.pointerId, i ?? -1);
		if (i !== undefined) strike(i);
	}

	function move(e: PointerEvent) {
		if (!fingers.has(e.pointerId)) return;
		const i = noteAt(e);
		if (i === undefined || i === fingers.get(e.pointerId)) return;
		fingers.set(e.pointerId, i);
		strike(i);
	}

	function up(e: PointerEvent) {
		fingers.delete(e.pointerId);
	}

	function choose(m: typeof mode) {
		mode = m;
		at = 0;
		finished = false;
	}
</script>

{#snippet songs()}
	<Segmented label="Songs" options={[{ value: 'free', label: 'Play freely' }, ...PAN_SONGS.map((s) => ({ value: s.id, label: s.label }))]} value={mode} onchange={choose}>
		{#snippet face(m)}<Emoji text={PAN_SONGS.find((s) => s.id === m)?.emoji ?? '🎶'} />{/snippet}
	</Segmented>
{/snippet}

<GameShell dock={songs}>
	<div class="stage" role="group" aria-label="Steel drums" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up}>
		{#each pans as notes, p (p)}
			<div class="pan" class:high={p === 1} aria-label={p ? 'High pan' : 'Low pan'} role="group">
				{#each notes as n (n.i)}
					<button
						class="note"
						class:sharp={n.sharp}
						class:next={next === n.i}
						data-note={n.i}
						aria-label="{n.name}{p ? ' high' : ''}"
						style:left="{n.x}%"
						style:top="{n.y}%"
						style:--tone={n.tone ? `var(--${n.tone})` : undefined}
						onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), strike(n.i))}
					>
						<span class="dent" bind:this={els[n.i]}>{n.name}</span>
					</button>
				{/each}
			</div>
		{/each}
	</div>
</GameShell>

{#if finished}
	<Celebrate
		actions={[
			{ label: 'Again', emoji: '🔁', tone: 'sun', onclick: () => choose(mode) },
			{ label: 'Play freely', emoji: '🎶', onclick: () => choose('free') }
		]}
	/>
{/if}

<style>
	.stage {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 4%;
		padding: var(--space-4);
		container-type: size;
		touch-action: none;
		user-select: none;
	}

	/* A chrome bowl: bright in the middle, darker to the rim, with the drum's skirt below. */
	.pan {
		position: relative;
		flex: none;
		width: min(46cqw, 92cqh);
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(circle at 45% 40%, var(--surface), var(--bg-deep) 55%, var(--line) 80%, var(--ink-soft));
		box-shadow:
			inset 0 0 0 8px var(--ink-soft),
			inset 0 0 0 12px var(--line),
			0 14px 0 var(--ink-soft),
			var(--shadow-3);
	}

	/* The high pan is a little smaller, as real ones are. */
	.pan.high {
		width: min(40cqw, 80cqh);
	}

	.note {
		position: absolute;
		width: 18%;
		aspect-ratio: 1;
		padding: 0;
		border: none;
		border-radius: 50%;
		background: none;
		cursor: pointer;
		translate: -50% -50%;
	}

	/* A hammered dent, tinted with the note's colour. */
	.dent {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		border-radius: 50%;
		background: radial-gradient(circle at 40% 35%, var(--surface), var(--tone, var(--line)) 75%);
		box-shadow: inset 0 3px 6px rgb(46 42 59 / 0.3), 0 1px 0 var(--surface);
		color: var(--ink);
		font-size: clamp(0.8rem, 2.6cqmin, 1.3rem);
		font-weight: 600;
		pointer-events: none;
	}

	.sharp .dent {
		color: var(--ink-soft);
		font-size: clamp(0.7rem, 2cqmin, 1.05rem);
	}

	/* In a song, the note to play next glows and pulses. */
	.next .dent {
		box-shadow: inset 0 3px 6px rgb(46 42 59 / 0.3), 0 0 0 4px var(--surface), 0 0 0 8px var(--sun), var(--shadow-2);
		animation: pulse 0.8s ease-in-out infinite alternate;
	}

	@keyframes pulse {
		to {
			scale: 1.1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.next .dent {
			animation: none;
		}
	}

	@media (orientation: portrait) {
		.stage {
			flex-direction: column;
		}

		.pan {
			width: min(92cqw, 46cqh);
		}

		.pan.high {
			width: min(80cqw, 40cqh);
		}
	}
</style>
