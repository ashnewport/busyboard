// The shape sorter: six shapes, each with a matching hole. Shapes are outlines of points on a unit
// circle, so the 2D view draws them as SVG paths and the 3D view extrudes them.

import { palette } from './palette.ts';

export interface Shape {
	id: string;
	label: string;
	color: string;
	/** Played when the shape drops into its hole. */
	sound: string;
	/** The outline, centred on 0, 0, within radius 1, y up. */
	points: [number, number][];
}

const around = (n: number, r: (i: number) => number, turn = 0): [number, number][] =>
	Array.from({ length: n }, (_, i) => {
		const a = turn + (i / n) * Math.PI * 2;
		return [Math.sin(a) * r(i), Math.cos(a) * r(i)];
	});

const heart: [number, number][] = Array.from({ length: 48 }, (_, i) => {
	const t = (i / 48) * Math.PI * 2;
	const x = 16 * Math.sin(t) ** 3;
	const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
	return [x / 18, (y + 2.5) / 18];
});

export const SHAPES: Shape[] = [
	{ id: 'circle', label: 'Circle', color: palette.coral, sound: 'pop', points: around(40, () => 0.9) },
	{ id: 'square', label: 'Square', color: palette.ocean, sound: 'pop', points: around(4, () => 1, Math.PI / 4) },
	{ id: 'triangle', label: 'Triangle', color: palette.sun, sound: 'pop', points: around(3, () => 0.95).map(([x, y]) => [x, y - 0.12]) },
	{ id: 'star', label: 'Star', color: palette.lilac, sound: 'pop', points: around(10, (i) => (i % 2 ? 0.45 : 1.05)) },
	{ id: 'heart', label: 'Heart', color: palette.blush, sound: 'pop', points: heart },
	{ id: 'hexagon', label: 'Hexagon', color: palette.mint, sound: 'pop', points: around(6, () => 0.95, Math.PI / 6) }
];

/** An SVG path for a shape at (cx, cy) with radius r. SVG's y runs down, so the outline flips. */
export function shapePath(shape: Shape, cx: number, cy: number, r: number): string {
	const p = shape.points.map(([x, y]) => `${(cx + x * r).toFixed(1)} ${(cy - y * r).toFixed(1)}`);
	return `M${p.join('L')}Z`;
}

/** A shuffled copy, from a seeded random source so tests can repeat it. */
export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/** The hole a drop at (x, y) lands in, if any: the nearest within `reach`. */
export function holeAt<T extends { x: number; y: number }>(holes: T[], x: number, y: number, reach: number): T | undefined {
	let best: T | undefined;
	let bestD = reach;
	for (const h of holes) {
		const d = Math.hypot(h.x - x, h.y - y);
		if (d < bestD) [best, bestD] = [h, d];
	}
	return best;
}
