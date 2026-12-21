import { expect, test, type Locator, type Page } from '@playwright/test';

/** Presses and holds, for the buttons that leave, clear or open Settings. */
async function hold(page: Page, target: Locator, ms = 800) {
	await target.scrollIntoViewIfNeeded();
	const b = (await target.boundingBox())!;
	await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
	await page.mouse.down();
	await page.waitForTimeout(ms);
	await page.mouse.up();
}

/** Answers the parent gate's sum in front of Settings. */
async function solveGate(page: Page) {
	const question = page.getByRole('heading', { name: /^What is \d+ \+ \d+\?$/ });
	const [, a, b] = (await question.getAttribute('aria-label'))!.match(/(\d+) \+ (\d+)/)!;
	await page.getByRole('button', { name: String(Number(a) + Number(b)), exact: true }).click();
}

test('every sound plays without errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/');
	await page.getByRole('link', { name: 'Sounds' }).click();
	await expect(page.getByRole('heading', { name: 'Sounds' })).toBeVisible();
	for (const button of await page.locator('.grid button').all()) await button.click();
	// A quick tap on Home does nothing; holding it leaves.
	await hold(page, page.getByRole('button', { name: 'Home' }), 100);
	expect(await page.evaluate(() => location.hash)).toBe('#/sounds');
	await hold(page, page.getByRole('button', { name: 'Home' }));
	await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/');
	expect(errors).toEqual([]);
});

test('every screen leaves by a hold on its Home or Back button, with the ring, and a tap stays', async ({ page }) => {
	// Each screen and where its way out leads: games to Home, hub games to their hub.
	const screens: [string, string][] = [
		['sounds', ''],
		['board', ''],
		['colour', ''],
		['colour/house', 'colour'],
		['jigsaw', ''],
		['jigsaw/house', 'jigsaw'],
		['sorter', ''],
		['christmas', ''],
		['christmas/tree', 'christmas'],
		['christmas/snowman', 'christmas'],
		['christmas/catch', 'christmas'],
		['xylophone', ''],
		['steelpan', ''],
		['words', ''],
		['stories', ''],
		['stories/pip', 'stories'],
		['jets', ''],
		['settings', '']
	];
	for (const [from, to] of screens) {
		await page.goto(`/#/${from}`);
		const out = page.getByRole('button', { name: to ? 'Back' : 'Home', exact: true });
		await expect(out, from).toBeVisible();
		await out.click();
		expect(await page.evaluate(() => location.hash), `${from}: a tap stays`).toBe(`#/${from}`);
		// The ring shows while the press lasts, then the hold leaves.
		await out.scrollIntoViewIfNeeded();
		const b = (await out.boundingBox())!;
		await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
		await page.mouse.down();
		await expect(out, `${from}: ring`).toHaveClass(/holding/);
		await page.waitForTimeout(800);
		await page.mouse.up();
		await expect.poll(() => page.evaluate(() => location.hash), `${from}: hold`).toBe(`#/${to}`);
	}
});

test('the phone back button never leaves a screen or the app; only a hold does', async ({ page }) => {
	// From Home, a game, Settings and a game opened straight from a link, Back again and again
	// stays put, with or without a tap between.
	for (const [start, heading] of [
		['/', null],
		['/#/sounds', 'Sounds'],
		['/#/xylophone', null],
		['/#/settings', 'Grown-ups only']
	] as const) {
		// A fresh load each time: a hash-only goto would be a same-page push.
		await page.goto('about:blank');
		await page.goto(start);
		const url = page.url();
		for (let i = 0; i < 3; i++) {
			await page.goBack();
			await page.waitForTimeout(100);
			expect(page.url()).toBe(url);
			if (heading) await expect(page.getByRole('heading', { name: heading })).toBeVisible();
			if (i) await page.mouse.click(5, 400);
		}
	}
	// Into a game by a tile and out by a hold, then Back on Home still stays.
	await page.goto('/');
	await page.getByRole('link', { name: 'Sounds' }).click();
	await page.goBack();
	await expect(page.getByRole('heading', { name: 'Sounds' })).toBeVisible();
	await hold(page, page.getByRole('button', { name: 'Home', exact: true }));
	await expect(page.getByRole('link', { name: 'Busy Board' })).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('link', { name: 'Busy Board' })).toBeVisible();
	expect(new URL(page.url()).origin).toBe('http://localhost:4178');
});

