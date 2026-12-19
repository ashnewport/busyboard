// Copies the emoji the app uses from Fluent Emoji Flat (MIT, Microsoft) into public/emoji, one SVG
// per emoji named by its code points, so the art looks the same on every device and works offline.
// Run `pnpm emoji` after adding an emoji to the source; tests/emoji.test.ts fails until you do.
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { emojiIn, fileOf } from '../src/core/emoji.ts';

const set = 'node_modules/@iconify-json/fluent-emoji-flat';
const icons = JSON.parse(readFileSync(`${set}/icons.json`, 'utf8'));
const chars: Record<string, string> = JSON.parse(readFileSync(`${set}/chars.json`, 'utf8'));

function files(dir: string): string[] {
	return readdirSync(dir).flatMap((f) => {
		const p = join(dir, f);
		return statSync(p).isDirectory() ? files(p) : /\.(ts|svelte)$/.test(p) ? [p] : [];
	});
}

const used = new Set(files('src').flatMap((f) => emojiIn(readFileSync(f, 'utf8'))));
rmSync('public/emoji', { recursive: true, force: true });
mkdirSync('public/emoji');
const missing: string[] = [];
for (const e of [...used].sort()) {
	const key = fileOf(e);
	const name = chars[key] ?? chars[key.replace(/-fe0f/g, '')];
	const icon = name && (icons.icons[name] ?? icons.icons[icons.aliases?.[name]?.parent]);
	if (!icon) {
		missing.push(e);
		continue;
	}
	writeFileSync(`public/emoji/${key}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${icon.body}</svg>\n`);
}
console.log(`${used.size - missing.length} emoji written${missing.length ? `; not in the set: ${missing.join(' ')}` : ''}`);
