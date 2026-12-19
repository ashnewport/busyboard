import { expect, test } from 'vitest';
import { isComplete, loadFills, saveFills } from '../src/core/colouring.ts';
import { BLANK, pictures } from '../src/core/pictures.ts';

const house = pictures.find((p) => p.id === 'house')!;

test('pictures have unique ids and regions', () => {
	expect(new Set(pictures.map((p) => p.id)).size).toBe(pictures.length);
	for (const p of pictures) {
		expect(new Set(p.regions.map((r) => r.id)).size).toBe(p.regions.length);
		for (const r of p.regions) expect(r.d).toMatch(/^M[\d .\-MLHVQTAZ]+Z$/);
	}
});

test('a picture is complete when every region has a colour', () => {
	const all = Object.fromEntries(house.regions.map((r) => [r.id, '#ef476f']));
	expect(isComplete(house, all)).toBe(true);
	expect(isComplete(house, { ...all, sun: BLANK })).toBe(false);
	expect(isComplete(house, {})).toBe(false);
});

test('saved colours round-trip, and junk is dropped', () => {
	let stored: string | null = null;
	const storage = { getItem: () => stored, setItem: (_: string, v: string) => (stored = v) };
	saveFills(storage, { house: { sun: '#ffd166' } });
	expect(loadFills(storage)).toEqual({ house: { sun: '#ffd166' } });
	stored = JSON.stringify({ house: { sun: 'red', nope: '#000000', roof: '#ef476f' }, unicorn: {} });
	expect(loadFills(storage)).toEqual({ house: { roof: '#ef476f' } });
	stored = '{broken';
	expect(loadFills(storage)).toEqual({});
});
