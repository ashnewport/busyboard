import { BLANK, pictures, type Picture } from './pictures.ts';

/** Colours by picture id, then region id. A region not listed is blank. */
export type Fills = Record<string, Record<string, string>>;

const KEY = 'busyboard.colouring';
const COLOUR = /^#[0-9a-f]{6}$/i;

export function isComplete(picture: Picture, fills: Record<string, string> = {}): boolean {
	return picture.regions.every((r) => fills[r.id] && fills[r.id] !== BLANK);
}

/** Reads saved colours, dropping anything that no longer matches a picture, region or colour. */
export function loadFills(storage: Pick<Storage, 'getItem'>): Fills {
	let raw: unknown;
	try {
		raw = JSON.parse(storage.getItem(KEY) ?? '{}');
	} catch {
		return {};
	}
	const fills: Fills = {};
	if (!raw || typeof raw !== 'object') return fills;
	for (const picture of pictures) {
		const saved = (raw as Record<string, unknown>)[picture.id];
		if (!saved || typeof saved !== 'object') continue;
		fills[picture.id] = {};
		for (const region of picture.regions) {
			const colour = (saved as Record<string, unknown>)[region.id];
			if (typeof colour === 'string' && COLOUR.test(colour)) fills[picture.id][region.id] = colour;
		}
	}
	return fills;
}

export function saveFills(storage: Pick<Storage, 'setItem'>, fills: Fills): void {
	storage.setItem(KEY, JSON.stringify(fills));
}
