import { describe, expect, test } from 'vitest';
import { allSounds, categories } from '../src/core/catalog.ts';

describe('catalog', () => {
	test('has four categories with 8 to 12 sounds each', () => {
		expect(categories.map((c) => c.id)).toEqual(['animals', 'vehicles', 'instruments', 'silly']);
		for (const c of categories) expect(c.sounds.length).toBeGreaterThanOrEqual(8);
		for (const c of categories) expect(c.sounds.length).toBeLessThanOrEqual(12);
	});

	test('sound ids are unique, since they name sample files', () => {
		const ids = allSounds.map((s) => s.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
	});
});
