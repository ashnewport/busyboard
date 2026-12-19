// Special paints. A paint is a plain colour (#rrggbb) or the name of one of these, drawn with an
// SVG gradient or pattern from Paints.svelte (`url(#paint-<name>)`), and shown in the palette with CSS.

import { palette } from './palette.ts';

export interface Special {
	id: string;
	label: string;
	kind: 'metal' | 'sparkle';
	/** Base colour, also used for the sparkle pattern. */
	base: string;
	/** Gradient stops for metals. */
	stops?: string[];
	/** CSS background for the palette swatch. */
	css: string;
}

export const RAINBOW = [palette.coral, palette.tangerine, palette.sun, palette.mint, palette.ocean, palette.lilac];

// Glitter flecks for the metal swatches, as in the paint itself.
const FLECKS = [
	[22, 28, 2],
	[64, 22, 1.5],
	[45, 52, 2],
	[78, 60, 1.5],
	[30, 74, 1.5],
	[58, 82, 2]
]
	.map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%, #fff ${r}px, transparent ${r + 1}px)`)
	.join(', ');

/** Metals get glitter flecks drawn over their sheen. */
export const hasFlecks = (paint: string) => SPECIALS.some((s) => s.id === paint && s.kind === 'metal');

const metal = (id: string, label: string, stops: string[]): Special => ({
	id,
	label,
	kind: 'metal',
	base: stops[1],
	stops,
	css: `${FLECKS}, linear-gradient(135deg, ${stops.join(', ')})`
});

const sparkle = (id: string, label: string, base: string): Special => ({
	id,
	label,
	kind: 'sparkle',
	base,
	css: `radial-gradient(circle at 30% 30%, #fff 0 3px, transparent 4px), radial-gradient(circle at 68% 60%, #fff 0 2px, transparent 3px), radial-gradient(circle at 40% 75%, #fffc 0 2px, transparent 3px), ${base}`
});

export const SPECIALS: Special[] = [
	metal('gold', 'Gold', ['#8a6a12', '#f5d36b', '#fff4c2', '#c9971e', '#f5d36b']),
	metal('silver', 'Silver', ['#6c757d', '#d9dee3', '#ffffff', '#9aa3ab', '#d9dee3']),
	metal('copper', 'Copper', ['#7a3b1d', '#e0915e', '#ffd2b0', '#b5602f', '#e0915e']),
	sparkle('glitter-pink', 'Pink glitter', '#ff5fa2'),
	sparkle('glitter-blue', 'Blue glitter', '#3a86ff'),
	sparkle('glitter-purple', 'Purple glitter', palette.lilac),
	{ id: 'rainbow', label: 'Rainbow', kind: 'sparkle', base: palette.sun, css: `linear-gradient(135deg, ${RAINBOW.join(', ')})` }
];


const HEX = /^#[0-9a-f]{6}$/i;

export function isPaint(value: unknown): value is string {
	return typeof value === 'string' && (HEX.test(value) || SPECIALS.some((s) => s.id === value));
}

/** The SVG fill or stroke for a paint. */
export function paintValue(paint: string): string {
	return paint.startsWith('#') ? paint : `url(#paint-${paint})`;
}

export function special(paint: string): Special | undefined {
	return SPECIALS.find((s) => s.id === paint);
}

/** Paints whose colour changes along a brush stroke, as the colours they cycle through. */
export function cycle(paint: string): { colours: string[]; period: number } | undefined {
	if (paint === 'rainbow') return { colours: RAINBOW, period: 360 };
	const s = special(paint);
	return s?.kind === 'metal' && s.stops ? { colours: s.stops, period: 140 } : undefined;
}

function mix(a: string, b: string, t: number): string {
	const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
	return '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/** The colour `distance` along a stroke: the colours in a loop, blended smoothly. */
export function colourAt(colours: string[], period: number, distance: number): string {
	const f = (((distance / period) % 1) + 1) % 1 * colours.length;
	const i = Math.floor(f);
	return mix(colours[i], colours[(i + 1) % colours.length], f - i);
}

const BAND = 8;

/**
 * Splits a stroke path into short pieces, each with its colour, so the paint changes as the brush
 * moves rather than showing a fixed gradient underneath.
 */
const cache = new Map<string, { d: string; colour: string }[]>();

export function bands(d: string, paint: string): { d: string; colour: string }[] {
	const key = `${paint}|${d}`;
	const hit = cache.get(key);
	if (hit) return hit;
	const out = split(d, paint);
	if (cache.size > 1500) cache.clear();
	cache.set(key, out);
	return out;
}

function split(d: string, paint: string): { d: string; colour: string }[] {
	const c = cycle(paint);
	const nums = d.match(/-?[\d.]+/g)?.map(Number) ?? [];
	const points: [number, number][] = [];
	for (let i = 0; i + 1 < nums.length; i += 2) points.push([nums[i], nums[i + 1]]);
	if (!c || points.length < 2) return [{ d, colour: c ? c.colours[0] : paint }];
	const out: { d: string; colour: string }[] = [];
	let piece: [number, number][] = [points[0]];
	let travelled = 0;
	let start = 0;
	for (let i = 1; i < points.length; i++) {
		const [px, py] = points[i - 1];
		const [x, y] = points[i];
		travelled += Math.hypot(x - px, y - py);
		piece.push(points[i]);
		if (travelled - start >= BAND || i === points.length - 1) {
			// Each band runs on one point into the next, which covers it, so no gap opens at bends.
			const run = i + 1 < points.length ? [...piece, points[i + 1]] : piece;
			out.push({ d: `M${run.map(([x, y]) => `${x} ${y}`).join('L')}`, colour: colourAt(c.colours, c.period, (start + travelled) / 2) });
			piece = [points[i]];
			start = travelled;
		}
	}
	return out;
}
