import { getContext, setContext, untrack, type Snippet } from 'svelte';

// Lets a component deep inside a game (such as Zoomable's zoom buttons) put its controls in the
// GameShell's bottom dock, so they sit beside the play area and never on top of it.

const KEY = Symbol('shell');

export class Shell {
	dock: Snippet[] = $state([]);
}

export function provideShell() {
	return setContext(KEY, new Shell());
}

/** Shows `snippet` in the dock while the calling component lives. False when there's no shell. */
export function useDock(snippet: Snippet) {
	const shell = getContext<Shell | undefined>(KEY);
	if (!shell) return false;
	$effect(() =>
		untrack(() => {
			shell.dock = [...shell.dock, snippet];
			return () => (shell.dock = shell.dock.filter((s) => s !== snippet));
		})
	);
	return true;
}
