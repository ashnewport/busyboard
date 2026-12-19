<script lang="ts">
	import Page from './kit/Page.svelte';
	import { resetSettings, settings, updateSettings } from './state.svelte.ts';
</script>

<Page title="Settings" back="#/" width={600}>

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
</Page>

<style>
	section {
		margin-bottom: var(--space-5);
		padding: var(--space-4) var(--space-5);
		border-radius: var(--r-md);
		background: var(--surface);
		box-shadow: var(--shadow-1);
		font-size: var(--fs-body);
	}

	h2 {
		margin: 0 0 var(--space-2);
		font-size: var(--fs-body);
		font-weight: 600;
	}

	input[type='range'] {
		width: 100%;
		height: 40px;
		accent-color: var(--accent);
	}

	.toggle {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: var(--hit-parent);
	}

	.toggle input {
		width: 28px;
		height: 28px;
		accent-color: var(--accent);
	}

	.tip {
		color: var(--ink-soft);
	}

	.reset {
		min-height: var(--hit-parent);
		padding: 0 var(--space-5);
		border: none;
		border-radius: var(--r-pill);
		background: var(--bg-deep);
		color: var(--ink);
		font: inherit;
	}
</style>
