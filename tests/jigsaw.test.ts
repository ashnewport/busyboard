import { expect, test } from 'vitest';
import { makeEdges, nearHome, piecePath, scatter } from '../src/core/jigsaw.ts';
import { pictures } from '../src/core/pictures.ts';

test('every picture has a colour for every region', () => {
	for (const p of pictures) expect(Object.keys(p.colours).sort()).toEqual(p.regions.map((r) => r.id).sort());
});

test('edges are seeded, so a puzzle cuts the same way twice', () => {
	expect(makeEdges(4, 7)).toEqual(makeEdges(4, 7));
	expect(makeEdges(4, 7)).not.toEqual(makeEdges(4, 8));
});

test('neighbouring pieces fit: one has a tab where the other has a blank', () => {
	const edges = makeEdges(3, 1);
	const points = (d: string) => (d.match(/-?[\d.]+ -?[\d.]+/g) ?? []).map((p) => p.split(' ').map(Number));
	// Points on the shared edge between (0, 0) and (1, 0), corners excluded.
	const shared = (d: string) => points(d).filter(([x, y]) => x > 0.7 && x < 1.3 && y > 0.01 && y < 0.99);
	const a = shared(piecePath(0, 0, 3, edges));
	const b = shared(piecePath(1, 0, 3, edges));
	expect(a.length).toBeGreaterThan(3);
	expect(a.map(String).sort()).toEqual(b.map(String).sort());
});

test('border edges are straight', () => {
	const path = piecePath(0, 0, 1, makeEdges(1, 1));
	expect(path).toBe('M0 0L1 0L1 1L0 1L0 0Z');
});

test('pieces scatter inside the tray and snap only near home', () => {
	const area = { x: 3.5, y: 0, w: 3, h: 3 };
	for (const p of scatter(3, area, 5)) {
		expect(p.x).toBeGreaterThanOrEqual(3.5);
		expect(p.x + 1).toBeLessThanOrEqual(6.5);
		expect(p.y + 1).toBeLessThanOrEqual(3);
	}
	expect(nearHome({ col: 1, row: 1, x: 1.2, y: 0.9, placed: false })).toBe(true);
	expect(nearHome({ col: 1, row: 1, x: 1.6, y: 1, placed: false })).toBe(false);
});

test('smaller loose pieces are spread so their drawn size stays inside the tray', () => {
	const area = { x: 0, y: 3, w: 2, h: 2 };
	const size = 0.6;
	for (const p of scatter(3, area, 7, size)) {
		const [cx, cy] = [p.x + 0.5, p.y + 0.5];
		expect(cx - size / 2).toBeGreaterThanOrEqual(-1e-9);
		expect(cx + size / 2).toBeLessThanOrEqual(2 + 1e-9);
		expect(cy - size / 2).toBeGreaterThanOrEqual(3 - 1e-9);
		expect(cy + size / 2).toBeLessThanOrEqual(5 + 1e-9);
	}
});
