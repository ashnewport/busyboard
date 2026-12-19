// Confetti drawn on one full-screen canvas that ignores the pointer.

import { palette } from '../core/palette.ts';

const COLORS = [palette.coral, palette.sun, palette.mint, palette.ocean, palette.lilac, palette.tangerine];

interface Bit {
	x: number;
	y: number;
	vx: number;
	vy: number;
	angle: number;
	spin: number;
	color: string;
	size: number;
	life: number;
}

let canvas: HTMLCanvasElement | undefined;
let bits: Bit[] = [];
let last = 0;
const pointer = { x: innerWidth / 2, y: innerHeight / 2 };

// Bursts start where the last tap was, which also works for taps on the 3D canvas.
addEventListener('pointerdown', (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY }), { capture: true });

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function frame(now: number) {
	const dt = Math.min((now - last) / 1000, 0.05);
	last = now;
	const ctx = canvas!.getContext('2d')!;
	ctx.clearRect(0, 0, canvas!.width, canvas!.height);
	bits = bits.filter((b) => (b.life -= dt) > 0 && b.y < innerHeight + 20);
	for (const b of bits) {
		b.vy += 900 * dt;
		b.vx *= 0.99;
		b.x += b.vx * dt;
		b.y += b.vy * dt;
		b.angle += b.spin * dt;
		ctx.save();
		ctx.translate(b.x * devicePixelRatio, b.y * devicePixelRatio);
		ctx.rotate(b.angle);
		ctx.globalAlpha = Math.min(1, b.life * 2);
		ctx.fillStyle = b.color;
		const s = b.size * devicePixelRatio;
		ctx.fillRect(-s / 2, -s / 4, s, s / 2);
		ctx.restore();
	}
	if (bits.length) requestAnimationFrame(frame);
}

function add(count: number, make: () => Pick<Bit, 'x' | 'y' | 'vx' | 'vy'> & Partial<Pick<Bit, 'size' | 'life'>>) {
	if (reducedMotion.matches) return;
	if (!canvas) {
		canvas = document.createElement('canvas');
		Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '20' });
		document.body.append(canvas);
	}
	canvas.width = innerWidth * devicePixelRatio;
	canvas.height = innerHeight * devicePixelRatio;
	const idle = bits.length === 0;
	for (let i = 0; i < count; i++) {
		bits.push({
			angle: Math.random() * Math.PI,
			spin: (Math.random() - 0.5) * 20,
			color: COLORS[i % COLORS.length],
			size: 8 + Math.random() * 8,
			life: 1.2 + Math.random() * 0.8,
			...make()
		});
	}
	if (idle) {
		last = performance.now();
		requestAnimationFrame(frame);
	}
}

// Three sizes of reward, so the big ones still mean something: sparkle for a tap, burst for a
// step done, party (with the finish overlay) for a whole puzzle or picture.

/** A few small bits from the last tap. */
export function sparkle() {
	add(8, () => {
		const a = Math.random() * Math.PI * 2;
		const speed = 120 + Math.random() * 120;
		return { x: pointer.x, y: pointer.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 150, size: 4 + Math.random() * 4, life: 0.45 + Math.random() * 0.3 };
	});
}

/** A burst of confetti from the last tap. */
export function burst(count = 14) {
	add(count, () => {
		const a = Math.random() * Math.PI * 2;
		const speed = 200 + Math.random() * 300;
		return { x: pointer.x, y: pointer.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 300 };
	});
}

/** Confetti across the whole screen, for big wins. */
export function party() {
	add(140, () => ({ x: Math.random() * innerWidth, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 200, vy: Math.random() * 200 }));
}