test('Settings opens with a hold, and settings persist across reloads', async ({ page }) => {
	await page.goto('/');
	const gear = page.getByRole('button', { name: 'Settings' });
	await gear.click();
	const mute = page.getByRole('switch', { name: 'Mute' });
	await expect(mute).toHaveCount(0);
	await hold(page, gear);
	await expect(page.getByRole('heading', { name: 'Grown-ups only' })).toBeVisible();
	await expect(mute).toHaveCount(0);
	await solveGate(page);
	await mute.click();
	// A reload is a new visit, so the gate asks again.
	await page.reload();
	await solveGate(page);
	await expect(mute).toBeChecked();
	// Reset needs a hold too.
	const reset = page.getByRole('button', { name: 'Reset settings' });
	await reset.click();
	await expect(mute).toBeChecked();
	await hold(page, reset);
	await expect(mute).not.toBeChecked();
});

test('the Look setting restyles the app and is kept', async ({ page }) => {
	await page.goto('/#/settings');
	await solveGate(page);
	const html = page.locator('html');
	await expect(html).toHaveAttribute('data-style', 'flat');
	await page.getByRole('radio', { name: 'Wooden' }).click();
	await expect(html).toHaveAttribute('data-style', 'wooden');
	await page.reload();
	await expect(html).toHaveAttribute('data-style', 'wooden');
	await solveGate(page);
	await page.getByRole('radio', { name: 'Low-poly' }).click();
	await expect(page.getByRole('radio', { name: 'Low-poly' })).toBeChecked();
	await expect(html).toHaveAttribute('data-style', 'lowpoly');
});

test('the full-screen switch goes full screen and comes back after leaving it', async ({ page }) => {
	await page.goto('/#/settings');
	await solveGate(page);
	await page.getByRole('switch', { name: 'Full screen' }).click();
	await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
	// Leaving full screen (as a swipe on the phone's bars would) is undone by the next tap.
	await page.evaluate(() => document.exitFullscreen());
	await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
	await page.getByRole('heading', { name: 'Sound' }).click();
	await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
	await page.getByRole('switch', { name: 'Full screen' }).click();
	await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
});

