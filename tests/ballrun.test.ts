import { expect, test } from 'vitest';
import { LEGS, route, type LegId } from '../src/core/ballrun.ts';

test('each gate setting ends in its own bucket', () => {
	expect(route({ a: 0, b: 0 })).toEqual({ legs: ['start', 'aLeft', 'bLeft'], bucket: 0 });
	expect(route({ a: 0, b: 1 })).toEqual({ legs: ['start', 'aLeft', 'bRight'], bucket: 1 });
	expect(route({ a: 1, b: 0 }).bucket).toBe(2);
	expect(route({ a: 1, b: 1 }).bucket).toBe(2);
});

test('legs join up and the marble only rolls downhill', () => {
	for (const gates of [{ a: 0, b: 0 }, { a: 0, b: 1 }, { a: 1, b: 0 }]) {
		const points = route(gates).legs.flatMap((leg: LegId, i) => LEGS[leg].points.slice(i === 0 ? 0 : 1));
		for (let i = 1; i < points.length; i++) expect(points[i][1]).toBeLessThan(points[i - 1][1]);
	}
	for (const leg of Object.values(LEGS)) {
		for (const [x, y] of leg.points) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(2.2);
	}
});
