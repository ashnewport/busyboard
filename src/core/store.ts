// Saves to localStorage in batches: a burst of changes becomes one write, a moment later or as the
// page is hidden, so painting and tapping never wait on storage.

const pending = new Map<string, () => unknown>();
let timer: ReturnType<typeof setTimeout> | undefined;

function flush() {
	clearTimeout(timer);
	timer = undefined;
	for (const [key, value] of pending) {
		try {
			localStorage.setItem(key, JSON.stringify(value()));
		} catch {
			// Storage full or blocked: the game still works, it just won't remember.
		}
	}
	pending.clear();
}

/** Saves `value()` under `key` soon. Later calls for the same key replace earlier ones. */
export function saveSoon(key: string, value: () => unknown, delay = 500) {
	pending.set(key, value);
	timer ??= setTimeout(flush, delay);
}

if (typeof addEventListener === 'function') {
	addEventListener('pagehide', flush);
	addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
}
