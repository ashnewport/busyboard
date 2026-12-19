import { expect, test } from 'vitest';
import { isComplete, loadFills, loadStrokes, saveFills, saveStrokes, strokePath } from '../src/core/colouring.ts';
import { bands } from '../src/core/paints.ts';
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

test('special paints are kept, unknown names are dropped', () => {
	let stored: string | null = JSON.stringify({ house: { sun: 'gold', roof: 'glitter-pink', door: 'mud' } });
	const storage = { getItem: () => stored, setItem: (_: string, v: string) => (stored = v) };
	expect(loadFills(storage)).toEqual({ house: { sun: 'gold', roof: 'glitter-pink' } });
});

test('strokes round-trip, and bad ones are dropped', () => {
	let stored: string | null = null;
	const storage = { getItem: () => stored, setItem: (_: string, v: string) => (stored = v) };
	const good = { region: 'paper', paint: 'silver', size: 18, d: strokePath([[10, 10], [11, 10], [20, 30]]) };
	saveStrokes(storage, { blank: [good] });
	expect(loadStrokes(storage)).toEqual({ blank: [good] });
	stored = JSON.stringify({ blank: [good, { ...good, region: 'nope' }, { ...good, d: 'M0 0"><script>' }, { ...good, size: 999 }, null] });
	expect(loadStrokes(storage)).toEqual({ blank: [good] });
});

test('stroke paths skip close points, and a tap is a dot', () => {
	expect(strokePath([[10, 10], [11, 10], [20, 30]])).toBe('M10 10L20 30');
	expect(strokePath([[5, 5]])).toBe('M5 5L5.1 5');
});

test('rainbow and metal strokes change colour along their length', () => {
	const d = strokePath(Array.from({ length: 60 }, (_, i): [number, number] => [i * 5, 100]));
	const rainbow = bands(d, 'rainbow');
	expect(rainbow.length).toBeGreaterThan(10);
	expect(new Set(rainbow.map((b) => b.colour)).size).toBeGreaterThan(5);
	expect(new Set(bands(d, 'gold').map((b) => b.colour)).size).toBeGreaterThan(5);
	expect(bands(d, '#ef476f')).toEqual([{ d, colour: '#ef476f' }]);
	expect(bands('M5 5L5.1 5', 'rainbow')).toHaveLength(1);
});
