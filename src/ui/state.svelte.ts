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

// Hash routes (#/sounds, #/settings).
export const route = $state({ path: location.hash.slice(2) });
addEventListener('hashchange', () => {
	const path = location.hash.slice(2);
	if (path === route.path) return;
	route.path = path;
	void play('whoosh');
});

/** Goes to a route, replacing the current history entry: see the guard below. */
export function go(hash: string) {
	location.replace(hash.startsWith('#') ? hash : `#${hash}`);
}

// In-app links replace, never push, so history is always [guard, current page].
addEventListener('click', (e) => {
	const a = (e.target as Element).closest?.('a[href^="#"]');
	if (!a || e.defaultPrevented) return;
	e.preventDefault();
	go(a.getAttribute('href')!);
});

// The phone's Back must never leave a screen in one press: leaving is always a hold on Home or
// Back. Back lands on a guard entry behind the page; it puts the page straight back and wiggles
// the leave button as a hint. This also stops a pinned app (Android App pinning, Guided Access)
// from leaving and sticking on the splash screen. Chrome skips entries added without a tap when
// Back is pressed, so the page entry is re-pushed on every tap as well.
if (!history.state?.guard) {
	const start = location.hash || '#/';
	history.replaceState({ guard: true }, '', start);
	history.pushState({}, '', start);
}

function rearm() {
	if (history.state?.guard) history.pushState({}, '', `#/${route.path}`);
}

addEventListener('popstate', () => {
	if (!history.state?.guard) return;
	rearm();
	if (route.path) for (const el of document.querySelectorAll('[data-leave]')) el.dispatchEvent(new Event('hint'));
});
addEventListener('pointerdown', rearm, { capture: true });