test('the parent gate guards #/settings and a wrong answer goes Home', async ({ page }) => {
	await page.goto('/#/settings');
	const question = page.getByRole('heading', { name: /^What is/ });
	const [, a, b] = (await question.getAttribute('aria-label'))!.match(/(\d+) \+ (\d+)/)!;
	const choices = page.getByRole('main').getByRole('button', { name: /^\d+$/ });
	await expect(choices).toHaveCount(4);
	const wrong = (await choices.allTextContents()).find((t) => Number(t) !== Number(a) + Number(b))!;
	await page.getByRole('button', { name: wrong, exact: true }).click();
	await expect(page).toHaveURL(/#\/$/);
	await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
});

test('every busy board widget responds without errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/');
	await page.getByRole('link', { name: 'Busy Board' }).click();
	const widgets = page.locator('.board button');
	await expect(widgets).toHaveCount(16);
	// Keyboard clicks work every widget, whatever its gesture.
	for (const widget of await widgets.all()) {
		await widget.press('Enter');
		await widget.press('Enter');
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

/** Works a 2D widget the way it wants: a slide, a long press or a tap. */
async function work(page: Page, name: string, how: 'tap' | 'x' | 'y' | 'hold' = 'tap') {
	const box = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
	const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
	await page.mouse.move(x, y);
	await page.mouse.down();
	if (how === 'x' || how === 'y') await page.mouse.move(x + (how === 'x' ? 60 : 0), y + (how === 'y' ? 60 : 0), { steps: 5 });
	if (how === 'hold') await page.waitForTimeout(600);
	await page.mouse.up();
}

test('turning everything on starts a confetti party, and slides and long presses are needed', async ({ page }) => {
	await page.goto('/#/board');
	// A tap does nothing to widgets worked by slide or long press.
	await work(page, 'Light switch');
	await work(page, 'Blue door');
	const toggles = { 'Light switch': 'y', 'Blue door': 'hold', 'Sliding bolt': 'x', Zip: 'y', Padlock: 'tap', Buckle: 'tap', 'Toggle switch': 'y', Latch: 'tap', 'Red door': 'hold', 'Velcro strap': 'tap' } as const;
	for (const [name, how] of Object.entries(toggles)) await work(page, name, how);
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

test('every region of every colouring picture can be tapped, and finishing one is saved', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));

	await page.goto('/#/colour');
	const names = await page.locator('.grid a').evaluateAll((links) => links.map((a) => a.getAttribute('aria-label')!));
	for (const name of names) {
		await page.goto('/#/colour');
		await page.getByRole('link', { name }).click();
		await page.getByRole('radio', { name: 'Colour #f2685c' }).click();
		// For each region, find a point where a tap lands on that region and not on one above it.
		const points = await page.locator('.canvas path.fill').evaluateAll((paths) =>
			paths.map((path) => {
				const box = path.getBoundingClientRect();
				for (let fy = 0.5; fy < 1; fy += 0.05)
					for (const sy of [1, -1])
						for (let fx = 0.5; fx < 1; fx += 0.05)
							for (const sx of [1, -1]) {
								const x = box.left + box.width * (sx > 0 ? fx : 1 - fx);
								const y = box.top + box.height * (sy > 0 ? fy : 1 - fy);
								if (document.elementFromPoint(x, y) === path) return [x, y];
							}
				return null;
			})
		);
		expect(points.every(Boolean), `${name}: every region reachable`).toBe(true);
		for (const [x, y] of points as number[][]) await page.mouse.click(x, y);
		await expect(page.locator('.canvas path.fill[fill="#ffffff"]')).toHaveCount(0);
		// A finished picture gets the finish overlay (the blank page never finishes).
		if (name !== 'Blank page') await expect(page.getByRole('dialog', { name: 'Well done!' })).toBeVisible();
	}
	await page.reload();
	await expect(page.locator('.canvas path.fill[fill="#ffffff"]')).toHaveCount(0);
	expect(errors).toEqual([]);
});

test('the brush paints strokes that stay after a reload', async ({ page }) => {
	await page.goto('/#/colour/house');
	await page.getByRole('button', { name: 'Brush big' }).click();
	await page.getByRole('radio', { name: 'Gold' }).click();
	const box = (await page.locator('.canvas').boundingBox())!;
	await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.1);
	await page.mouse.down();
	for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width * (0.2 + i * 0.05), box.y + box.height * 0.1);
	await page.mouse.up();
	// Gold changes colour along the stroke, in short bands, with one layer of glitter on top.
	const bands = await page.locator('.canvas path.stroke').count();
	expect(bands).toBeGreaterThan(5);
	const colours = await page.locator('.canvas path.stroke').evaluateAll((ps) => new Set(ps.map((p) => p.getAttribute('stroke'))).size);
	expect(colours).toBeGreaterThan(3);
	await expect(page.locator('.canvas path.glint')).toHaveCount(1);
	await page.reload();
	await expect(page.locator('.canvas path.stroke')).toHaveCount(bands);
});

test('a jigsaw can be solved by dragging every piece home', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));

	await page.goto('/#/jigsaw');
	await page.getByRole('link', { name: 'Rocket' }).click();
	await page.getByRole('button', { name: '9 pieces' }).click();
	await expect(page.locator('svg.piece')).toHaveCount(9);
	for (let round = 0; round < 30 && (await page.locator('svg.piece:not(.placed)').count()) > 0; round++) {
		// Pick a loose piece whose centre is not covered by another piece, and drag it home.
		const move = await page.evaluate(() => {
			const ghost = document.querySelector('svg.ghost')!.getBoundingClientRect();
			const n = Math.round(Math.sqrt(document.querySelectorAll('svg.piece').length));
			const cell = ghost.width / n;
			for (const [i, svg] of [...document.querySelectorAll('svg.piece')].entries()) {
				if (svg.classList.contains('placed')) continue;
				const r = svg.getBoundingClientRect();
				const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
				if (!svg.contains(document.elementFromPoint(x, y))) continue;
				const [col, row] = svg.getAttribute('viewBox')!.split(' ').map(Number).map((v) => Math.round(v + 0.3));
				return { from: [x, y], to: [ghost.left + (col + 0.5) * cell, ghost.top + (row + 0.5) * cell], i };
			}
			return null;
		});
		if (!move) break;
		await page.mouse.move(move.from[0], move.from[1]);
		await page.mouse.down();
		await page.mouse.move(move.to[0], move.to[1], { steps: 6 });
		await page.mouse.up();
		await page.waitForTimeout(300);
	}
	await expect(page.locator('svg.piece.placed')).toHaveCount(9);
	// The finish overlay moves on to the next picture, with a fresh puzzle.
	await page.getByRole('button', { name: 'Next' }).click();
	await expect.poll(() => page.evaluate(() => location.hash)).not.toBe('#/jigsaw/rocket');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(page.locator('svg.piece.placed')).toHaveCount(0);
	expect(errors).toEqual([]);
});

