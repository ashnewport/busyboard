import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { emojiIn, fileOf } from '../src/core/emoji.ts';

const files = (dir: string): string[] =>
	readdirSync(dir).flatMap((f) => {
		const p = join(dir, f);
		return statSync(p).isDirectory() ? files(p) : /\.(ts|svelte)$/.test(p) ? [p] : [];
	});

test('finds emoji, including joined and variation forms', () => {
	expect(emojiIn('a ❤️🤍 b 🧸')).toEqual(['❤️', '🤍', '🧸']);
	expect(fileOf('❄️')).toBe('2744');
	expect(fileOf('🧸')).toBe('1f9f8');
});

test('every emoji in the source has bundled art (run pnpm emoji if not)', () => {
	const used = new Set(files('src').flatMap((f) => emojiIn(readFileSync(f, 'utf8'))));
	const missing = [...used].filter((e) => !existsSync(`public/emoji/${fileOf(e)}.svg`));
	expect(missing).toEqual([]);
});

// Chrome colours come from styles/tokens.css, so screens stay consistent: no raw hex colours or
// hard black shadows in component styles. Art keeps its own colours in markup and core/palette.ts.
test('component styles use design tokens, not raw colours', () => {
	const bad = files('src')
		.filter((f) => f.endsWith('.svelte'))
		.flatMap((f) => {
			const style = readFileSync(f, 'utf8').match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '';
			return style
				.split('\n')
				.filter((l) => /#[0-9a-f]{3,8}\b|rgba?\(0[ ,]/i.test(l))
				.map((l) => `${f}: ${l.trim()}`);
		});
	expect(bad).toEqual([]);
});
