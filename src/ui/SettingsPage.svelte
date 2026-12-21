<script lang="ts">
	import { play } from '../audio/engine.ts';
	import IconButton from './kit/IconButton.svelte';
	import Page from './kit/Page.svelte';
	import ParentGate from './ParentGate.svelte';
	import Slider from './kit/Slider.svelte';
	import Switch from './kit/Switch.svelte';
	import { STYLES, type Style } from '../core/settings.ts';
	import { keepFullscreen, resetSettings, settings, updateSettings } from './state.svelte.ts';

	const LOOKS: Record<Style, string> = { flat: 'Flat', wooden: 'Wooden', lowpoly: 'Low-poly' };

	// The installed app opens full screen by itself (manifest), so the switch is for the browser.
	const canFullscreen = document.fullscreenEnabled && !matchMedia('(display-mode: fullscreen)').matches;

	function setFullscreen(fullscreen: boolean) {
		updateSettings({ fullscreen });
		if (fullscreen) keepFullscreen();
		else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
	}

	// The gate lives here rather than on Home's gear so a typed or bookmarked #/settings is guarded
	// too. Solved once per visit: leaving Settings asks again next time.
	let passed = $state(false);
</script>

{#if !passed}
	<ParentGate onpass={() => (passed = true)} />
{:else}
	<Page title="Settings" back="#/" width={600}>
		<section>
			<h2>Sound</h2>
			<div class="row">
				<Slider label="Volume" value={settings.volume} disabled={settings.muted} oninput={(volume) => updateSettings({ volume })} />
				<IconButton label="Play a test sound" icon="speaker" size="parent" onclick={() => void play('bell')} />
			</div>
			<Switch label="Mute" checked={settings.muted} onchange={(muted) => updateSettings({ muted })} />
			<p class="tip">No sound on an iPhone or iPad? Check that the silent switch is off.</p>
		</section>

		<section>
			<h2 id="look">Look</h2>
			<div class="looks" role="radiogroup" aria-labelledby="look">
				{#each STYLES as style (style)}
					<button role="radio" aria-checked={settings.style === style} class="look" onclick={() => updateSettings({ style })}>
						<!-- A tiny page in that style; low-poly sits inside flat, as it only changes shapes. -->
						<span data-style={style === 'lowpoly' ? 'flat' : style}>
							<span class="mini" data-style={style}>
								<span class="mini-panel"><span class="mini-toy" style:--tone="var(--coral)"></span><span class="mini-toy" style:--tone="var(--mint)"></span><span class="mini-toy" style:--tone="var(--sky)"></span></span>
							</span>
						</span>
						{LOOKS[style]}
					</button>
				{/each}
			</div>
		</section>

		<section>
			<Switch label="Vibrate on tap" hint="Android only" checked={settings.haptics} onchange={(haptics) => updateSettings({ haptics })} />
		</section>

		<section>
			<h2>Keep little hands in the app</h2>
			{#if canFullscreen}
				<Switch label="Full screen" hint="Hides the phone's top bar and buttons" checked={settings.fullscreen} onchange={setFullscreen} />
			{/if}
			<p class="tip">
				<strong>Android:</strong> to lock the app until you unlock it, turn on App pinning in the phone's Settings (search for “pinning”). Then open Recent apps, tap the Busy Board icon at the top of its card and choose Pin. To unpin, hold Back and Recent apps together (with gestures, swipe up and hold).
			</p>
			<p class="tip"><strong>iPhone and iPad:</strong> Guided Access does the same: Settings, Accessibility, Guided Access, then triple-click the side or Home button in the app.</p>
		</section>

		<section>
			<div class="row">
				<span>Reset settings <small>Hold the button. Drawings are kept.</small></span>
				<IconButton label="Reset settings" icon="restart" size="parent" hold onclick={resetSettings} />
			</div>
		</section>

		<p class="about">
			Busy Board {__APP_VERSION__}<br />
			Works offline. No ads, no accounts, no tracking: nothing leaves this device.
		</p>
	</Page>
{/if}

<style>
	section {
		display: grid;
		gap: var(--space-2);
		margin-bottom: var(--space-5);
		padding: var(--space-4) var(--space-5);
		border-radius: var(--r-md);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-1);
		font-size: var(--fs-body);
	}

	h2 {
		margin: 0;
		font-size: var(--fs-body);
		font-weight: 600;
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
	}

	small {
		display: block;
		color: var(--ink-soft);
		font-size: 0.85em;
	}

	.tip {
		margin: 0;
		line-height: 1.45;
		color: var(--ink-soft);
		font-size: 0.9em;
	}

	.looks {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-2);
	}

	.look {
		display: grid;
		gap: var(--space-2);
		justify-items: center;
		min-width: 0;
		padding: var(--space-1);
		border: 3px solid transparent;
		border-radius: var(--r-md);
		background: none;
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}

	.look[aria-checked='true'] {
		border-color: var(--accent);
	}

	.mini {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 4 / 3;
		border-radius: var(--r-md);
		background: var(--page);
		background-attachment: scroll;
		box-shadow: var(--shadow-1);
	}

	.mini-panel {
		display: flex;
		gap: 4px;
		padding: 6px;
		border-radius: var(--r-sm);
		background: var(--texture), var(--surface);
		box-shadow: var(--shadow-1);
	}

	.mini-toy {
		width: 14px;
		height: 20px;
		border-radius: var(--r-sm);
		background: var(--texture), var(--tone);
		box-shadow: var(--lip);
	}

	.about {
		color: var(--ink-soft);
		text-align: center;
		font-size: 0.9em;
		line-height: 1.5;
	}
</style>