test('the shape sorter can be finished by dragging, and wrong holes bounce', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));

	await page.goto('/');
	await page.getByRole('link', { name: 'Shapes' }).click();
	await expect(page.locator('.piece')).toHaveCount(6);
	const centre = async (sel: string) => {
		const b = (await page.locator(sel).boundingBox())!;
		return [b.x + b.width / 2, b.y + b.height / 2];
	};
	const drag = async (from: number[], to: number[]) => {
		await page.mouse.move(from[0], from[1]);
		await page.mouse.down();
		await page.mouse.move(to[0], to[1], { steps: 8 });
		await page.mouse.up();
		await page.waitForTimeout(400);
	};
	const holes = page.locator('.hole');
	for (let i = 0; i < 6; i++) {
		const hole = await centre(`.hole >> nth=${i}`);
		const holeShape = await holes.nth(i).getAttribute('data-shape');
		const piece = page.locator(`.piece[data-shape="${holeShape}"]`);
		// A shape dropped on a wrong hole goes back to the tray.
		if (i === 0) {
			const other = page.locator(`.piece:not([data-shape="${holeShape}"]):not(.placed)`).first();
			const from = await other.boundingBox();
			await drag([from!.x + from!.width / 2, from!.y + from!.height / 2], hole);
			await expect(page.locator('.piece.placed')).toHaveCount(0);
		}
		const b = (await piece.boundingBox())!;
		await drag([b.x + b.width / 2, b.y + b.height / 2], hole);
		await expect(page.locator('.piece.placed')).toHaveCount(i + 1);
	}
	await expect(page.locator('body > canvas')).toHaveCount(1);
	// The finish overlay offers a new round.
	await page.getByRole('button', { name: 'Again', exact: true }).click();
	await expect(page.locator('.piece.placed')).toHaveCount(0);
	// Start again puts placed shapes back in the tray.
	const b = (await page.locator('.piece >> nth=0').boundingBox())!;
	const hole = await centre(`.hole[data-shape="${await page.locator('.piece >> nth=0').getAttribute('data-shape')}"]`);
	await drag([b.x + b.width / 2, b.y + b.height / 2], hole);
	await expect(page.locator('.piece.placed')).toHaveCount(1);
	await hold(page, page.getByRole('button', { name: 'Start again' }));
	await expect(page.locator('.piece.placed')).toHaveCount(0);
	expect(errors).toEqual([]);
});

test('the 3D shape sorter loads and takes shapes', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

	await page.goto('/#/sorter');
	await page.getByRole('button', { name: '3D' }).click();
	await expect(page.locator('.stage canvas')).toHaveCount(1);
	await page.waitForTimeout(500);
	for (const button of await page.locator('.sr-only button').all()) await button.dispatchEvent('click');
	await page.mouse.move(640, 600);
	await page.mouse.down();
	await page.mouse.move(640, 200, { steps: 8 });
	await page.mouse.up();
	await page.waitForTimeout(1500);
	expect(errors).toEqual([]);
});

