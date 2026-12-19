import { expect, test } from '@playwright/test';

test('every sound plays without errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/');
	await page.getByRole('link', { name: 'Sounds' }).click();
	await expect(page.getByRole('heading', { name: 'Sounds' })).toBeVisible();
	for (const button of await page.locator('.grid button').all()) await button.click();
	await page.getByRole('link', { name: 'Home' }).click();
	expect(await page.evaluate(() => location.hash)).toBe('#/');
	expect(errors).toEqual([]);
});

test('back button returns to home', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'Sounds' }).click();
	await page.goBack();
	await expect(page.getByRole('link', { name: 'Busy Board' })).toBeVisible();
});

test('settings persist across reloads', async ({ page }) => {
	await page.goto('/#/settings');
	await page.getByLabel('Mute').check();
	await page.reload();
	await expect(page.getByLabel('Mute')).toBeChecked();
});

test('every busy board widget responds without errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/');
	await page.getByRole('link', { name: 'Busy Board' }).click();
	const widgets = page.locator('.board button');
	await expect(widgets).toHaveCount(16);
	for (const widget of await widgets.all()) {
		await widget.click();
		await widget.click();
	}
	expect(errors).toEqual([]);
});

test('the 3D view is remembered, and its widgets respond', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/#/board');
	await page.getByRole('button', { name: '3D' }).click();
	await expect(page.locator('canvas')).toBeVisible();
	await expect(page.locator('.board')).toHaveCount(0);
	await page.reload();
	await expect(page.getByRole('button', { name: '3D' })).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('canvas')).toBeVisible();

	// The hidden keyboard buttons drive the same widgets as taps on the canvas.
	for (const button of await page.locator('.sr-only button').all()) await button.dispatchEvent('click');
	await page.mouse.click(640, 360);
	expect(errors).toEqual([]);
});

test('turning everything on starts a confetti party', async ({ page }) => {
	await page.goto('/#/board');
	const toggles = ['Light switch', 'Blue door', 'Sliding bolt', 'Zip', 'Padlock', 'Buckle', 'Toggle switch', 'Latch', 'Red door', 'Velcro strap'];
	for (const name of toggles) await page.getByRole('button', { name }).click();
	await expect(page.locator('body > canvas')).toHaveCount(1);
	await page.getByRole('button', { name: 'Shoe laces' }).click();
});

test('every 3D board loads and survives taps all over it', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/#/board');
	await page.getByRole('button', { name: '3D' }).click();
	for (const name of ['Chain reactions', 'Wires and lights', 'Marble run', 'Busy board']) {
		await page.getByRole('button', { name, exact: true }).click();
		await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('.stage canvas')).toHaveCount(1);
		await page.waitForTimeout(300);
		for (let x = 0.25; x < 0.8; x += 0.1) for (let y = 0.15; y < 0.85; y += 0.14) await page.mouse.click(1280 * x, 720 * y);
	}
	await page.waitForTimeout(1500);
	expect(errors).toEqual([]);
});
