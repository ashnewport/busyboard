import { expect, test } from '@playwright/test';

test('every soundboard button plays without errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/');
	for (const name of ['Animals', 'Vehicles', 'Instruments', 'Silly']) {
		await page.getByRole('link', { name }).click();
		await expect(page.getByRole('heading', { name })).toBeVisible();
		for (const button of await page.getByRole('button').all()) await button.click();
		await page.getByRole('link', { name: 'Home' }).click();
	}
	expect(await page.evaluate(() => location.hash)).toBe('#/');
	expect(errors).toEqual([]);
});

test('back button returns to home', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'Silly' }).click();
	await page.goBack();
	await expect(page.getByRole('link', { name: 'Animals' })).toBeVisible();
});

test('settings persist across reloads', async ({ page }) => {
	await page.goto('/#/settings');
	await page.getByRole('button', { name: /Big/ }).click();
	await page.getByLabel('Mute').check();
	await page.reload();
	await expect(page.getByRole('button', { name: /Big/ })).toHaveAttribute('aria-pressed', 'true');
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

test('Big mode shows the 3D board, and its widgets respond', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/#/settings');
	await page.getByRole('button', { name: /Big/ }).click();
	await page.getByRole('link', { name: 'Home' }).click();
	await page.getByRole('link', { name: 'Busy Board' }).click();
	await expect(page.locator('canvas')).toBeVisible();
	await expect(page.locator('.board')).toHaveCount(0);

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
