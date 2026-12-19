// Special paints. A paint is a plain colour (#rrggbb) or the name of one of these, drawn with an
// SVG gradient or pattern from Paints.svelte (`url(#paint-<name>)`), and shown in the palette with CSS.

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
	sparkle('glitter-purple', 'Purple glitter', '#9b5de5'),
	{ id: 'rainbow', label: 'Rainbow', kind: 'sparkle', base: '#ffd166', css: 'linear-gradient(135deg, #ef476f, #ff8a3d, #ffd166, #06d6a0, #118ab2, #9b5de5)' }
];

export const RAINBOW = ['#ef476f', '#ff8a3d', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5'];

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
