import { DEFAULTS, loadSettings, saveSettings, type Settings } from '../core/settings.ts';
import { setVolume } from '../audio/engine.ts';

export const settings: Settings = $state(loadSettings(localStorage));

export function updateSettings(patch: Partial<Settings>) {
	Object.assign(settings, patch);
	saveSettings(localStorage, settings);
	setVolume(settings.volume, settings.muted);
}

export function resetSettings() {
	updateSettings({ ...DEFAULTS });
}

export function buzz() {
	if (settings.haptics) navigator.vibrate?.(15);
}

// Hash routes (#/animals, #/settings) keep the browser and Android back buttons working.
export const route = $state({ path: location.hash.slice(2) });
addEventListener('hashchange', () => (route.path = location.hash.slice(2)));
