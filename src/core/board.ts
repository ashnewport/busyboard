// The busy board's widgets and what a tap does to each, shared by the 2D and 3D boards.

import { palette } from './palette.ts';

export type WidgetKind =
	| 'switch'
	| 'button'
	| 'doorbell'
	| 'toggle'
	| 'bolt'
	| 'latch'
	| 'padlock'
	| 'door'
	| 'spinner'
	| 'gears'
	| 'abacus'
	| 'zip'
	| 'buckle'
	| 'velcro'
	| 'laces';

export interface WidgetDef {
	id: string;
	kind: WidgetKind;
	label: string;
	color: string;
	/** For doors: what is hiding behind it, and the sound it makes. */
	reveal?: { emoji: string; sound: string };
}

export const ABACUS_BEADS = 5;

/**
 * How a widget is worked, when a tap will not do: a slide along x or y, a drag round, or a long
 * press. Widgets not listed take a tap, and some of those also take a drag (`ALSO_DRAG`).
 */
export type Gesture = 'x' | 'y' | 'any' | 'hold';
export const GESTURE: Partial<Record<WidgetKind, Gesture>> = {
	switch: 'y',
	toggle: 'y',
	bolt: 'x',
	zip: 'y',
	door: 'hold'
};
export const ALSO_DRAG: Partial<Record<WidgetKind, 'x' | 'y' | 'any'>> = {
	buckle: 'x',
	abacus: 'x',
	velcro: 'y',
	spinner: 'any',
	gears: 'any'
};

export const board: WidgetDef[] = [
	{ id: 'switch', kind: 'switch', label: 'Light switch', color: palette.sun },
	{ id: 'button', kind: 'button', label: 'Big red button', color: palette.coral },
	{ id: 'door-star', kind: 'door', label: 'Blue door', color: palette.ocean, reveal: { emoji: '⭐', sound: 'sparkle' } },
	{ id: 'spinner', kind: 'spinner', label: 'Spinning wheel', color: palette.mint },
	{ id: 'bolt', kind: 'bolt', label: 'Sliding bolt', color: '#8d99ae' },
	{ id: 'zip', kind: 'zip', label: 'Zip', color: palette.lilac },
	{ id: 'doorbell', kind: 'doorbell', label: 'Doorbell', color: palette.tangerine },
	{ id: 'gears', kind: 'gears', label: 'Gears', color: palette.sun },
	{ id: 'padlock', kind: 'padlock', label: 'Padlock', color: palette.coral },
	{ id: 'buckle', kind: 'buckle', label: 'Buckle', color: palette.ocean },
	{ id: 'toggle', kind: 'toggle', label: 'Toggle switch', color: palette.mint },
	{ id: 'abacus', kind: 'abacus', label: 'Abacus', color: palette.tangerine },
	{ id: 'latch', kind: 'latch', label: 'Latch', color: palette.lilac },
	{ id: 'door-balloon', kind: 'door', label: 'Red door', color: palette.coral, reveal: { emoji: '🎈', sound: 'boing' } },
	{ id: 'velcro', kind: 'velcro', label: 'Velcro strap', color: palette.sun },
	{ id: 'laces', kind: 'laces', label: 'Shoe laces', color: palette.ocean }
];

/**
 * Every widget's state is one number. Toggles flip between 0 and 1, the
 * spinner and gears count turns, and the abacus counts beads moved across.
 */
export function tap(def: WidgetDef, state: number): { state: number; sound: string } {
	const on = state === 0 ? 1 : 0;
	switch (def.kind) {
		case 'switch':
			return { state: on, sound: 'click' };
		case 'toggle':
			return { state: on, sound: 'click-high' };
		case 'button':
			return { state: state + 1, sound: 'beep' };
		case 'doorbell':
			return { state: state + 1, sound: 'ding-dong' };
		case 'bolt':
			return { state: on, sound: 'bolt' };
		case 'latch':
			return { state: on, sound: 'latch' };
		case 'padlock':
			return { state: on, sound: on ? 'unlock' : 'lock' };
		case 'door':
			// Opening a door plays whatever is hiding behind it.
			return { state: on, sound: on ? def.reveal!.sound : 'door-close' };
		case 'spinner':
			return { state: state + 1, sound: 'whirr' };
		case 'gears':
			return { state: state + 1, sound: 'ratchet' };
		case 'abacus':
			return { state: (state + 1) % (ABACUS_BEADS + 1), sound: state === ABACUS_BEADS ? 'beads-reset' : 'bead' };
		case 'zip':
			return { state: on, sound: on ? 'zip-down' : 'zip-up' };
		case 'buckle':
			return { state: on, sound: 'snap' };
		case 'velcro':
			return { state: on, sound: on ? 'rip' : 'pat' };
		case 'laces':
			return { state: on, sound: 'swoosh' };
	}
}

/** Widgets with an on and off state. Turning all of them on starts a party. */
export const TOGGLES = new Set<WidgetKind>(['switch', 'toggle', 'bolt', 'latch', 'padlock', 'door', 'zip', 'buckle', 'velcro', 'laces']);

const allOn = (states: Record<string, number>) => board.every((w) => !TOGGLES.has(w.kind) || states[w.id] === 1);

/**
 * What a tap that changed `before` into `after` deserves: a party when every
 * toggle has just been turned on, a pop for small wins, or nothing.
 */
export function surprise(def: WidgetDef, before: Record<string, number>, after: Record<string, number>): 'party' | 'pop' | undefined {
	if (allOn(after) && !allOn(before)) return 'party';
	const was = before[def.id];
	const now = after[def.id];
	if ((def.kind === 'door' || def.kind === 'padlock') && was === 0 && now === 1) return 'pop';
	if (def.kind === 'abacus' && now === ABACUS_BEADS) return 'pop';
	return undefined;
}