test('zoom buttons enlarge the board, and the view can be moved by arrows and by dragging', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));

	await page.goto('/#/board');
	const box = page.locator('.zoomable');
	await expect(page.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
	await expect(page.getByRole('button', { name: 'Move right' })).toHaveCount(0);
	await page.getByRole('button', { name: 'Zoom in' }).click();
	await page.getByRole('button', { name: 'Zoom in' }).click();
	await expect(page.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
	const before = await box.evaluate((el) => el.scrollLeft);
	await page.getByRole('button', { name: 'Move right' }).click();
	await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before);
	await page.waitForTimeout(800); // let the smooth scroll finish
	// Dragging from a tap-only widget moves the view instead of pressing it.
	const [x, y] = await page.evaluate(() => {
		for (const b of document.querySelectorAll('.board button:not([data-nopan])')) {
			const r = b.getBoundingClientRect();
			const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
			if (cx > 100 && cx < innerWidth - 200 && cy > 120 && cy < innerHeight - 50) return [cx, cy];
		}
		return [0, 0];
	});
	expect(x).toBeGreaterThan(0);
	const left = await box.evaluate((el) => el.scrollLeft);
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + 100, y, { steps: 6 });
	await page.mouse.up();
	expect(await box.evaluate((el) => el.scrollLeft)).toBeLessThan(left);

	// The 3D boards zoom too.
	await page.getByRole('button', { name: '3D' }).click();
	await expect(page.locator('.stage canvas')).toHaveCount(1);
	await page.getByRole('button', { name: 'Zoom in' }).click();
	await page.getByRole('button', { name: 'Move left' }).click();
	await page.mouse.move(640, 650);
	await page.mouse.down();
	await page.mouse.move(500, 600, { steps: 5 });
	await page.mouse.up();
	await page.getByRole('button', { name: 'Zoom out' }).click();
	expect(errors).toEqual([]);
});

/** Drags a tray sticker onto the scene, at a fraction of its size. */
async function sticker(page: Page, name: string, fx: number, fy: number) {
	const t = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
	const s = (await page.locator('.scene svg').boundingBox())!;
	await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
	await page.mouse.down();
	await page.mouse.move(s.x + s.width * fx, s.y + s.height * fy, { steps: 6 });
	await page.mouse.up();
}

test('the tree can be decorated and lit, and decorations are kept', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto('/');
	await page.getByRole('link', { name: 'Christmas' }).click();
	await page.getByRole('link', { name: 'Decorate the tree' }).click();
	await sticker(page, 'Red bauble', 0.4, 0.5);
	await sticker(page, 'Star', 0.5, 0.16);
	await expect(page.locator('.placed')).toHaveCount(2);
	// Only one star.
	await expect(page.getByRole('button', { name: 'Star', exact: true })).toBeDisabled();
	await page.getByRole('button', { name: 'Lights' }).click();
	await expect(page.getByRole('button', { name: 'Lights' })).toHaveAttribute('aria-pressed', 'true');
	await page.waitForTimeout(700);
	await page.reload();
	await expect(page.locator('.placed')).toHaveCount(2);
	await hold(page, page.getByRole('button', { name: 'Back' }));
	await expect(page.getByRole('link', { name: 'Build a snowman' })).toBeVisible();
	expect(errors).toEqual([]);
});

test('snowballs stack biggest first, then the snowman can be dressed', async ({ page }) => {
	await page.goto('/#/christmas/snowman');
	await hold(page, page.getByRole('button', { name: 'Start again' }));
	await expect(page.getByRole('button', { name: 'Small snowball' })).toBeDisabled();
	await sticker(page, 'Big snowball', 0.5, 0.5);
	await sticker(page, 'Middle snowball', 0.5, 0.5);
	await sticker(page, 'Small snowball', 0.5, 0.5);
	await expect(page.locator('.placed')).toHaveCount(3);
	await sticker(page, 'Hat', 0.5, 0.3);
	await sticker(page, 'Carrot nose', 0.52, 0.38);
	await expect(page.locator('.placed')).toHaveCount(5);
	// Dragging a sticker off the picture puts it away.
	const hat = (await page.locator('.placed').nth(3).boundingBox())!;
	await page.mouse.move(hat.x + hat.width / 2, hat.y + hat.height / 2);
	await page.mouse.down();
	await page.mouse.move(1200, 700, { steps: 6 });
	await page.mouse.up();
	await expect(page.locator('.placed')).toHaveCount(4);
});

