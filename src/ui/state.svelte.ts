import { DEFAULTS, loadSettings, saveSettings, type Settings, type View } from '../core/settings.ts';
import { play, setVolume } from '../audio/engine.ts';

export const settings: Settings = $state(loadSettings(localStorage));

export function updateSettings(patch: Partial<Settings>) {
	Object.assign(settings, patch);
	saveSettings(localStorage, settings);
	setVolume(settings.volume, settings.muted);
}

export function resetSettings() {
	updateSettings(structuredClone(DEFAULTS));
}

export function viewOf(game: string): View {
	return settings.views[game] ?? '2d';
}

export function setView(game: string, view: View) {
	updateSettings({ views: { ...settings.views, [game]: view } });
}

/** Goes full screen if the setting is on and the browser allows it. Call from a tap. */
export function keepFullscreen() {
	if (settings.fullscreen && document.fullscreenEnabled && !document.fullscreenElement) {
		document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
	}
}

export function buzz() {
	if (settings.haptics) navigator.vibrate?.(15);
}

/** Feedback for an interface button (not a toy): a buzz and a soft tick. */
export function tick() {
	buzz();
	void play('tick');
}

// Hash routes (#/sounds, #/settings) keep the browser and Android back buttons working.
export const route = $state({ path: location.hash.slice(2) });
addEventListener('hashchange', () => {
	route.path = location.hash.slice(2);
	void play('whoosh');
});
