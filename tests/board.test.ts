import { expect, test } from 'vitest';
import { ABACUS_BEADS, board, surprise, tap, TOGGLES } from '../src/core/board.ts';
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

test('doors play their surprise when opened', () => {
	const door = board.find((w) => w.id === 'door-star')!;
	expect(tap(door, 0)).toEqual({ state: 1, sound: 'sparkle' });
	expect(tap(door, 1)).toEqual({ state: 0, sound: 'door-close' });
});

test('abacus wraps after the last bead', () => {
	expect(tap(widget('abacus'), ABACUS_BEADS)).toEqual({ state: 0, sound: 'beads-reset' });
});

test('widget ids are unique', () => {
	expect(new Set(board.map((w) => w.id)).size).toBe(board.length);
});

const allOff = () => Object.fromEntries(board.map((w) => [w.id, 0]));

test('opening a door or the padlock, or filling the abacus, pops', () => {
	const before = allOff();
	expect(surprise(widget('door'), before, { ...before, [widget('door').id]: 1 })).toBe('pop');
	expect(surprise(widget('padlock'), before, { ...before, padlock: 1 })).toBe('pop');
	expect(surprise(widget('padlock'), { ...before, padlock: 1 }, before)).toBeUndefined();
	expect(surprise(widget('abacus'), before, { ...before, abacus: ABACUS_BEADS })).toBe('pop');
	expect(surprise(widget('switch'), before, { ...before, switch: 1 })).toBeUndefined();
});

test('turning the last toggle on starts a party, once', () => {
	const on = Object.fromEntries(board.map((w) => [w.id, TOGGLES.has(w.kind) ? 1 : 0]));
	const almost = { ...on, laces: 0 };
	expect(surprise(widget('laces'), almost, on)).toBe('party');
	// Tapping a non-toggle while everything is on is not another party.
	expect(surprise(widget('button'), on, { ...on, button: 1 })).toBeUndefined();
});
