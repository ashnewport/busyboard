import { readdirSync, readFileSync } from 'node:fs';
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

test('every sample replaces a catalog sound and is credited', () => {
	const ids = new Set(allSounds.map((s) => s.id));
	const credits = readFileSync('docs/CREDITS.md', 'utf8');
	const files = readdirSync('src/assets/sounds').filter((f) => !f.startsWith('.'));
	for (const file of files) {
		// MP3 only: older iOS Safari cannot decode Ogg.
		expect(file).toMatch(/^[a-z-]+\.mp3$/);
		expect(ids).toContain(file.replace(/\.mp3$/, ''));
		expect(credits).toContain(`\`${file}\``);
	}
});
