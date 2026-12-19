import { expect, test } from 'vitest';
import { holeAt, SHAPES, shapePath, shuffle } from '../src/core/sorter.ts';

test('shapes have unique ids and stay within the unit circle', () => {
	expect(new Set(SHAPES.map((s) => s.id)).size).toBe(SHAPES.length);
	for (const s of SHAPES) {
		expect(s.points.length).toBeGreaterThanOrEqual(3);
		for (const [x, y] of s.points) expect(Math.hypot(x, y)).toBeLessThanOrEqual(1.06);
		expect(shapePath(s, 50, 50, 10)).toMatch(/^M[\d. L-]+Z$/);
	}
});

test('shuffle keeps every item', () => {
	const ids = SHAPES.map((s) => s.id);
	expect(shuffle(ids).sort()).toEqual([...ids].sort());
});

test('a drop finds the nearest hole within reach', () => {
	const holes = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 100, y: 0 }];
	expect(holeAt(holes, 10, 5, 40)?.id).toBe('a');
	expect(holeAt(holes, 80, 0, 40)?.id).toBe('b');
	expect(holeAt(holes, 50, 60, 40)).toBeUndefined();
});
