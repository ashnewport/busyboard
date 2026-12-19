import { expect, test } from '@playwright/test';

test('serves a valid manifest', async ({ request }) => {
	const res = await request.get('/manifest.webmanifest');
	expect(res.ok()).toBe(true);
	const manifest = await res.json();
	expect(manifest.name).toBe('Busyboard');
	expect(manifest.display).toBe('standalone');
	for (const icon of manifest.icons) {
		expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
	}
});

test('works offline after the first load', async ({ page, context }) => {
	await page.goto('/');
	await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

	await context.setOffline(true);
	await page.reload();
	await page.getByRole('link', { name: 'Sounds' }).click();
	await expect(page.getByRole('button', { name: 'Piano' })).toBeVisible();
});
