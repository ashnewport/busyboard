import { expect, test } from 'vitest';
import { BARS, SONGS, step } from '../src/core/xylophone.ts';

test('eight bars rise in pitch', () => {
	expect(BARS).toHaveLength(8);
	for (let i = 1; i < BARS.length; i++) expect(BARS[i]).toBeGreaterThan(BARS[i - 1]);
});

test('songs use only the bars there are', () => {
	for (const s of SONGS) for (const n of s.notes) expect(n >= 0 && n < BARS.length).toBe(true);
});

test('a play-along moves on only for the right bar', () => {
	const song = SONGS[0];
	expect(step(song, 0, 0)).toBe(1);
	expect(step(song, 2, 0)).toBe(2);
	expect(step(song, 2, 4)).toBe(3);
});
