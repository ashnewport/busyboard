// Jigsaw maths. Positions and shapes are in cell units: a puzzle of n × n pieces covers the square
// from (0, 0) to (n, n), with y pointing down as in SVG.

export interface Edges {
	/** h[r][c]: the edge below piece (c, r). 1 means that piece has a tab sticking down. */
	h: number[][];
	/** v[r][c]: the edge right of piece (c, r). 1 means that piece has a tab sticking right. */
	v: number[][];
}

/** A small seeded random number generator (mulberry32), so a puzzle cuts the same way every time. */
export function random(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function makeEdges(n: number, seed: number): Edges {
	const rand = random(seed);
	const side = () => (rand() < 0.5 ? 1 : -1);
	return {
		h: Array.from({ length: n - 1 }, () => Array.from({ length: n }, side)),
		v: Array.from({ length: n }, () => Array.from({ length: n - 1 }, side))
	};
}

// One edge in local coordinates: x runs along the edge from 0 to 1, y points out of the piece.
const KNOB: [number, number][][] = [
	[[0.38, 0]],
	[[0.42, 0], [0.3, 0.24], [0.5, 0.24]],
	[[0.7, 0.24], [0.58, 0], [0.62, 0]],
	[[1, 0]]
];

function edge(x0: number, y0: number, x1: number, y1: number, out: number): string {
	const dx = x1 - x0;
	const dy = y1 - y0;
	// Pieces are traced clockwise, so (dy, -dx) points out of the piece.
	const at = ([x, y]: [number, number]) => {
		const px = x0 + x * dx + y * out * dy;
		const py = y0 + x * dy - y * out * dx;
		return `${+px.toFixed(3)} ${+py.toFixed(3)}`;
	};
	if (out === 0) return `L${at([1, 0])}`;
	return KNOB.map((seg) => (seg.length === 1 ? `L${at(seg[0])}` : `C${seg.map(at).join(' ')}`)).join('');
}

/** The outline of piece (col, row), in cell units. */
export function piecePath(col: number, row: number, n: number, edges: Edges): string {
	const top = row === 0 ? 0 : -edges.h[row - 1][col];
	const right = col === n - 1 ? 0 : edges.v[row][col];
	const bottom = row === n - 1 ? 0 : edges.h[row][col];
	const left = col === 0 ? 0 : -edges.v[row][col - 1];
	const [x, y] = [col, row];
	return (
		`M${x} ${y}` +
		edge(x, y, x + 1, y, top) +
		edge(x + 1, y, x + 1, y + 1, right) +
		edge(x + 1, y + 1, x, y + 1, bottom) +
		edge(x, y + 1, x, y, left) +
		'Z'
	);
}

export interface Piece {
	col: number;
	row: number;
	/** Where the piece's cell is now, in cell units. It belongs at (col, row). */
	x: number;
	y: number;
	placed: boolean;
	/** Stacking order while loose: the last piece picked up is on top. */
	z?: number;
}

type Area = { x: number; y: number; w: number; h: number };

/** The grid of slots `count` pieces are dealt into, shaped like the area. */
function trayGrid(count: number, area: Area) {
	const cols = Math.max(1, Math.min(count, Math.round(Math.sqrt((count * area.w) / Math.max(area.h, 0.1)))));
	return { cols, rows: Math.ceil(count / cols) };
}

/** How big loose pieces may be drawn (as a share of a cell, up to `most`) so each has its own slot. */
export function looseSize(n: number, area: Area, most: number): number {
	const { cols, rows } = trayGrid(n * n, area);
	return Math.max(0.3, Math.min(most, 0.8 * Math.min(area.w / cols, area.h / rows)));
}

/**
 * Pieces spread over `area` (in cell units: x, y, width, height): one to a slot of a grid that fits
 * the area, in shuffled order and nudged a little, so they overlap as little as the space allows.
 * `size` is how big a loose piece is drawn, centred on its cell; positions stay full-cell.
 */
export function scatter(n: number, area: Area, seed: number, size = 1): Piece[] {
	const rand = random(seed);
	const count = n * n;
	const { cols, rows } = trayGrid(count, area);
	const slots = Array.from({ length: count }, (_, i) => i).sort(() => rand() - 0.5);
	const free = { w: Math.max(0, area.w - size), h: Math.max(0, area.h - size) };
	const inset = (size - 1) / 2;
	return slots.map((slot, i) => {
		const sx = cols > 1 ? (slot % cols) / (cols - 1) : 0.5;
		const sy = rows > 1 ? Math.floor(slot / cols) / (rows - 1) : 0.5;
		// A little wobble, a small share of one slot, so the tray looks tipped out but stays tidy.
		const jitter = (slots: number) => ((rand() - 0.5) * 0.12) / Math.max(1, slots - 1);
		const clamp = (v: number) => Math.min(1, Math.max(0, v));
		return {
			col: i % n,
			row: Math.floor(i / n),
			x: area.x + inset + clamp(sx + jitter(cols)) * free.w,
			y: area.y + inset + clamp(sy + jitter(rows)) * free.h,
			placed: false
		};
	});
}

export function spot(area: Area, rand = Math.random, size = 1) {
	const inset = (size - 1) / 2;
	return { x: area.x + inset + rand() * Math.max(0, area.w - size), y: area.y + inset + rand() * Math.max(0, area.h - size) };
}

/** How close, in cells, a dropped piece must be to its place to snap in. */
export const SNAP = 0.4;

export function nearHome(piece: Piece): boolean {
	return Math.hypot(piece.x - piece.col, piece.y - piece.row) < SNAP;
}