test('the tree zooms, and stickers still land under the finger when zoomed in', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto('/#/christmas/tree');
	await hold(page, page.getByRole('button', { name: 'Start again' }));
	await page.getByRole('button', { name: 'Zoom in' }).click();
	await page.getByRole('button', { name: 'Zoom in' }).click();
	await expect(page.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
	// Drop a bauble in the middle of what is on screen: it lands there, not where it would unzoomed.
	const view = (await page.locator('.scene').boundingBox())!;
	const [x, y] = [view.x + view.width / 2, view.y + view.height / 2];
	const t = (await page.getByRole('button', { name: 'Red bauble' }).boundingBox())!;
	await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
	await page.mouse.down();
	await page.mouse.move(x, y, { steps: 6 });
	await page.mouse.up();
	await expect(page.locator('.placed')).toHaveCount(1);
	const b = (await page.locator('.placed').boundingBox())!;
	expect(Math.abs(b.x + b.width / 2 - x)).toBeLessThan(20);
	expect(Math.abs(b.y + b.height / 2 - y)).toBeLessThan(30);
	// A drag on the picture itself moves the view.
	const box = page.locator('.scene .zoomable');
	const top = await box.evaluate((el) => el.scrollTop);
	await page.mouse.move(view.x + 40, view.y + 40);
	await page.mouse.down();
	await page.mouse.move(view.x + 40, view.y + 140, { steps: 6 });
	await page.mouse.up();
	expect(await box.evaluate((el) => el.scrollTop)).toBeLessThan(top);
	await expect(page.locator('.placed')).toHaveCount(1);
	// Dragging the bauble onto the tray puts it away, even over a part of the picture out of sight.
	const placed = (await page.locator('.placed').boundingBox())!;
	const tray = (await page.getByRole('group', { name: 'Stickers' }).boundingBox())!;
	await page.mouse.move(placed.x + placed.width / 2, placed.y + placed.height / 2);
	await page.mouse.down();
	await page.mouse.move(tray.x + tray.width / 2, tray.y + tray.height / 2, { steps: 6 });
	await page.mouse.up();
	await expect(page.locator('.placed')).toHaveCount(0);
	await page.getByRole('button', { name: 'Zoom out' }).click();
	await page.getByRole('button', { name: 'Zoom out' }).click();
	await expect(page.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
	expect(errors).toEqual([]);
});

test('catch the presents and Dino Jets run without errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto('/#/christmas/catch');
	for (let x = 100; x < 1200; x += 100) {
		await page.mouse.move(x, 600);
		await page.waitForTimeout(150);
	}
	await page.goto('/');
	await page.getByRole('link', { name: 'Dino Jets' }).click();
	await expect(page.getByLabel('3 hearts left')).toBeVisible();
	await page.mouse.move(300, 300);
	await page.waitForTimeout(3000);
	expect(errors).toEqual([]);
});

test('Dino Jets ends after three bumps, and Play again restarts with full hearts', async ({ page }) => {
	test.setTimeout(60_000);
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	// Every dinosaur is a T-rex. The jet flies just above their path: its shots pass over them, but
	// its body still bumps them. The numbers follow the game's sizes at 1280 × 720.
	await page.addInitScript(() => (Math.random = () => 0.6));
	await page.goto('/#/jets');
	const u = 54;
	const ground = 720 - u * 1.2;
	await page.mouse.move(300, ground - 1.09 * u);
	await expect(page.getByLabel('2 hearts left')).toBeVisible({ timeout: 20_000 });
	await expect(page.getByRole('heading', { name: 'Great flying!' })).toBeVisible({ timeout: 30_000 });
	await expect(page.getByLabel('0 hearts left')).toBeVisible();
	await page.getByRole('button', { name: 'Play again' }).click();
	await expect(page.getByLabel('3 hearts left')).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Great flying!' })).toHaveCount(0);
	expect(errors).toEqual([]);
});

test('Dino Jets drops power-ups and brings in the boss at 30 points', async ({ page }) => {
	test.setTimeout(120_000);
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	// Every dinosaur is a pterodactyl on the same line, and every one drops a power-up.
	await page.addInitScript(() => (Math.random = () => 0.1));
	await page.goto('/#/jets');
	const u = 54;
	const ground = 720 - u * 1.2;
	await page.mouse.move(300, u * 1.8 + 0.1 * (ground - u * 3.2));
	await expect(page.getByLabel('Triple shot on')).toBeVisible({ timeout: 20_000 });
	const boss = page.getByRole('meter', { name: 'Boss health' });
	await expect(boss).toBeVisible({ timeout: 90_000 });
	await page.mouse.move(300, ground - u * 1.6);
	await expect.poll(async () => Number(await boss.getAttribute('aria-valuenow')), { timeout: 15_000 }).toBeLessThan(30);
	expect(errors).toEqual([]);
});

