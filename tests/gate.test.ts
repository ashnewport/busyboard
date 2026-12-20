import { expect, test } from 'vitest';
import { makeQuestion } from '../src/core/gate.ts';

test('every question is a sum of 3 to 9 with four sorted, distinct choices including the answer', () => {
	for (let i = 0; i < 500; i++) {
		const q = makeQuestion();
		expect(q.a).toBeGreaterThanOrEqual(3);
		expect(q.b).toBeLessThanOrEqual(9);
		expect(q.answer).toBe(q.a + q.b);
		expect(q.choices).toHaveLength(4);
		expect(new Set(q.choices).size).toBe(4);
		expect(q.choices).toContain(q.answer);
		expect(q.choices).toEqual([...q.choices].sort((x, y) => x - y));
		for (const c of q.choices) {
			expect(c).toBeGreaterThanOrEqual(6);
			expect(c).toBeLessThanOrEqual(18);
			expect(Math.abs(c - q.answer)).toBeLessThanOrEqual(3);
		}
	}
});

test('the edges still find three wrong choices', () => {
	expect(makeQuestion(() => 0).choices).toEqual([6, 7, 8, 9]);
	expect(makeQuestion(() => 0.999).choices).toEqual([15, 16, 17, 18]);
});
