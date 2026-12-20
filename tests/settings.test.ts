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

test('round-trips and cleans values', () => {
	const store = memory();
	saveSettings(store, { volume: 0.3, muted: true, haptics: false, fullscreen: true, style: 'wooden', views: { board: '3d' } });
	expect(loadSettings(store)).toEqual({ volume: 0.3, muted: true, haptics: false, fullscreen: true, style: 'wooden', views: { board: '3d' } });
	expect(loadSettings(memory('{"volume":7,"views":{"board":"4d","sorter":"2d"}}'))).toMatchObject({ volume: 1, views: { sorter: '2d' } });
});
