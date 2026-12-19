// Tells taps, slides, drags round and long presses apart, for the 2D and 3D boards alike.
// Feed it pointer positions; it calls `fire` when the gesture is made.

export type GestureKind = 'tap' | 'x' | 'y' | 'any' | 'hold';

export const TAP_PX = 10;
export const DRAG_PX = 30;
/** Each further stretch of a drag round fires again, like turning a crank. */
export const TURN_PX = 70;
export const HOLD_MS = 450;
/** Leaving a game, clearing a picture or opening Settings: long enough that a resting palm won't. */
export const SAFE_HOLD_MS = 600;

export interface Tracker {
	move(x: number, y: number): void;
	up(x: number, y: number): void;
	cancel(): void;
}

/**
 * Starts tracking a press at (x, y). `kind` is how the thing is worked; `alsoDrag` lets a tap
 * target take a drag too. `fire` is called once per gesture, or once per stretch for 'any'.
 */
export function track(x: number, y: number, kind: GestureKind, fire: () => void, alsoDrag?: 'x' | 'y' | 'any', holdMs = HOLD_MS): Tracker {
	let ox = x;
	let oy = y;
	let moved = false;
	let done = false;
	const axis = kind === 'tap' ? alsoDrag : kind === 'hold' ? undefined : kind;
	const timer = kind === 'hold' ? setTimeout(() => !moved && !done && ((done = true), fire()), holdMs) : undefined;

	return {
		move(x, y) {
			const dx = Math.abs(x - ox);
			const dy = Math.abs(y - oy);
			if (Math.hypot(dx, dy) >= TAP_PX) moved = true;
			if (!axis || (done && axis !== 'any')) return;
			const distance = axis === 'x' ? dx : axis === 'y' ? dy : Math.hypot(dx, dy);
			if (distance > (done ? TURN_PX : DRAG_PX)) {
				done = true;
				ox = x;
				oy = y;
				fire();
			}
		},
		up(x, y) {
			clearTimeout(timer);
			if (kind === 'tap' && !done && Math.hypot(x - ox, y - oy) < TAP_PX) fire();
			done = true;
		},
		cancel() {
			clearTimeout(timer);
			done = true;
		}
	};
}
