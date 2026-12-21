import gsap from 'gsap';
import { track, type GestureKind, type Tracker } from '../core/gesture.ts';

export interface PressOptions {
	kind: GestureKind;
	alsoDrag?: 'x' | 'y' | 'any';
	/** How long a 'hold' takes; HOLD_MS by default. */
	holdMs?: number;
	fire: () => void;
}

/**
 * Svelte action: works an element by tap, slide, drag round or long press. A keyboard click still
 * fires, so every widget can be used without a pointer. A plain tap on something that needs a
 * slide or a long press gives it a wiggle, as a hint.
 */
export function pressable(el: HTMLElement, options: PressOptions) {
	let opts = options;
	let tracker: Tracker | undefined;
	let start = { x: 0, y: 0 };

	function down(e: PointerEvent) {
		if (tracker || e.button > 0) return;
		start = { x: e.clientX, y: e.clientY };
		el.setPointerCapture(e.pointerId);
		if (opts.kind === 'hold') el.classList.add('holding');
		tracker = track(e.clientX, e.clientY, opts.kind, () => {
			el.classList.remove('holding');
			opts.fire();
		}, opts.alsoDrag, opts.holdMs);
	}

	function move(e: PointerEvent) {
		tracker?.move(e.clientX, e.clientY);
		if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) el.classList.remove('holding');
	}

	function up(e: PointerEvent) {
		if (!tracker) return;
		tracker.up(e.clientX, e.clientY);
		tracker = undefined;
		const holding = el.classList.contains('holding');
		el.classList.remove('holding');
		const still = Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10;
		if ((opts.kind === 'hold' && holding) || (opts.kind !== 'tap' && opts.kind !== 'hold' && still)) hint();
	}

	function cancel() {
		tracker?.cancel();
		tracker = undefined;
		el.classList.remove('holding');
	}

	function click(e: MouseEvent) {
		if (e.detail === 0) opts.fire();
	}

	function hint() {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const axis = opts.kind === 'y' ? 'y' : 'x';
		gsap.fromTo(el.firstElementChild, { [axis]: -6 }, { [axis]: 0, duration: 0.5, ease: 'elastic.out(1.5, 0.2)' });
	}

	el.addEventListener('pointerdown', down);
	el.addEventListener('pointermove', move);
	el.addEventListener('pointerup', up);
	el.addEventListener('pointercancel', cancel);
	el.addEventListener('click', click);
	// The phone's Back asks the leave button for a hint (state.svelte.ts).
	el.addEventListener('hint', hint);
	el.style.touchAction = options.kind === 'x' ? 'pan-y' : options.kind === 'y' ? 'pan-x' : options.kind === 'any' ? 'none' : 'manipulation';

	return {
		update(next: PressOptions) {
			opts = next;
		},
		destroy() {
			cancel();
			el.removeEventListener('pointerdown', down);
			el.removeEventListener('pointermove', move);
			el.removeEventListener('pointerup', up);
			el.removeEventListener('pointercancel', cancel);
			el.removeEventListener('click', click);
			el.removeEventListener('hint', hint);
		}
	};
}
