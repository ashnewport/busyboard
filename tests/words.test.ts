import { expect, test } from 'vitest';
import { STORIES, wordAt, wordsOf } from '../src/core/stories.ts';
import { jumble, spellStep, THEMES } from '../src/core/words.ts';

test('every theme has words in lower-case letters, each with a picture', () => {
	for (const t of THEMES) {
		expect(t.words.length).toBeGreaterThanOrEqual(10);
		for (const w of t.words) {
			expect(w.word).toMatch(/^[a-z]+$/);
			expect(w.emoji).toBeTruthy();
		}
	}
});

test('a jumble has the same letters in a different order', () => {
	let s = 1;
	const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
	for (const t of THEMES) {
		for (const { word } of t.words) {
			const j = jumble(word, rand);
			expect([...j].sort().join('')).toBe([...word].sort().join(''));
			expect(j.join('')).not.toBe(word);
		}
	}
});

test('spelling moves on only for the right letter', () => {
	expect(spellStep('cat', 0, 'c')).toBe(1);
	expect(spellStep('cat', 1, 'c')).toBe(1);
	expect(spellStep('cat', 2, 't')).toBe(3);
});

test('stories have short pages, each with a picture', () => {
	expect(STORIES.length).toBe(6);
	for (const s of STORIES) {
		expect(s.pages.length).toBeGreaterThanOrEqual(5);
		for (const p of s.pages) {
			expect(p.picture).toBeTruthy();
			expect(wordsOf(p.text).length).toBeLessThanOrEqual(14);
		}
	}
});

test('a spoken character index finds its word', () => {
	const text = 'Pip is a little penguin.';
	expect(wordAt(text, 0)).toBe(0);
	expect(wordAt(text, 4)).toBe(1);
	expect(wordAt(text, 9)).toBe(3);
	expect(wordAt(text, 23)).toBe(4);
});
