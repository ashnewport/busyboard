import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

// The whole app is precached for offline use, so keep it under the 10 MB budget.
// Code is small; this leaves about 1 MB of headroom for it.
const LIMIT = 9 * 1024 * 1024;

function size(dir: string): number {
	return readdirSync(dir, { withFileTypes: true }).reduce(
		(sum, e) => sum + (e.isDirectory() ? size(join(dir, e.name)) : statSync(join(dir, e.name)).size),
		0
	);
}

test('assets fit the offline budget', () => {
	expect(size('public') + size('src/assets')).toBeLessThan(LIMIT);
});
