// Sticker scenes: things dragged from a tray onto a picture, as in the tree and snowman games.
import { saveSoon } from './store.ts';

export interface Placed {
	uid: number;
	/** The sticker's id. */
	id: string;
	x: number;
	y: number;
}

/** Where a drop lands: a spot to sit (maybe snapped), or undefined to send it back. */
export type DropRule = (id: string, x: number, y: number, placed: Placed[]) => { x: number; y: number } | undefined;

export function loadPlaced(key: string, ids: string[]): Placed[] {
	try {
		const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
		if (!Array.isArray(raw)) return [];
		return raw
			.filter((p) => p && ids.includes(p.id) && Number.isFinite(p.x) && Number.isFinite(p.y))
			.map((p, uid) => ({ uid, id: p.id, x: p.x, y: p.y }));
	} catch {
		return [];
	}
}

export function savePlaced(key: string, placed: () => Placed[]) {
	saveSoon(key, () => placed().map(({ id, x, y }) => ({ id, x: Math.round(x), y: Math.round(y) })));
}
