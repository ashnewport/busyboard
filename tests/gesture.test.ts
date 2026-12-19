import { expect, test, vi } from 'vitest';
import { track } from '../src/core/gesture.ts';

test('a tap fires on release, but not after a drag', () => {
	const fire = vi.fn();
	track(0, 0, 'tap', fire).up(2, 2);
	expect(fire).toHaveBeenCalledTimes(1);
	const t = track(0, 0, 'tap', fire);
	t.move(50, 0);
	t.up(50, 0);
	expect(fire).toHaveBeenCalledTimes(1);
});

test('a slide fires once, along its axis only', () => {
	const fire = vi.fn();
	const t = track(0, 0, 'y', fire);
	t.move(80, 0);
	expect(fire).not.toHaveBeenCalled();
	t.move(80, 40);
	t.move(80, 200);
	t.up(80, 200);
	expect(fire).toHaveBeenCalledTimes(1);
	track(0, 0, 'y', fire).up(0, 0);
	expect(fire).toHaveBeenCalledTimes(1);
});

test('a drag round keeps firing, like a crank', () => {
	const fire = vi.fn();
	const t = track(0, 0, 'any', fire);
	for (let i = 1; i <= 10; i++) t.move(i * 30, 0);
	expect(fire.mock.calls.length).toBeGreaterThanOrEqual(3);
});

test('a long press fires after a wait, unless it moves or lets go', () => {
	vi.useFakeTimers();
	const fire = vi.fn();
	track(0, 0, 'hold', fire);
	vi.advanceTimersByTime(500);
	expect(fire).toHaveBeenCalledTimes(1);
	track(0, 0, 'hold', fire).up(0, 0);
	const moved = track(0, 0, 'hold', fire);
	moved.move(40, 0);
	vi.advanceTimersByTime(500);
	expect(fire).toHaveBeenCalledTimes(1);
	vi.useRealTimers();
});

test('a hold can be made longer', () => {
	vi.useFakeTimers();
	const fire = vi.fn();
	track(0, 0, 'hold', fire, undefined, 600);
	vi.advanceTimersByTime(500);
	expect(fire).not.toHaveBeenCalled();
	vi.advanceTimersByTime(150);
	expect(fire).toHaveBeenCalledTimes(1);
	vi.useRealTimers();
});
