import { isPaint } from './paints.ts';
import { saveSoon } from './store.ts';
import { BLANK, colourables, type Picture } from './pictures.ts';

/** Paints by picture id, then region id. A region not listed is blank. */
export type Fills = Record<string, Record<string, string>>;

/** A brush stroke, kept inside the region it started in. `d` is an SVG path in picture units. */
export interface Stroke {
	region: string;
	paint: string;
	size: number;
	d: string;
}
export type Strokes = Record<string, Stroke[]>;

const KEY = 'busyboard.colouring';
const STROKES_KEY = 'busyboard.strokes';
/** Strokes kept per picture; the oldest go first. */
export const MAX_STROKES = 400;
const PATH = /^M[\d .ML-]+$/;

export function isComplete(picture: Picture, fills: Record<string, string> = {}): boolean {
	return picture.regions.every((r) => fills[r.id] && fills[r.id] !== BLANK);
}

function read(storage: Pick<Storage, 'getItem'>, key: string): Record<string, unknown> {
	try {
		const raw: unknown = JSON.parse(storage.getItem(key) ?? '{}');
		return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
	} catch {
		return {};
	}
}

/** Reads saved paints, dropping anything that no longer matches a picture, region or paint. */
export function loadFills(storage: Pick<Storage, 'getItem'>): Fills {
	const raw = read(storage, KEY);
	const fills: Fills = {};
	for (const picture of colourables) {
		const saved = raw[picture.id];
		if (!saved || typeof saved !== 'object') continue;
		fills[picture.id] = {};
		for (const region of picture.regions) {
			const paint = (saved as Record<string, unknown>)[region.id];
			if (isPaint(paint)) fills[picture.id][region.id] = paint;
		}
	}
	return fills;
}

export function saveFills(storage: Pick<Storage, 'setItem'>, fills: Fills): void {
	storage.setItem(KEY, JSON.stringify(fills));
}

/** Batched saves, for use while playing. */
export const saveFillsSoon = (fills: () => Fills) => saveSoon(KEY, fills);
export const saveStrokesSoon = (strokes: () => Strokes) => saveSoon(STROKES_KEY, strokes);

/** Reads saved brush strokes, dropping any that are malformed or no longer match a region. */
export function loadStrokes(storage: Pick<Storage, 'getItem'>): Strokes {
	const raw = read(storage, STROKES_KEY);
	const strokes: Strokes = {};
	for (const picture of colourables) {
		const saved = raw[picture.id];
		if (!Array.isArray(saved)) continue;
		strokes[picture.id] = saved
			.filter(
				(s): s is Stroke =>
					s &&
					picture.regions.some((r) => r.id === s.region) &&
					isPaint(s.paint) &&
					typeof s.size === 'number' &&
					s.size > 0 &&
					s.size <= 80 &&
					typeof s.d === 'string' &&
					PATH.test(s.d)
			)
			.slice(-MAX_STROKES)
			.map(({ region, paint, size, d }) => ({ region, paint, size, d }));
	}
	return strokes;
}

export function saveStrokes(storage: Pick<Storage, 'setItem'>, strokes: Strokes): void {
	storage.setItem(STROKES_KEY, JSON.stringify(strokes));
}

/** Turns brush points into a short path, skipping points closer than `step` to the last kept one. */
export function strokePath(points: [number, number][], step = 3): string {
	if (!points.length) return '';
	const [x0, y0] = points[0];
	const kept: [number, number][] = [[x0, y0]];
	for (const [x, y] of points.slice(1)) {
		const [lx, ly] = kept[kept.length - 1];
		if (Math.hypot(x - lx, y - ly) >= step) kept.push([x, y]);
	}
	// A tap is a dot: a tiny line, so its round caps show.
	if (kept.length === 1) kept.push([x0 + 0.1, y0]);
	const r = (v: number) => Math.round(v * 10) / 10;
	return `M${r(kept[0][0])} ${r(kept[0][1])}` + kept.slice(1).map(([x, y]) => `L${r(x)} ${r(y)}`).join('');
}
