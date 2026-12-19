// Renders a small picture of each 3D board for the board picker, into public/boards/.
// Run `pnpm build && pnpm thumbs` after changing how a board looks, and commit the PNGs.
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { boards3d } from '../src/ui/boards.ts';

const PORT = 4190;
const out = new URL('../public/boards/', import.meta.url).pathname;
const server = spawn('pnpm', ['exec', 'vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
// Wait for the server to answer.
for (let i = 0; i < 60; i++) {
	if (await fetch(`http://localhost:${PORT}/`).then(() => true, () => false)) break;
	await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch({
	executablePath: process.env.CHROME_PATH,
	args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
// Small output: a 600 px view drawn at half scale.
const page = await browser.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 0.5 });
await page.addInitScript(() => localStorage.setItem('busyboard.settings', JSON.stringify({ views: { board: '3d' } })));
await page.goto(`http://localhost:${PORT}/#/board`);
for (const b of boards3d) {
	await page.getByRole('button', { name: b.label }).click();
	await page.waitForTimeout(2500);
	const box = (await page.locator('canvas').boundingBox())!;
	// The board sits in the middle of the canvas: keep a square around it.
	const side = Math.min(box.width, box.height) * 0.98;
	await page.screenshot({
		path: `${out}${b.id}.png`,
		omitBackground: true,
		clip: { x: box.x + (box.width - side) / 2, y: box.y + (box.height - side) / 2, width: side, height: side }
	});
	console.log(`thumbs: wrote ${b.id}.png`);
}
await browser.close();
server.kill();
