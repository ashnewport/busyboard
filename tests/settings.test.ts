import { expect, test } from 'vitest';
import { DEFAULTS, loadSettings, saveSettings } from '../src/core/settings.ts';

function memory(initial?: string) {
	let value = initial ?? null;
	return { getItem: () => value, setItem: (_: string, v: string) => (value = v) };
}

test('defaults when nothing is stored', () => {
	expect(loadSettings(memory())).toEqual(DEFAULTS);
});

test('defaults when storage is corrupt', () => {
	expect(loadSettings(memory('{nope'))).toEqual(DEFAULTS);
	expect(loadSettings(memory('null'))).toEqual(DEFAULTS);
});

test('round-trips and clamps values', () => {
	const store = memory();
	saveSettings(store, { age: 'big', volume: 0.3, muted: true, haptics: false });
	expect(loadSettings(store)).toEqual({ age: 'big', volume: 0.3, muted: true, haptics: false });
	expect(loadSettings(memory('{"volume":7,"age":"huge"}'))).toMatchObject({ volume: 1, age: 'little' });
});
