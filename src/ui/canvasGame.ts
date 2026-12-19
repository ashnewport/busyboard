// Shared plumbing for the canvas games: a sharp canvas that tracks its size, and a frame loop that
// pauses while the app is hidden, so a game left open in the background costs nothing.

import { emojiUrl } from '../core/emoji.ts';

export interface CanvasGame {
	ctx: CanvasRenderingContext2D;
	/** Size in CSS pixels. */
	width: number;
	height: number;
	start(): void;
	stop(): void;
	dispose(): void;
}

export function canvasGame(canvas: HTMLCanvasElement, step: (dt: number, game: CanvasGame) => void, onResize?: (game: CanvasGame) => void): CanvasGame {
	const ctx = canvas.getContext('2d')!;
	let running = false;
	let frame = 0;
	let last = 0;

	const game: CanvasGame = {
		ctx,
		width: 0,
		height: 0,
		start() {
			if (running) return;
			running = true;
			last = performance.now();
			frame = requestAnimationFrame(tick);
		},
		stop() {
			running = false;
			cancelAnimationFrame(frame);
		},
		dispose() {
			game.stop();
			observer.disconnect();
			document.removeEventListener('visibilitychange', visibility);
		}
	};

	function tick(now: number) {
		if (!running) return;
		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;
		step(dt, game);
		frame = requestAnimationFrame(tick);
	}

	function fit() {
		const dpr = Math.min(devicePixelRatio, 2);
		game.width = canvas.clientWidth;
		game.height = canvas.clientHeight;
		canvas.width = Math.round(game.width * dpr);
		canvas.height = Math.round(game.height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		onResize?.(game);
		if (!running) step(0, game);
	}

	let paused = false;
	function visibility() {
		if (document.hidden && running) {
			paused = true;
			game.stop();
		} else if (!document.hidden && paused) {
			paused = false;
			game.start();
		}
	}

	const observer = new ResizeObserver(fit);
	observer.observe(canvas);
	document.addEventListener('visibilitychange', visibility);
	fit();
	return game;
}

/** Draws an emoji centred at x, y, `size` pixels tall. */
const art = new Map<string, HTMLImageElement>();
const sprites = new Map<string, HTMLCanvasElement>();

/**
 * Draws bundled emoji art centred on (x, y), `size` across. Each emoji is drawn to a small bitmap
 * once per size, so frames copy pixels rather than re-render the SVG.
 */
export function emoji(ctx: CanvasRenderingContext2D, char: string, x: number, y: number, size: number) {
	let img = art.get(char);
	if (!img) {
		img = new Image();
		img.src = emojiUrl(char);
		art.set(char, img);
	}
	if (!img.complete || !img.naturalWidth) return;
	const t = ctx.getTransform();
	const px = Math.max(1, Math.round(size * Math.hypot(t.a, t.b)));
	const key = `${char} ${px}`;
	let sprite = sprites.get(key);
	if (!sprite) {
		if (sprites.size > 300) sprites.clear();
		sprite = document.createElement('canvas');
		sprite.width = sprite.height = px;
		sprite.getContext('2d')!.drawImage(img, 0, 0, px, px);
		sprites.set(key, sprite);
	}
	ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
}

/** Best scores, kept per game. */
export function best(key: string, score?: number): number {
	const k = `busyboard.best.${key}`;
	const old = Number(localStorage.getItem(k)) || 0;
	if (score !== undefined && score > old) {
		localStorage.setItem(k, String(score));
		return score;
	}
	return old;
}
