import { expect, test } from 'vitest';
import { NOTES, PAN_SONGS, step } from '../src/core/steelpan.ts';

test('24 notes rise a semitone at a time, C4 to B5', () => {
	expect(NOTES).toHaveLength(24);
	expect(NOTES[0].hz).toBeCloseTo(261.63, 1);
	expect(NOTES[12].hz).toBeCloseTo(523.25, 1);
	for (let i = 1; i < NOTES.length; i++) expect(NOTES[i].hz / NOTES[i - 1].hz).toBeCloseTo(2 ** (1 / 12), 5);
	expect(NOTES.filter((n) => n.sharp)).toHaveLength(10);
	expect(new Set(NOTES.map((n) => n.sound)).size).toBe(24);
});

test('songs use only the notes there are', () => {
	for (const s of PAN_SONGS) for (const n of s.notes) expect(n >= 0 && n < NOTES.length).toBe(true);
});

test('a play-along moves on only for the right note', () => {
	const song = PAN_SONGS[0];
	expect(step(song, 0, song.notes[0])).toBe(1);
	expect(step(song, 0, 0)).toBe(0);
});
