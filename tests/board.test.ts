import { expect, test } from 'vitest';
import { ABACUS_BEADS, board, tap } from '../src/core/board.ts';
import { allSounds } from '../src/core/catalog.ts';

const ids = new Set(allSounds.map((s) => s.id));
const widget = (kind: string) => board.find((w) => w.kind === kind)!;

test('every widget makes a sound that exists, from any state', () => {
	for (const def of board) {
		let state = 0;
		for (let i = 0; i < 8; i++) {
			const r = tap(def, state);
			expect(ids.has(r.sound), `${def.id} → ${r.sound}`).toBe(true);
			state = r.state;
		}
	}
});

test('doors play their animal when opened', () => {
	const door = board.find((w) => w.id === 'door-cow')!;
	expect(tap(door, 0)).toEqual({ state: 1, sound: 'cow' });
	expect(tap(door, 1)).toEqual({ state: 0, sound: 'door-close' });
});

test('abacus wraps after the last bead', () => {
	expect(tap(widget('abacus'), ABACUS_BEADS)).toEqual({ state: 0, sound: 'beads-reset' });
});

test('widget ids are unique', () => {
	expect(new Set(board.map((w) => w.id)).size).toBe(board.length);
});
