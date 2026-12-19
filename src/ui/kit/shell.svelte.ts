import { getContext, setContext, untrack, type Snippet } from 'svelte';

// Lets a component deep inside a game put its controls in the GameShell: zoom buttons go in the
// parent pill (top right, with the other grown-up controls), child controls in the bottom dock.

const KEY = Symbol('shell');

export type Slot = 'parent' | 'dock';

export class Shell {
	parent: Snippet[] = $state([]);
	dock: Snippet[] = $state([]);
}

export function provideShell() {
	return setContext(KEY, new Shell());
}

/** Shows `snippet` in the shell's slot while the calling component lives. False when there's no shell. */
export function useSlot(slot: Slot, snippet: Snippet) {
	const shell = getContext<Shell | undefined>(KEY);
	if (!shell) return false;
	$effect(() =>
		untrack(() => {
			shell[slot] = [...shell[slot], snippet];
			return () => (shell[slot] = shell[slot].filter((s) => s !== snippet));
		})
	);
	return true;
}