test('the xylophone plays, slides and finishes a play-along song', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto('/');
	await page.getByRole('link', { name: 'Xylophone' }).click();
	const bars = page.locator('[data-bar]');
	await expect(bars).toHaveCount(8);
	// A slide across every bar.
	const first = (await bars.first().boundingBox())!;
	const last = (await bars.last().boundingBox())!;
	await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2);
	await page.mouse.down();
	await page.mouse.move(last.x + last.width / 2, last.y + last.height / 2, { steps: 20 });
	await page.mouse.up();
	// Up the stairs: each bar in turn glows until it is played.
	await page.getByRole('button', { name: 'Up the stairs' }).click();
	for (let i = 0; i < 8; i++) {
		await expect(bars.nth(i)).toHaveClass(/next/);
		const b = (await bars.nth(i).boundingBox())!;
		await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
	}
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.getByRole('button', { name: 'Play freely' }).last().click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	expect(errors).toEqual([]);
});

test('the steel drums play, slide and finish a play-along song', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto('/');
	await page.getByRole('link', { name: 'Steel Drums' }).click();
	const notes = page.locator('[data-note]');
	await expect(notes).toHaveCount(24);
	// A slide across the low pan.
	const a = (await notes.nth(0).boundingBox())!;
	const b = (await notes.nth(6).boundingBox())!;
	await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
	await page.mouse.down();
	await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 });
	await page.mouse.up();
	// Up the stairs: each note in turn glows until it is played.
	await page.getByRole('button', { name: 'Up the stairs' }).click();
	for (const i of [0, 2, 4, 5, 7, 9, 11, 12]) {
		await expect(notes.nth(i)).toHaveClass(/next/);
		const n = (await notes.nth(i).boundingBox())!;
		await page.mouse.click(n.x + n.width / 2, n.y + n.height / 2);
	}
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.getByRole('button', { name: 'Play freely' }).last().click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	expect(errors).toEqual([]);
});

/** Records what would be said, in place of the device's voice. */
async function stubSpeech(page: Page) {
	await page.addInitScript(() => {
		const said: string[] = ((window as unknown as { said: string[] }).said = []);
		speechSynthesis.speak = (u: SpeechSynthesisUtterance) => {
			said.push(u.text);
			setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 50);
		};
	});
}
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: string[] }).said);

test('word cards are read aloud, and a word can be spelled letter by letter', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await stubSpeech(page);
	await page.goto('/');
	await page.getByRole('link', { name: 'Words' }).click();
	await page.getByRole('button', { name: 'cat', exact: true }).click();
	await expect.poll(() => said(page)).toContain('cat');
	await page.getByRole('button', { name: 'Spell it' }).click();
	// Tap the letters: a wrong one stays put, the right one moves into place. Try each until done.
	const next = page.getByRole('button', { name: 'Next word' });
	const open = page.locator('.tile:not(:disabled)');
	const filled = page.locator('.slot.filled');
	while (!(await next.isVisible())) {
		const before = await filled.count();
		for (let i = 0; i < (await open.count()); i++) {
			await open.nth(i).click();
			if ((await filled.count()) > before) break;
		}
	}
	await expect(page.getByRole('button', { name: 'Next word' })).toBeVisible();
	await page.getByRole('button', { name: 'Next word' }).click();
	await expect(page.getByRole('button', { name: /^Letter / }).first()).toBeEnabled();
	expect(errors).toEqual([]);
});

test('a story reads each page aloud and ends with The end', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await stubSpeech(page);
	await page.goto('/');
	await page.getByRole('link', { name: 'Stories' }).click();
	await page.getByRole('link', { name: 'Where Is the Moon?' }).click();
	await expect(page.getByLabel('Page 1 of 6')).toBeVisible();
	await page.getByRole('button', { name: 'Next page' }).click();
	await expect.poll(() => said(page)).toContain('Is the moon in the tree? No!');
	// Tapping a word says just that word.
	await page.getByRole('button', { name: 'tree?', exact: true }).click();
	await expect.poll(() => said(page)).toContain('tree');
	for (let i = 2; i <= 6; i++) await page.getByRole('button', { name: 'Next page' }).click();
	await expect(page.getByRole('heading', { name: 'The end!' })).toBeVisible();
	await page.getByRole('button', { name: 'Another story' }).click();
	await expect(page.getByRole('link', { name: 'The Three Little Pigs' })).toBeVisible();
	expect(errors).toEqual([]);
});
