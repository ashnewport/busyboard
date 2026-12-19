import { expect, test } from 'vitest';
import { allSounds, sounds } from '../src/core/catalog.ts';

test('the sounds board has 16 to 24 sounds', () => {
	expect(sounds.length).toBeGreaterThanOrEqual(16);
	expect(sounds.length).toBeLessThanOrEqual(24);
});

test('sound ids are unique, since they name sample files', () => {
	const ids = allSounds.map((s) => s.id);
	expect(new Set(ids).size).toBe(ids.length);
	for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
});
