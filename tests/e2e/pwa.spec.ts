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
	await expect(page.getByRole('heading', { name: 'Busyboard' })).toBeVisible();

	// Wait until the service worker has installed and taken control of the page.
	await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

	await context.setOffline(true);
	await page.reload();
	await expect(page.getByRole('heading', { name: 'Busyboard' })).toBeVisible();
	await expect(page.locator('main img')).toHaveJSProperty('complete', true);
	expect(await page.locator('main img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});
