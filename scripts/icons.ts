// Renders public/icons/icon.svg to the PNG sizes the manifest and iOS need.
// Run with `pnpm icons` after changing the SVG, and commit the PNGs.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const dir = new URL('../public/icons/', import.meta.url);
const svg = readFileSync(new URL('icon.svg', dir), 'utf8');

const targets = [
	{ file: 'icon-192.png', size: 192, pad: 0 },
	{ file: 'icon-512.png', size: 512, pad: 0 },
	// iOS fills transparent corners with black, so this one gets a background.
	{ file: 'apple-touch-icon.png', size: 180, pad: 0 },
	// Maskable icons are cropped to a circle, so keep the art inside the middle 80%.
	{ file: 'maskable-512.png', size: 512, pad: 0.1 }
];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage();
for (const { file, size, pad } of targets) {
	const inset = size * pad;
	await page.setViewportSize({ width: size, height: size });
	await page.setContent(
		`<body style="margin:0;background:#ff8a3d"><div style="padding:${inset}px;width:${size}px;height:${size}px;box-sizing:border-box">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`
	);
	await page.screenshot({ path: new URL(file, dir).pathname, omitBackground: file.startsWith('icon-') });
	console.log(`icons: wrote ${file}`);
}
await browser.close();
