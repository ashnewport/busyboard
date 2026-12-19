<script lang="ts">
	import type { AgeMode } from '../core/settings.ts';
	import HomeButton from './HomeButton.svelte';
	import { resetSettings, settings, updateSettings } from './state.svelte.ts';

	const ages: { id: AgeMode; label: string; hint: string }[] = [
		{ id: 'little', label: 'Little', hint: '1 to 3 years, 2D board' },
		{ id: 'big', label: 'Big', hint: '3 to 6 years, 3D board' }
	];
</script>

<HomeButton />
<main>
	<h1>Settings</h1>

	<section>
		<h2>Age</h2>
		<div class="choice">
			{#each ages as a (a.id)}
				<button aria-pressed={settings.age === a.id} onclick={() => updateSettings({ age: a.id })}>
					<strong>{a.label}</strong>
					<small>{a.hint}</small>
				</button>
			{/each}
		</div>
	</section>

	<section>
		<h2><label for="volume">Volume</label></h2>
		<input
			id="volume"
			type="range"
			min="0"
			max="1"
			step="0.05"
			value={settings.volume}
			oninput={(e) => updateSettings({ volume: e.currentTarget.valueAsNumber })}
		/>
	</section>

	<section>
		<label class="toggle">
			<input type="checkbox" checked={settings.muted} onchange={(e) => updateSettings({ muted: e.currentTarget.checked })} />
			Mute
		</label>
		<label class="toggle">
			<input type="checkbox" checked={settings.haptics} onchange={(e) => updateSettings({ haptics: e.currentTarget.checked })} />
			Vibrate on tap <small>(Android only)</small>
		</label>
	</section>

	<p class="tip">No sound on an iPhone or iPad? Check that the silent switch is off.</p>

	<button class="reset" onclick={resetSettings}>Reset to defaults</button>
</main>

<style>
	main {
		max-width: 560px;
		margin: 0 auto;
		padding: max(16px, env(safe-area-inset-top)) 16px 32px;
		font-size: 1.2rem;
	}

	h1 {
		margin: 12px 0 24px;
		min-height: 56px;
		text-align: center;
	}

	h2 {
		font-size: 1.2rem;
	}

	section {
		margin-bottom: 28px;
	}

	.choice {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	.choice button {
		display: grid;
		gap: 4px;
		min-height: 88px;
		padding: 12px;
		border: 3px solid #0002;
		border-radius: 20px;
		background: #fff;
		font: inherit;
		color: inherit;
	}

	.choice button[aria-pressed='true'] {
		border-color: var(--accent);
		background: #ffe3cf;
	}

	input[type='range'] {
		width: 100%;
		height: 40px;
		accent-color: var(--accent);
	}

	.toggle {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 56px;
	}

	.toggle input {
		width: 32px;
		height: 32px;
		accent-color: var(--accent);
	}

	.tip {
		font-size: 1rem;
		opacity: 0.75;
	}

	.reset {
		min-height: 56px;
		padding: 0 20px;
		border: none;
		border-radius: 16px;
		background: #0001;
		font: inherit;
		color: inherit;
	}
</style>
